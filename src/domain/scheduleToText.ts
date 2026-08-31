import { compareByTak } from './tak'
import type { Schedule } from './types'

/**
 * Het formaat dat in de groepschat gekopieerd wordt, zoals in Result.png:
 *
 *   keuken: blauwe draak
 *   boven: newfoundlander, bultrug
 *
 * Namen staan per tak, in de vaste tak-orde, net als overal in de app.
 */
export function scheduleToText(schedule: Schedule): string {
  return schedule
    .filter((a) => a.users.length > 0)
    .map((a) => {
      const namen = [...a.users].sort(compareByTak).map((u) => u.name)
      return `${a.task.name}: ${namen.join(', ')}`
    })
    .join('\n')
}
