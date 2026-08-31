import { useCallback, useEffect, useState } from 'react'
import { listHouseholds } from '../data/householdRepo'
import type { Household } from '../domain/types'

export function useHouseholds() {
  const [households, setHouseholds] = useState<Household[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    listHouseholds()
      .then((h) => alive && setHouseholds(h))
      .catch((e: Error) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [tick])

  /** Opnieuw ophalen, bijvoorbeeld na het toevoegen van een household. */
  const reload = useCallback(() => setTick((t) => t + 1), [])

  return { households: households ?? [], loading: households === null, error, reload }
}
