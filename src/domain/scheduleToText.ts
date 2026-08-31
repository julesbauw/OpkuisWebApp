import type { Schedule } from './types'

/**
 * Het formaat dat in de groepschat gekopieerd wordt, zoals in Result.png:
 *
 *   keuken: blauwe draak
 *   boven: newfoundlander, bultrug
 */
export function scheduleToText(schedule: Schedule): string {
  return schedule
    .filter((a) => a.users.length > 0)
    .map((a) => `${a.task.name}: ${a.users.map((u) => u.name).join(', ')}`)
    .join('\n')
}
