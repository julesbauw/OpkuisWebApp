import { useState } from 'react'
import { Sheet } from './ui/Dialog'
import { Button } from './ui/Button'

/**
 * Gevraagd bij de eerste schrijfactie op dit toestel. Daarna houdt Firebase de
 * sessie vast, dus dit komt maar één keer terug.
 */
export function PasswordDialog({
  onSubmit,
  onCancel,
  error,
}: {
  onSubmit: (password: string) => Promise<void>
  onCancel: () => void
  error: string | null
}) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!password || busy) return
    setBusy(true)
    try {
      await onSubmit(password)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Sheet title="Wachtwoord" onClose={onCancel}>
      <form onSubmit={submit}>
        <p className="mb-3 text-sm text-ink-soft">
          Nodig om wijzigingen op te slaan. Wordt maar één keer per toestel gevraagd.
        </p>
        <input
          type="password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-2 w-full rounded-xl border border-slate-300 px-4 py-3
            outline-none focus:border-accent"
          placeholder="Wachtwoord"
        />
        {error && <p className="mb-2 text-sm font-medium text-red-600">{error}</p>}
        <div className="mt-3 flex gap-2">
          <Button type="button" variant="secondary" full onClick={onCancel}>
            Annuleer
          </Button>
          <Button type="submit" full disabled={!password || busy}>
            {busy ? 'Bezig…' : 'Ontgrendel'}
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
