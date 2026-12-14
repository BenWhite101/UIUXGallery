import type { CSSProperties } from 'react'
import { ArrowRight, Loader2, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ButtonProps {
  label?: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  icon?: 'none' | 'leading' | 'trailing'
  radius?: number
  borderWidth?: number
  shadow?: 'none' | 'sm' | 'md' | 'lg'
  fontSize?: number
  weight?: 'regular' | 'medium' | 'semibold'
  paddingX?: number
  /** Force a visual state for documentation; "default" behaves normally. */
  state?: 'default' | 'hover' | 'focus' | 'active' | 'disabled' | 'loading'
  duration?: number
  easing?: 'ease-out' | 'ease-in-out' | 'linear' | 'emphasized'
  fullWidth?: boolean
}

const variants = {
  primary: 'bg-accent text-accent-fg border-transparent hover:bg-accent-hover data-[force=hover]:bg-accent-hover',
  secondary: 'bg-surface text-fg border-border hover:bg-surface-2 hover:border-border-strong data-[force=hover]:bg-surface-2',
  outline: 'bg-transparent text-fg border-border-strong hover:bg-surface-2 data-[force=hover]:bg-surface-2',
  ghost: 'bg-transparent text-fg border-transparent hover:bg-surface-2 data-[force=hover]:bg-surface-2',
  danger: 'bg-danger text-danger-fg border-transparent hover:brightness-110 data-[force=hover]:brightness-110',
}

const heights = { sm: 32, md: 40, lg: 48 }
const shadows = { none: 'none', sm: 'var(--shadow-sm)', md: 'var(--shadow-md)', lg: 'var(--shadow-lg)' }
const easings = {
  'ease-out': 'var(--ease-out)',
  'ease-in-out': 'var(--ease-in-out)',
  emphasized: 'var(--ease-emphasized)',
  linear: 'linear',
}
const weights = { regular: 400, medium: 500, semibold: 600 }

/**
 * A fully tokenised button. Every visual property maps to a prop or a design token,
 * which makes it a good subject for the playground.
 */
export default function Button({
  label = 'Continue',
  variant = 'primary',
  size = 'md',
  icon = 'trailing',
  radius = 8,
  borderWidth = 1,
  shadow = 'sm',
  fontSize = 14,
  weight = 'medium',
  paddingX = 16,
  state = 'default',
  duration = 160,
  easing = 'ease-out',
  fullWidth = false,
}: ButtonProps) {
  const loading = state === 'loading'
  const disabled = state === 'disabled' || loading
  const style: CSSProperties = {
    height: heights[size],
    paddingInline: paddingX,
    borderRadius: radius,
    borderWidth,
    fontSize,
    fontWeight: weights[weight],
    boxShadow: variant === 'ghost' ? 'none' : shadows[shadow],
    transitionDuration: `${duration}ms`,
    transitionTimingFunction: easings[easing],
  }
  return (
    <button
      type="button"
      disabled={disabled}
      aria-busy={loading || undefined}
      data-force={state}
      style={style}
      className={cn(
        'relative inline-flex items-center justify-center gap-2 border border-solid whitespace-nowrap select-none',
        'transition-[background-color,border-color,box-shadow,transform,filter] active:scale-[0.97] data-[force=active]:scale-[0.97]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[force=focus]:outline-2 data-[force=focus]:outline-offset-2 data-[force=focus]:outline-ring',
        'disabled:cursor-not-allowed data-[force=disabled]:opacity-50',
        variants[variant],
        fullWidth && 'w-full max-w-sm',
      )}
    >
      {loading && <Loader2 className="absolute size-4 animate-spin" aria-hidden />}
      <span className={cn('inline-flex items-center gap-2', loading && 'invisible')}>
        {icon === 'leading' && <Plus className="size-4" aria-hidden />}
        {label}
        {icon === 'trailing' && <ArrowRight className="size-4" aria-hidden />}
      </span>
      {loading && <span className="sr-only">Loading</span>}
    </button>
  )
}
