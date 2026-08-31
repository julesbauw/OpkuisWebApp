import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost'

const styles: Record<Variant, string> = {
  primary: 'bg-accent text-white active:bg-accent-strong disabled:bg-slate-300',
  secondary: 'bg-white text-accent border border-slate-200 active:bg-slate-100',
  danger: 'bg-white text-red-600 border border-red-200 active:bg-red-50',
  success: 'bg-emerald-600 text-white active:bg-emerald-700 disabled:bg-slate-300',
  ghost: 'bg-transparent text-ink-soft active:bg-slate-200',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  full?: boolean
}

export function Button({ variant = 'primary', full, className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`min-h-12 rounded-2xl px-5 font-semibold transition-colors
        disabled:cursor-not-allowed disabled:opacity-60
        ${full ? 'w-full' : ''} ${styles[variant]} ${className}`}
    />
  )
}
