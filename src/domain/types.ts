import type { Tak } from './tak'

/** Een household: het document Households/{id}. */
export type Household = {
  id: string
  name: string
}

/** Households/{hid}/tasks/{id}. Hogere priority wordt eerst toegewezen. */
export type Task = {
  id: string
  name: string
  priority: number
}

/**
 * Households/{hid}/users/{id}.
 *
 * `taskCounts` is in Firestore het veld `tasks` en is gekeyd op TAAKNAAM, niet op
 * taak-id. Dat is historisch zo gegroeid en blijft zo; zie renameTask in
 * data/householdRepo.ts, dat de key overal meeschrijft bij een hernoeming.
 *
 * `tak` is null voor users die er al stonden voor dit veld bestond; die komen in
 * de lijsten onderaan te staan tot iemand ze een tak geeft.
 */
export type User = {
  id: string
  name: string
  tak: Tak | null
  taskCounts: Record<string, number>
}

/** Het resultaat van een generatie: per taak de toegewezen users. */
export type Assignment = {
  task: Task
  users: User[]
}

export type Schedule = Assignment[]

/** Hoeveel mensen er per taak nodig zijn, gekeyd op taak-id. */
export type TaskCounts = Record<string, number>
