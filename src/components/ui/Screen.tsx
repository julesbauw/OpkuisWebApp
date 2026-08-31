import { useNavigate } from 'react-router-dom'

/** Titelbalk met terugknop plus een scrollende body, zoals alle mockups. */
export function Screen({
  title,
  back,
  children,
  footer,
}: {
  title: string
  back?: boolean
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const navigate = useNavigate()

  return (
    <div className="flex h-full flex-col">
      <header
        className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white
          px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]"
      >
        {back && (
          <button
            type="button"
            aria-label="Terug"
            onClick={() => navigate(-1)}
            className="-ml-2 flex size-10 items-center justify-center rounded-full
              text-2xl active:bg-slate-100"
          >
            ←
          </button>
        )}
        <h1 className="truncate text-xl font-semibold">{title}</h1>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</main>

      {footer && (
        <footer
          className="shrink-0 border-t border-slate-200 bg-white px-4 py-3
            pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          {footer}
        </footer>
      )}
    </div>
  )
}
