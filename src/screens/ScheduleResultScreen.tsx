import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useHousehold } from '../hooks/useHousehold'
import { useScheduleDraft, type ScheduleDraft } from '../hooks/useScheduleDraft'
import { useWriteGate } from '../hooks/useWriteGate'
import { generateSchedule } from '../domain/generateSchedule'
import { moveUser } from '../domain/moveUser'
import { scheduleToText } from '../domain/scheduleToText'
import type { User } from '../domain/types'
import { acceptSchedule } from '../data/householdRepo'
import { Screen } from '../components/ui/Screen'
import { Button } from '../components/ui/Button'
import { Sheet } from '../components/ui/Dialog'
import { Empty, ErrorNote } from '../components/ui/States'
import { compareByTak } from '../domain/tak'

/**
 * Het klaargemaakte schema, zoals images/Result.png: tekstblok om te kopiëren,
 * Regenerate, Cancel en Accept. Plus wat de Flutter-app niet had: een user nog
 * naar een andere taak verplaatsen.
 */
export function ScheduleResultScreen() {
  const { hid = '' } = useParams()
  const navigate = useNavigate()
  const { draft } = useScheduleDraft()

  if (!draft || draft.hid !== hid) {
    return (
      <Screen title="Schema" back>
        <Empty message="Geen schema klaar. Maak er eerst een." />
        <Button full className="mt-4" onClick={() => navigate(`/household/${hid}/schema`)}>
          Naar schema maken
        </Button>
      </Screen>
    )
  }

  return <Result hid={hid} draft={draft} />
}

/** Het eigenlijke scherm, met een concept waarvan vaststaat dat het bestaat. */
function Result({ hid, draft }: { hid: string; draft: ScheduleDraft }) {
  const navigate = useNavigate()
  const { setDraft } = useScheduleDraft()
  const { users, tasks } = useHousehold(hid)
  const { guard, busy } = useWriteGate()

  const [moving, setMoving] = useState<User | null>(null)
  const [copied, setCopied] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  const text = scheduleToText(draft.schedule)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setFailure('Kopiëren lukte niet. Selecteer de tekst en kopieer met de hand.')
    }
  }

  function regenerate() {
    const presentUsers = users.filter((u) => draft.presentUserIds.includes(u.id))
    const result = generateSchedule({ tasks, presentUsers, taskCounts: draft.counts })
    if (!result.ok) {
      setFailure('Opnieuw genereren lukte niet — de aantallen kloppen niet meer.')
      return
    }
    setFailure(null)
    setDraft({ ...draft, schedule: result.schedule })
  }

  async function accept() {
    setFailure(null)
    await guard(async () => {
      try {
        await acceptSchedule(hid, draft.schedule)
      } catch (e) {
        setFailure(`Opslaan mislukt: ${(e as Error).message}`)
        return
      }
      setDraft(null)
      navigate(`/household/${hid}`)
    })
  }

  return (
    <Screen
      title="Schema"
      back
      footer={
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={copy}>
            {copied ? 'Gekopieerd ✓' : 'Kopieer'}
          </Button>
          <Button variant="secondary" onClick={regenerate}>
            Opnieuw
          </Button>
          <Button variant="ghost" onClick={() => navigate(-1)}>
            Annuleer
          </Button>
          <Button variant="success" disabled={busy} onClick={() => void accept()}>
            {busy ? 'Bezig…' : 'Accepteer'}
          </Button>
        </div>
      }
    >
      {failure && <ErrorNote message={failure} />}

      <pre
        className="mb-4 overflow-x-auto rounded-2xl bg-white px-4 py-3 font-mono text-sm
          whitespace-pre-wrap"
      >
        {text || '(leeg)'}
      </pre>

      <p className="mb-2 text-sm text-ink-soft">
        Tik op een naam om die naar een andere taak te verplaatsen.
      </p>

      <div className="space-y-3">
        {draft.schedule.map(({ task, users: assigned }) => (
          <div key={task.id} className="rounded-2xl bg-card px-4 py-3">
            <p className="mb-2 font-semibold">{task.name}</p>
            {assigned.length === 0 ? (
              <p className="text-sm text-ink-soft">niemand</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[...assigned].sort(compareByTak).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setMoving(u)}
                    className="flex items-center gap-2 rounded-full bg-white px-3 py-2
                      text-sm font-medium shadow-sm active:bg-slate-100"
                  >
                    {u.name}
                    {u.tak && (
                      <span className="rounded-full bg-chip px-2 py-0.5 text-xs font-semibold">
                        {u.tak}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {moving && (
        <Sheet title={`${moving.name} verplaatsen naar…`} onClose={() => setMoving(null)}>
          <div className="space-y-2">
            {draft.schedule
              .filter((a) => !a.users.some((u) => u.id === moving.id))
              .map(({ task }) => (
                <Button
                  key={task.id}
                  variant="secondary"
                  full
                  onClick={() => {
                    setDraft({ ...draft, schedule: moveUser(draft.schedule, moving.id, task.id) })
                    setMoving(null)
                  }}
                >
                  {task.name}
                </Button>
              ))}
          </div>
        </Sheet>
      )}
    </Screen>
  )
}
