import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useHousehold } from '../hooks/useHousehold'
import { generateSchedule } from '../domain/generateSchedule'
import type { TaskCounts } from '../domain/types'
import { Screen } from '../components/ui/Screen'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Stepper } from '../components/ui/Stepper'
import { ErrorNote, Loading } from '../components/ui/States'
import { TakHeading } from '../components/ui/TakPicker'
import { groupByTak } from '../domain/tak'
import { useScheduleDraft } from '../hooks/useScheduleDraft'

/**
 * Aanwezigen aanvinken en per taak het aantal zetten, zoals select_users.png en
 * select_task_amount.png.
 *
 * De generate-knop blijft geblokkeerd tot het aantal plaatsen exact gelijk is aan
 * het aantal aanwezigen — dat is de randvoorwaarde van het algoritme, en de
 * mockup toont beide getallen juist daarvoor.
 */
export function ScheduleSetupScreen() {
  const { hid = '' } = useParams()
  const navigate = useNavigate()
  const { users, tasks, loading, error } = useHousehold(hid)
  const { setDraft } = useScheduleDraft()

  const [present, setPresent] = useState<Set<string>>(new Set())
  const [counts, setCounts] = useState<TaskCounts>({})
  const [failure, setFailure] = useState<string | null>(null)

  const presentCount = present.size
  const neededCount = useMemo(
    () => tasks.reduce((sum, t) => sum + (counts[t.id] ?? 0), 0),
    [tasks, counts],
  )
  const matches = presentCount > 0 && presentCount === neededCount

  function toggle(userId: string) {
    setPresent((prev) => {
      const next = new Set(prev)
      if (next.has(userId)) next.delete(userId)
      else next.add(userId)
      return next
    })
  }

  /** Een hele tak in één tik aan- of afvinken. */
  function toggleMany(userIds: string[], on: boolean) {
    setPresent((prev) => {
      const next = new Set(prev)
      for (const id of userIds) {
        if (on) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  function generate() {
    const presentUsers = users.filter((u) => present.has(u.id))
    const result = generateSchedule({ tasks, presentUsers, taskCounts: counts })

    if (!result.ok) {
      setFailure(
        result.error.kind === 'noTasks'
          ? 'Dit household heeft nog geen taken.'
          : `Er zijn ${result.error.present} aanwezigen maar ${result.error.needed} plaatsen.`,
      )
      return
    }

    setDraft({ hid, schedule: result.schedule, presentUserIds: [...present], counts })
    navigate(`/household/${hid}/schema/resultaat`)
  }

  return (
    <Screen
      title="Schema maken"
      back
      footer={
        <>
          <div className="mb-2 flex justify-between text-sm font-medium">
            <span className={matches ? 'text-emerald-700' : 'text-ink-soft'}>
              Aanwezig: {presentCount}
            </span>
            <span className={matches ? 'text-emerald-700' : 'text-ink-soft'}>
              Plaatsen: {neededCount}
            </span>
          </div>
          <Button full disabled={!matches} onClick={generate}>
            {matches
              ? 'Genereer schema'
              : presentCount === 0
                ? 'Selecteer wie er is'
                : `Nog ${Math.abs(neededCount - presentCount)} ${
                    neededCount > presentCount ? 'aanwezige(n) tekort' : 'plaats(en) tekort'
                  }`}
          </Button>
        </>
      }
    >
      {error && <ErrorNote message={error} />}
      {failure && <ErrorNote message={failure} />}
      {loading && <Loading />}

      {!loading && (
        <div className="space-y-6">
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Wie is er?</h2>
              <button
                type="button"
                onClick={() =>
                  setPresent(
                    present.size === users.length ? new Set() : new Set(users.map((u) => u.id)),
                  )
                }
                className="text-sm font-semibold text-accent"
              >
                {present.size === users.length ? 'Niemand' : 'Allemaal'}
              </button>
            </div>
            {groupByTak(users).map((group) => {
              const ids = group.items.map((u) => u.id)
              const allOn = ids.every((id) => present.has(id))
              return (
                <div key={group.label}>
                  <TakHeading
                    label={group.label}
                    count={ids.filter((id) => present.has(id)).length}
                    action={
                      <button
                        type="button"
                        onClick={() => toggleMany(ids, !allOn)}
                        className="shrink-0 text-sm font-semibold text-accent"
                      >
                        {allOn ? 'geen' : 'alle'}
                      </button>
                    }
                  />
                  <div className="space-y-2">
                    {group.items.map((u) => {
                      const on = present.has(u.id)
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => toggle(u.id)}
                          aria-pressed={on}
                          className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left
                            transition-colors ${on ? 'bg-chip font-semibold' : 'bg-card'}`}
                        >
                          <span
                            aria-hidden
                            className={`flex size-6 shrink-0 items-center justify-center rounded-md
                              border-2 text-sm ${
                                on ? 'border-accent bg-accent text-white' : 'border-slate-400'
                              }`}
                          >
                            {on ? '✓' : ''}
                          </span>
                          <span className="truncate">{u.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">Aantal mensen per taak</h2>
            <div className="space-y-2">
              {tasks.map((t) => (
                <Card key={t.id}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate">{t.name}</span>
                    <Stepper
                      editable
                      label={t.name}
                      value={counts[t.id] ?? 0}
                      max={users.length}
                      onChange={(n) => setCounts((prev) => ({ ...prev, [t.id]: n }))}
                    />
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>
      )}
    </Screen>
  )
}
