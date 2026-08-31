import { createContext, useContext, useState } from 'react'
import type { Schedule, TaskCounts } from '../domain/types'

/**
 * Het nog niet geaccepteerde schema, tussen het setup- en het resultaatscherm.
 *
 * Bewust in het geheugen en niet in de URL: het gaat om een concept dat pas bij
 * Accept in de database landt.
 */
export type ScheduleDraft = {
  hid: string
  schedule: Schedule
  presentUserIds: string[]
  counts: TaskCounts
}

type Ctx = {
  draft: ScheduleDraft | null
  setDraft: (d: ScheduleDraft | null) => void
}

const DraftContext = createContext<Ctx | null>(null)

export function ScheduleDraftProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<ScheduleDraft | null>(null)
  return (
    <DraftContext.Provider value={{ draft, setDraft }}>{children}</DraftContext.Provider>
  )
}

export function useScheduleDraft(): Ctx {
  const ctx = useContext(DraftContext)
  if (!ctx) throw new Error('useScheduleDraft moet binnen een ScheduleDraftProvider staan')
  return ctx
}
