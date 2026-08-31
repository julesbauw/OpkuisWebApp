import type { Schedule, Task, TaskCounts, User } from './types'
import { defaultRng, shuffled, type Rng } from './rng'

export type GenerateInput = {
  /** Alle taken van het household. */
  tasks: readonly Task[]
  /** Enkel de aanwezige users. */
  presentUsers: readonly User[]
  /** Aantal mensen per taak, gekeyd op taak-id. */
  taskCounts: TaskCounts
  rng?: Rng
}

export type GenerateResult =
  | { ok: true; schedule: Schedule }
  | { ok: false; error: GenerateError }

export type GenerateError =
  | { kind: 'countMismatch'; needed: number; present: number }
  | { kind: 'noTasks' }

/**
 * Bouwt een schema volgens het algoritme uit CLAUDE.MD:
 *
 *   Taken worden aflopend op priority afgehandeld. Per taak worden de resterende
 *   users oplopend gesorteerd op hoe vaak ze die taak al deden. Je neemt users
 *   erbij tot je er genoeg hebt, maar een groep met een gelijke teller neem je
 *   ALTIJD volledig mee. Die laatste groep wordt geshuffeld, en daar pak je uit
 *   wat je nog nodig hebt.
 *
 * Zo krijgt iemand met dezelfde teller een eerlijke kans, in plaats van dat de
 * volgorde in de database beslist.
 */
export function generateSchedule(input: GenerateInput): GenerateResult {
  const { tasks, presentUsers, taskCounts, rng = defaultRng } = input

  if (tasks.length === 0) {
    return { ok: false, error: { kind: 'noTasks' } }
  }

  const needed = tasks.reduce((sum, t) => sum + (taskCounts[t.id] ?? 0), 0)
  if (needed !== presentUsers.length) {
    return {
      ok: false,
      error: { kind: 'countMismatch', needed, present: presentUsers.length },
    }
  }

  // Aflopend op priority: hoogste priority kiest eerst.
  const orderedTasks = tasks.slice().sort((a, b) => b.priority - a.priority)

  let remaining: User[] = presentUsers.slice()
  const schedule: Schedule = []

  for (const task of orderedTasks) {
    const count = taskCounts[task.id] ?? 0
    if (count <= 0) {
      schedule.push({ task, users: [] })
      continue
    }

    const assigned = pickFairly(remaining, task, count, rng)
    const assignedIds = new Set(assigned.map((u) => u.id))
    remaining = remaining.filter((u) => !assignedIds.has(u.id))

    schedule.push({ task, users: assigned })
  }

  // Terug naar de oorspronkelijke taakvolgorde, zodat de UI niet verspringt.
  const byTaskId = new Map(schedule.map((a) => [a.task.id, a]))
  return {
    ok: true,
    schedule: tasks.map((t) => byTaskId.get(t.id)!).filter(Boolean),
  }
}

/** Hoe vaak deze user deze taak al deed. Gekeyd op taaknaam — zie types.ts. */
export function timesDone(user: User, task: Task): number {
  return user.taskCounts[task.name] ?? 0
}

/**
 * Kiest `count` users voor `task`: eerst wie het minst deed, en bij gelijke
 * tellers willekeurig binnen die groep.
 */
function pickFairly(
  candidates: readonly User[],
  task: Task,
  count: number,
  rng: Rng,
): User[] {
  if (count >= candidates.length) return candidates.slice()

  // Groepeer per teller, zodat we de gelijkspel-groep als geheel kunnen behandelen.
  const byCount = new Map<number, User[]>()
  for (const user of candidates) {
    const n = timesDone(user, task)
    const group = byCount.get(n)
    if (group) group.push(user)
    else byCount.set(n, [user])
  }

  const levels = [...byCount.keys()].sort((a, b) => a - b)
  const picked: User[] = []

  for (const level of levels) {
    const group = byCount.get(level)!
    const stillNeeded = count - picked.length
    if (stillNeeded <= 0) break

    if (group.length <= stillNeeded) {
      // Hele groep past er nog in: geen keuze te maken, dus geen shuffle nodig.
      picked.push(...group)
    } else {
      // Dit is de groep waarin we moeten kiezen: shuffle en pak wat we nodig hebben.
      picked.push(...shuffled(group, rng).slice(0, stillNeeded))
      break
    }
  }

  return picked
}
