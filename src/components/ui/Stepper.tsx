/** Min/plus-teller, zoals in select_task_amount.png. */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
}: {
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  label: string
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
      <span className="w-8 text-center text-lg font-semibold tabular-nums">{value}</span>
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
