import {
  deleteField,
  getDocs,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Household, Schedule, Task, User } from '../domain/types'
import { compareByTak, isTak, type Tak } from '../domain/tak'
import { householdDoc, householdsCol, taskDoc, tasksCol, userDoc, usersCol } from './paths'

/*
 * Alle Firestore-toegang zit in dit bestand. De rest van de app werkt met de
 * types uit domain/ en weet niet dat Firestore bestaat.
 *
 * Let op het veld `tasks` in een user-document: dat is een map gekeyd op
 * TAAKNAAM en heet in de app `taskCounts`. Bij hernoemen of verwijderen van een
 * taak moet die key in alle user-documenten mee, zie renameTask/deleteTask.
 */

function toUser(snap: QueryDocumentSnapshot<DocumentData>): User {
  const data = snap.data()
  return {
    id: snap.id,
    name: (data.name as string) ?? '',
    // Onbekende of ontbrekende waarden worden null, niet geraden.
    tak: isTak(data.tak) ? data.tak : null,
    taskCounts: (data.tasks as Record<string, number>) ?? {},
  }
}

function toTask(snap: QueryDocumentSnapshot<DocumentData>): Task {
  const data = snap.data()
  return {
    id: snap.id,
    name: (data.name as string) ?? '',
    priority: (data.priority as number) ?? 0,
  }
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, 'nl')

/** Taken zoals het algoritme ze afhandelt: hoogste priority eerst. */
const byPriorityDesc = (a: Task, b: Task) => b.priority - a.priority || byName(a, b)

// ---------------------------------------------------------------- households

export async function listHouseholds(): Promise<Household[]> {
  const snap = await getDocs(householdsCol())
  return snap.docs
    .map((d) => ({ id: d.id, name: (d.data().name as string) ?? d.id }))
    .sort(byName)
}

/**
 * Maakt een household-document aan.
 *
 * Met een expliciete `id` kan je een household "adopteren" dat al users en tasks
 * heeft maar zelf nog geen document is — dat komt voor, want de oude Flutter-app
 * schreef enkel naar de subcollections. Zonder id wordt de naam geslugd.
 */
export async function createHousehold(name: string, id?: string): Promise<string> {
  const trimmed = name.trim()
  const hid = (id?.trim() || slug(trimmed)) || crypto.randomUUID()

  const batch = writeBatch(db)
  batch.set(householdDoc(hid), { name: trimmed }, { merge: true })
  await batch.commit()
  return hid
}

function slug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// -------------------------------------------------------------------- lezen

/** Live users van een household. Returnt de unsubscribe-functie. */
export function watchUsers(
  hid: string,
  onChange: (users: User[]) => void,
  onError: (e: Error) => void,
) {
  return onSnapshot(
    usersCol(hid),
    (snap) => onChange(snap.docs.map(toUser).sort(compareByTak)),
    onError,
  )
}

/** Live taken van een household, hoogste priority eerst. */
export function watchTasks(
  hid: string,
  onChange: (tasks: Task[]) => void,
  onError: (e: Error) => void,
) {
  return onSnapshot(
    tasksCol(hid),
    (snap) => onChange(snap.docs.map(toTask).sort(byPriorityDesc)),
    onError,
  )
}

// ------------------------------------------------------------------- writes

export async function addUser(
  hid: string,
  name: string,
  tak: Tak | null,
): Promise<void> {
  const ref = userDoc(hid, crypto.randomUUID())
  const batch = writeBatch(db)
  // `id` staat ook als veld in het document, zoals de bestaande data.
  batch.set(ref, { id: ref.id, name: name.trim(), tak, tasks: {} })
  await batch.commit()
}

/** Zet of wist de tak van een user. */
export async function setUserTak(hid: string, uid: string, tak: Tak | null): Promise<void> {
  const batch = writeBatch(db)
  batch.update(userDoc(hid, uid), { tak })
  await batch.commit()
}

export async function renameUser(hid: string, uid: string, name: string): Promise<void> {
  const batch = writeBatch(db)
  batch.update(userDoc(hid, uid), { name: name.trim() })
  await batch.commit()
}

export async function deleteUser(hid: string, uid: string): Promise<void> {
  const batch = writeBatch(db)
  batch.delete(userDoc(hid, uid))
  await batch.commit()
}

/** Stelt met de hand bij hoe vaak een user een taak deed. */
export async function setUserTaskCount(
  hid: string,
  uid: string,
  taskName: string,
  count: number,
): Promise<void> {
  const batch = writeBatch(db)
  batch.update(userDoc(hid, uid), {
    [`tasks.${taskName}`]: Math.max(0, Math.round(count)),
  })
  await batch.commit()
}

export async function addTask(hid: string, name: string, priority: number): Promise<void> {
  const ref = taskDoc(hid, crypto.randomUUID())
  const batch = writeBatch(db)
  batch.set(ref, { id: ref.id, name: name.trim(), priority: Math.round(priority) })
  await batch.commit()
}

export async function setTaskPriority(
  hid: string,
  tid: string,
  priority: number,
): Promise<void> {
  const batch = writeBatch(db)
  batch.update(taskDoc(hid, tid), { priority: Math.round(priority) })
  await batch.commit()
}

/**
 * Hernoemt een taak EN verhuist de teller-key in elk user-document mee.
 *
 * Nodig omdat user.tasks gekeyd is op taaknaam: zonder deze meeschrijving zou
 * een hernoeming de hele geschiedenis van die taak wissen.
 */
export async function renameTask(
  hid: string,
  tid: string,
  oldName: string,
  newName: string,
): Promise<void> {
  const trimmed = newName.trim()
  if (!trimmed || trimmed === oldName) return

  const usersSnap = await getDocs(usersCol(hid))
  const batch = writeBatch(db)

  batch.update(taskDoc(hid, tid), { name: trimmed })
  for (const snap of usersSnap.docs) {
    const counts = (snap.data().tasks as Record<string, number>) ?? {}
    if (!(oldName in counts)) continue
    batch.update(snap.ref, {
      [`tasks.${oldName}`]: deleteField(),
      [`tasks.${trimmed}`]: (counts[trimmed] ?? 0) + counts[oldName],
    })
  }

  await batch.commit()
}

/** Verwijdert een taak en ruimt de teller-key bij alle users op. */
export async function deleteTask(hid: string, tid: string, name: string): Promise<void> {
  const usersSnap = await getDocs(usersCol(hid))
  const batch = writeBatch(db)

  batch.delete(taskDoc(hid, tid))
  for (const snap of usersSnap.docs) {
    const counts = (snap.data().tasks as Record<string, number>) ?? {}
    if (!(name in counts)) continue
    batch.update(snap.ref, { [`tasks.${name}`]: deleteField() })
  }

  await batch.commit()
}

/**
 * Verhoogt de teller van elke toegewezen user met 1, in ÉÉN batch.
 *
 * De Flutter-versie deed hier een losse write per user, wat halfweg kon falen en
 * dan een half bijgewerkt schema achterliet.
 */
export async function acceptSchedule(hid: string, schedule: Schedule): Promise<void> {
  const batch = writeBatch(db)

  for (const { task, users } of schedule) {
    for (const user of users) {
      batch.update(userDoc(hid, user.id), {
        [`tasks.${task.name}`]: (user.taskCounts[task.name] ?? 0) + 1,
      })
    }
  }

  // set-met-merge, niet update: Households/{hid} kan een phantom doc zijn dat
  // enkel als parent van de subcollections bestaat. update zou dan falen.
  batch.set(householdDoc(hid), { lastScheduleAt: serverTimestamp() }, { merge: true })
  await batch.commit()
}

/** Zet alle tellers van alle users terug op nul. */
export async function resetCounts(hid: string): Promise<void> {
  const usersSnap = await getDocs(usersCol(hid))
  const batch = writeBatch(db)
  for (const snap of usersSnap.docs) batch.update(snap.ref, { tasks: {} })
  await batch.commit()
}
