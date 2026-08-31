import { TAKKEN, ZONDER_TAK, type Tak } from '../../domain/tak'

/** Keuze uit de takken, met een expliciete optie om geen tak te hebben. */
export function TakPicker({
  value,
  onChange,
  disabled,
}: {
  value: Tak | null
  onChange: (tak: Tak | null) => void
  disabled?: boolean
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {TAKKEN.map((tak) => (
        <button
          key={tak}
          type="button"
          disabled={disabled}
          aria-pressed={value === tak}
          onClick={() => onChange(tak)}
          className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors
            disabled:opacity-50 ${
              value === tak
                ? 'bg-accent text-white'
                : 'bg-white text-ink-soft active:bg-slate-100'
            }`}
        >
          {tak}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        aria-pressed={value === null}
        onClick={() => onChange(null)}
        className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors
          disabled:opacity-50 ${
            value === null ? 'bg-slate-600 text-white' : 'bg-white text-ink-soft active:bg-slate-100'
          }`}
      >
        {ZONDER_TAK}
      </button>
    </div>
  )
}

/** Kopje boven een groep in een lijst, met optioneel een actie rechts. */
export function TakHeading({
  label,
  count,
  action,
}: {
  label: string
  count: number
  action?: React.ReactNode
}) {
  return (
    <div className="mt-4 mb-2 flex items-baseline gap-3 first:mt-0">
      <h3 className="text-sm font-bold tracking-wide text-ink-soft uppercase">{label}</h3>
      <span className="flex-1 text-sm text-ink-soft">{count}</span>
      {action}
    </div>
  )
}
