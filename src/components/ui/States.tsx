export function Loading({ label = 'Laden…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-ink-soft">
      <div className="size-8 animate-spin rounded-full border-3 border-slate-300 border-t-accent" />
      <p>{label}</p>
    </div>
  )
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
      {message}
    </div>
  )
}

export function Empty({ message }: { message: string }) {
  return <p className="py-12 text-center text-ink-soft">{message}</p>
}
