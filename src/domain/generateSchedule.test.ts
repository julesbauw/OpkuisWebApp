import { describe, expect, it } from 'vitest'
import { generateSchedule } from './generateSchedule'
import { moveUser } from './moveUser'
import { scheduleToText } from './scheduleToText'
import { seededRng } from './rng'
import type { Task, User } from './types'
import type { Tak } from './tak'

const task = (name: string, priority: number): Task => ({ id: `t-${name}`, name, priority })

const user = (name: string, counts: Record<string, number> = {}): User => ({
  id: `u-${name}`,
  name,
  tak: null,
  taskCounts: counts,
})

/** Kort: welke namen kreeg taak `naam` toegewezen. */
function namesFor(schedule: ReturnType<typeof generateSchedule>, taskName: string) {
  if (!schedule.ok) throw new Error('verwachtte een geldig schema')
  const a = schedule.schedule.find((x) => x.task.name === taskName)
  return (a?.users ?? []).map((u) => u.name).sort()
}

describe('generateSchedule', () => {
  it('weigert als het aantal benodigde plaatsen niet klopt met de aanwezigen', () => {
    const result = generateSchedule({
      tasks: [task('keuken', 5)],
      presentUsers: [user('a'), user('b')],
      taskCounts: { 't-keuken': 1 },
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toEqual({ kind: 'countMismatch', needed: 1, present: 2 })
  })

  it('kiest wie de taak het minst vaak deed', () => {
    const result = generateSchedule({
      tasks: [task('wc', 0)],
      presentUsers: [
        user('vaak', { wc: 9 }),
        user('nooit', { wc: 0 }),
        user('soms', { wc: 3 }),
      ],
      taskCounts: { 't-wc': 3 },
    })
    // Alle drie nodig, dus alle drie toegewezen.
    expect(namesFor(result, 'wc')).toEqual(['nooit', 'soms', 'vaak'])
  })

  it('slaat wie de taak vaak deed over als er minder plaatsen zijn', () => {
    const result = generateSchedule({
      // wc heeft de hoogste priority, dus wc kiest eerst uit alle drie.
      tasks: [task('wc', 9), task('boven', 1)],
      presentUsers: [
        user('vaak', { wc: 9 }),
        user('nooit', { wc: 0 }),
        user('soms', { wc: 3 }),
      ],
      taskCounts: { 't-wc': 1, 't-boven': 2 },
    })
    expect(namesFor(result, 'wc')).toEqual(['nooit'])
    expect(namesFor(result, 'boven')).toEqual(['soms', 'vaak'])
  })

  it('handelt taken af in aflopende priority', () => {
    // Beide users deden 'laag' nog nooit, maar 'hoog' heeft priority en kiest eerst.
    // De user met de laagste teller voor 'hoog' moet daar terechtkomen.
    const result = generateSchedule({
      tasks: [task('laag', 1), task('hoog', 9)],
      presentUsers: [user('x', { hoog: 5 }), user('y', { hoog: 0 })],
      taskCounts: { 't-laag': 1, 't-hoog': 1 },
    })
    expect(namesFor(result, 'hoog')).toEqual(['y'])
    expect(namesFor(result, 'laag')).toEqual(['x'])
  })

  it('neemt de volledige gelijkspel-groep mee en kiest daar willekeurig uit', () => {
    // p1:0 p2:0 p3:1 p4:2 p5:2 p6:2 p7:10, 4 nodig.
    // p1,p2,p3 zitten er zeker in (0,0,1 = 3 mensen), de vierde komt uit {p4,p5,p6}.
    const present = [
      user('p1', { boven: 0 }),
      user('p2', { boven: 0 }),
      user('p3', { boven: 1 }),
      user('p4', { boven: 2 }),
      user('p5', { boven: 2 }),
      user('p6', { boven: 2 }),
      user('p7', { boven: 10 }),
    ]
    const tasks = [task('boven', 5), task('rest', 0)]
    const counts = { 't-boven': 4, 't-rest': 3 }

    const gekozenVierde = new Set<string>()
    for (let seed = 1; seed <= 40; seed++) {
      const result = generateSchedule({
        tasks,
        presentUsers: present,
        taskCounts: counts,
        rng: seededRng(seed),
      })
      const boven = namesFor(result, 'boven')
      expect(boven).toContain('p1')
      expect(boven).toContain('p2')
      expect(boven).toContain('p3')
      expect(boven).not.toContain('p7')
      expect(boven).toHaveLength(4)

      const vierde = boven.find((n) => ['p4', 'p5', 'p6'].includes(n))!
      gekozenVierde.add(vierde)
    }
    // Over 40 seeds moeten alle drie de gelijkspelers een keer aan bod komen.
    expect([...gekozenVierde].sort()).toEqual(['p4', 'p5', 'p6'])
  })

  it('is deterministisch bij een vaste seed', () => {
    const args = {
      tasks: [task('a', 2), task('b', 1)],
      presentUsers: [user('u1'), user('u2'), user('u3'), user('u4')],
      taskCounts: { 't-a': 2, 't-b': 2 },
    }
    const one = generateSchedule({ ...args, rng: seededRng(7) })
    const two = generateSchedule({ ...args, rng: seededRng(7) })
    expect(namesFor(one, 'a')).toEqual(namesFor(two, 'a'))
    expect(namesFor(one, 'b')).toEqual(namesFor(two, 'b'))
  })

  it('geeft elke taak precies zijn gevraagde aantal en gebruikt iedereen één keer', () => {
    const present = Array.from({ length: 9 }, (_, i) => user(`u${i}`, { keuken: i % 3 }))
    const result = generateSchedule({
      tasks: [task('keuken', 5), task('buiten', 2), task('wc', 0)],
      presentUsers: present,
      taskCounts: { 't-keuken': 4, 't-buiten': 3, 't-wc': 2 },
      rng: seededRng(3),
    })
    if (!result.ok) throw new Error('verwachtte een geldig schema')
    expect(namesFor(result, 'keuken')).toHaveLength(4)
    expect(namesFor(result, 'buiten')).toHaveLength(3)
    expect(namesFor(result, 'wc')).toHaveLength(2)

    const alle = result.schedule.flatMap((a) => a.users.map((u) => u.id))
    expect(new Set(alle).size).toBe(9)
  })

  it('houdt de oorspronkelijke taakvolgorde aan in het resultaat', () => {
    const result = generateSchedule({
      tasks: [task('wc', 0), task('keuken', 5)],
      presentUsers: [user('a'), user('b')],
      taskCounts: { 't-wc': 1, 't-keuken': 1 },
      rng: seededRng(1),
    })
    if (!result.ok) throw new Error('verwachtte een geldig schema')
    expect(result.schedule.map((a) => a.task.name)).toEqual(['wc', 'keuken'])
  })
})

describe('moveUser', () => {
  it('verplaatst een user naar een andere taak', () => {
    const result = generateSchedule({
      tasks: [task('a', 2), task('b', 1)],
      presentUsers: [user('x'), user('y')],
      taskCounts: { 't-a': 1, 't-b': 1 },
      rng: seededRng(1),
    })
    if (!result.ok) throw new Error('verwachtte een geldig schema')

    const van = result.schedule.find((s) => s.users.length > 0)!
    const naar = result.schedule.find((s) => s.task.id !== van.task.id)!
    const verplaatste = van.users[0]

    const na = moveUser(result.schedule, verplaatste.id, naar.task.id)
    expect(na.find((s) => s.task.id === van.task.id)!.users).toHaveLength(0)
    expect(na.find((s) => s.task.id === naar.task.id)!.users.map((u) => u.id)).toContain(
      verplaatste.id,
    )
  })

  it('laat het schema ongemoeid bij een verplaatsing naar dezelfde taak', () => {
    const schedule = [
      { task: task('a', 1), users: [user('x')] },
      { task: task('b', 0), users: [] },
    ]
    expect(moveUser(schedule, 'u-x', 't-a')).toBe(schedule)
  })
})

describe('scheduleToText', () => {
  it('schrijft één regel per taak en laat lege taken weg', () => {
    const text = scheduleToText([
      { task: task('keuken', 5), users: [user('blauwe draak')] },
      { task: task('boven', 3), users: [user('bultrug'), user('newfoundlander')] },
      { task: task('wc', 0), users: [] },
    ])
    expect(text).toBe('keuken: blauwe draak\nboven: bultrug, newfoundlander')
  })

  it('zet de namen per tak, in de vaste tak-orde', () => {
    const inTak = (name: string, tak: Tak): User => ({ ...user(name), tak })
    const text = scheduleToText([
      {
        task: task('keuken', 5),
        users: [inTak('senior', 'Seniors'), inTak('bever', 'Bever'), inTak('welp', 'Welpen')],
      },
    ])
    expect(text).toBe('keuken: bever, welp, senior')
  })
})
