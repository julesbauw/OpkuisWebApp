import { useEffect, useState } from 'react'

/**
 * Leest een getypt getal uit. Geeft null bij onbruikbare invoer, zodat de aanroeper
 * kan terugvallen op de vorige waarde in plaats van op 0.
 */
export function parseCount(raw: string, min: number, max: number): number | null {
  const digits = raw.replace(/\D/g, '')
  if (digits === '') return null
  const n = Number.parseInt(digits, 10)
  if (Number.isNaN(n)) return null
  return Math.min(max, Math.max(min, n))
}

/**
 * Min/plus-teller, zoals in select_task_amount.png.
 *
 * Met `editable` is het getal ook in te tikken — handig zodra je bij een taak
 * meer dan een paar mensen nodig hebt en tien keer op + tikken vervelend wordt.
 */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
  editable = false,
}: {
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  label: string
  editable?: boolean
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={`${label}: één minder`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="flex size-10 items-center justify-center rounded-xl text-2xl
          text-accent active:bg-slate-200 disabled:opacity-30"
      >
        −
      </button>

      {editable ? (
        <CountInput value={value} onChange={onChange} min={min} max={max} label={label} />
      ) : (
        <span className="w-8 text-center text-lg font-semibold tabular-nums">{value}</span>
      )}

      <button
        type="button"
        aria-label={`${label}: één meer`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="flex size-10 items-center justify-center rounded-xl text-2xl
          text-accent active:bg-slate-200 disabled:opacity-30"
      >
        +
      </button>
    </div>
  )
}

function CountInput({
  value,
  onChange,
  min,
  max,
  label,
}: {
  value: number
  onChange: (next: number) => void
  min: number
  max: number
  label: string
}) {
  // Eigen tekststaat, zodat het veld tijdens het typen leeg mag zijn.
  const [text, setText] = useState(String(value))

  // Volgt de + en − knoppen, en correcties van buitenaf.
  useEffect(() => setText(String(value)), [value])

  function commit() {
    const parsed = parseCount(text, min, max)
    if (parsed === null) {
      setText(String(value))
      return
    }
    setText(String(parsed))
    if (parsed !== value) onChange(parsed)
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={`aantal voor ${label}`}
      value={text}
      onChange={(e) => setText(e.target.value.replace(/\D/g, ''))}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      className="w-12 rounded-lg border border-slate-300 bg-white py-1 text-center
        text-lg font-semibold tabular-nums outline-none focus:border-accent"
    />
  )
}
