import { useEffect, useState } from 'react'
import { watchTasks, watchUsers } from '../data/householdRepo'
import type { Task, User } from '../domain/types'

export type HouseholdData = {
  users: User[]
  tasks: Task[]
  loading: boolean
  error: string | null
}

/**
 * Live users en taken van één household. Via onSnapshot, zodat twee gsm's die
 * tegelijk openstaan hetzelfde zien.
 */
export function useHousehold(hid: string | undefined): HouseholdData {
  const [users, setUsers] = useState<User[] | null>(null)
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!hid) return
    setUsers(null)
    setTasks(null)
    setError(null)

    const fail = (e: Error) => setError(e.message)
    const stopUsers = watchUsers(hid, setUsers, fail)
    const stopTasks = watchTasks(hid, setTasks, fail)
    return () => {
      stopUsers()
      stopTasks()
    }
  }, [hid])

  return {
    users: users ?? [],
    tasks: tasks ?? [],
    loading: users === null || tasks === null,
    error,
  }
}
