import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHouseholds } from '../hooks/useHouseholds'
import { useWriteGate } from '../hooks/useWriteGate'
import { createHousehold } from '../data/householdRepo'
import { Screen } from '../components/ui/Screen'
import { Button } from '../components/ui/Button'
import { Sheet } from '../components/ui/Dialog'
import { ErrorNote, Loading } from '../components/ui/States'

/** Tegelgrid om een household te kiezen, zoals images/homescreen.png. */
export function HomeScreen() {
  const { households, loading, error, reload } = useHouseholds()
  const { guard, busy } = useWriteGate()
  const [adding, setAdding] = useState(false)

  return (
    <Screen
      title="Opkuis"
      footer={
        <Button full variant="secondary" onClick={() => setAdding(true)}>
          + Household
        </Button>
      }
    >
      {error && <ErrorNote message={error} />}
      {loading && <Loading />}

      {!loading && !error && households.length === 0 && (
        <div className="mb-4 rounded-2xl bg-white px-4 py-3 text-sm text-ink-soft">
          <p className="mb-1 font-semibold text-ink">Nog geen households</p>
          <p>
            Bestaat er al data onder een household? Voeg er dan één toe en vul bij ID de
            bestaande id in (bijvoorbeeld <code className="font-mono">main</code>), zodat de
            users en taken die er al staan meekomen.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {households.map((h) => (
          <Link
            key={h.id}
            to={`/household/${h.id}`}
            className="flex aspect-square flex-col items-center justify-center gap-2
              rounded-3xl bg-chip p-4 text-center font-semibold shadow-sm
              active:brightness-95"
          >
            <span className="text-4xl" aria-hidden>
              🦘
            </span>
            <span className="text-lg leading-tight">{h.name}</span>
          </Link>
        ))}
      </div>

      {adding && (
        <AddHouseholdSheet
          busy={busy}
          onClose={() => setAdding(false)}
          onAdd={async (name, id) => {
            await guard(async () => {
              await createHousehold(name, id)
            })
            setAdding(false)
            reload()
          }}
        />
      )}
    </Screen>
  )
}

function AddHouseholdSheet({
  busy,
  onClose,
  onAdd,
}: {
  busy: boolean
  onClose: () => void
  onAdd: (name: string, id?: string) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [id, setId] = useState('')

  return (
    <Sheet title="Household toevoegen" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) void onAdd(name, id || undefined)
        }}
      >
        <label className="mb-1 block text-sm font-medium text-ink-soft">Naam</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Kangoeroes"
          className="mb-3 w-full rounded-xl border border-slate-300 px-4 py-3
            outline-none focus:border-accent"
        />

        <label className="mb-1 block text-sm font-medium text-ink-soft">
          ID (optioneel)
        </label>
        <input
          value={id}
          onChange={(e) => setId(e.target.value)}
          placeholder="automatisch uit de naam"
          className="mb-1 w-full rounded-xl border border-slate-300 px-4 py-3 font-mono
            outline-none focus:border-accent"
        />
        <p className="mb-3 text-xs text-ink-soft">
          Vul dit enkel in om een household te koppelen dat al users en taken heeft.
        </p>

        <div className="flex gap-2">
          <Button type="button" variant="secondary" full onClick={onClose}>
            Annuleer
          </Button>
          <Button type="submit" full disabled={!name.trim() || busy}>
            Voeg toe
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
