import type { Schedule } from './types'

/**
 * Verplaatst een user naar een andere taak. Gebruikt door het resultaatscherm,
 * waar je een toewijzing nog met de hand wil bijstellen.
 *
 * De aantallen per taak schuiven mee: de brontaak houdt er één minder over, de
 * doeltaak één meer. Dat is de bedoeling van "verplaatsen" — er wordt niet
 * geruild met iemand anders.
 */
export function moveUser(
  schedule: Schedule,
  userId: string,
  toTaskId: string,
): Schedule {
  const from = schedule.find((a) => a.users.some((u) => u.id === userId))
  if (!from || from.task.id === toTaskId) return schedule

  const user = from.users.find((u) => u.id === userId)!

  return schedule.map((a) => {
    if (a.task.id === from.task.id) {
      return { ...a, users: a.users.filter((u) => u.id !== userId) }
    }
    if (a.task.id === toTaskId) {
      return { ...a, users: [...a.users, user] }
    }
    return a
  })
}
