export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`rounded-2xl bg-card px-4 py-3 shadow-sm ${className}`}>{children}</div>
  )
}
