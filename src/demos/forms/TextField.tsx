import { useId, useState } from 'react'
import { CircleAlert, CircleCheck, Loader2, Mail } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface TextFieldProps {
  label?: string
  placeholder?: string
  helper?: string
  /** Validate while typing (after first blur) or only on blur. */
  validateOn?: 'blur' | 'change'
  showIcon?: boolean
  size?: 'sm' | 'md' | 'lg'
  radius?: number
  /** Force a visual state for documentation. */
  state?: 'auto' | 'default' | 'focus' | 'disabled' | 'loading' | 'success' | 'error'
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const taken = ['hello@atlas.design', 'admin@atlas.design']

/**
 * Email field with inline validation that waits until you have finished
 * (first blur) before judging, then updates live as you correct it.
 * Includes a simulated async availability check.
 */
export default function TextField({
  label = 'Work email',
  placeholder = 'you@company.com',
  helper = 'We’ll send a confirmation link.',
  validateOn = 'change',
  showIcon = true,
  size = 'md',
  radius = 8,
  state = 'auto',
}: TextFieldProps) {
  const id = useId()
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const [checking, setChecking] = useState(false)
  const [available, setAvailable] = useState<boolean | null>(null)

  const check = (email: string) => {
    if (!emailPattern.test(email)) return
    setChecking(true)
    setAvailable(null)
    window.setTimeout(() => {
      setChecking(false)
      setAvailable(!taken.includes(email.toLowerCase()))
    }, 700)
  }

  const formatError = touched && value && !emailPattern.test(value) ? 'Enter an email like name@company.com' : touched && !value ? 'Email is required' : null
  const takenError = available === false ? 'That email already has an account. Sign in instead?' : null
  let current: Exclude<TextFieldProps['state'], 'auto' | undefined> = formatError || takenError ? 'error' : checking ? 'loading' : available ? 'success' : 'default'
  if (state !== 'auto') current = state
  const message = state === 'error' ? 'Enter an email like name@company.com' : formatError ?? takenError ?? (current === 'success' ? 'Looks good' : helper)
  const heights = { sm: 'h-8 text-sm', md: 'h-10 text-sm', lg: 'h-12 text-base' }

  return (
    <div className="w-full max-w-sm">
      <label htmlFor={id} className={cn('text-sm font-medium', current === 'disabled' && 'text-muted')}>
        {label}
      </label>
      <div className="relative mt-1.5">
        {showIcon && <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" aria-hidden />}
        <input
          id={id}
          type="email"
          value={value}
          placeholder={placeholder}
          disabled={current === 'disabled'}
          autoComplete="email"
          onChange={(event) => {
            setValue(event.target.value)
            setAvailable(null)
            if (validateOn === 'change' && touched) check(event.target.value)
          }}
          onBlur={() => {
            setTouched(true)
            check(value)
          }}
          aria-invalid={current === 'error' || undefined}
          aria-describedby={`${id}-message`}
          style={{ borderRadius: radius }}
          className={cn(
            'w-full border bg-surface pr-10 shadow-xs transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-subtle',
            heights[size],
            showIcon ? 'pl-9' : 'pl-3',
            'focus:border-accent focus:ring-3 focus:ring-accent/20',
            current === 'focus' && 'border-accent ring-3 ring-accent/20',
            current === 'error' && 'border-danger focus:border-danger focus:ring-danger/20',
            current === 'success' && 'border-success',
            current === 'default' && 'border-border hover:border-border-strong',
            current === 'loading' && 'border-border',
            current === 'disabled' && 'cursor-not-allowed border-border bg-surface-2 opacity-60',
          )}
        />
        <span className="absolute top-1/2 right-3 -translate-y-1/2" aria-hidden>
          {current === 'loading' && <Loader2 className="size-4 animate-spin text-subtle" />}
          {current === 'success' && <CircleCheck className="size-4 text-success" />}
          {current === 'error' && <CircleAlert className="size-4 text-danger" />}
        </span>
      </div>
      <p id={`${id}-message`} aria-live="polite" className={cn('mt-1.5 min-h-5 text-xs', current === 'error' ? 'text-danger' : current === 'success' ? 'text-success' : 'text-muted')}>
        {current === 'loading' ? 'Checking availability…' : message}
      </p>
    </div>
  )
}
