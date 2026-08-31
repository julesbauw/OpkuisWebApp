import { useEffect, useState } from 'react'
import { listHouseholds } from '../data/householdRepo'
import type { Household } from '../domain/types'

export function useHouseholds() {
  const [households, setHouseholds] = useState<Household[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    listHouseholds()
      .then((h) => alive && setHouseholds(h))
      .catch((e: Error) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [])

  return { households: households ?? [], loading: households === null, error }
}
