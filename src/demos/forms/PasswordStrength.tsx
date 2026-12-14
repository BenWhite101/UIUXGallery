import { useId, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Check, Eye, EyeOff, X } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface PasswordStrengthProps {
  minLength?: number
  showRules?: boolean
}

const levels = [
  { label: 'Too weak', tone: 'bg-danger', text: 'text-danger' },
  { label: 'Weak', tone: 'bg-danger', text: 'text-danger' },
  { label: 'Fair', tone: 'bg-warning', text: 'text-warning' },
  { label: 'Good', tone: 'bg-success', text: 'text-success' },
  { label: 'Strong', tone: 'bg-success', text: 'text-success' },
]

/**
 * Password field with a strength meter and live requirement checklist.
 * Requirements are listed up front, not revealed as errors after submit.
 */
export default function PasswordStrength({ minLength = 10, showRules = true }: PasswordStrengthProps) {
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const id = useId()

  const rules = useMemo(
    () => [
      { label: `At least ${minLength} characters`, ok: value.length >= minLength },
      { label: 'Upper and lower case letters', ok: /[a-z]/.test(value) && /[A-Z]/.test(value) },
      { label: 'A number', ok: /\d/.test(value) },
      { label: 'A symbol such as ! or #', ok: /[^A-Za-z0-9]/.test(value) },
    ],
    [value, minLength],
  )
  const score = value ? rules.filter((rule) => rule.ok).length : 0
  const level = levels[score]!

  return (
    <div className="w-full max-w-sm">
      <label htmlFor={id} className="text-sm font-medium">
        Create a password
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="new-password"
          aria-describedby={`${id}-strength ${id}-rules`}
          className="h-10 w-full rounded-lg border border-border bg-surface pr-10 pl-3 text-sm shadow-xs transition-colors outline-none focus:border-accent focus:ring-3 focus:ring-accent/20"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
        >
          {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      </div>
      <div className="mt-2.5 flex gap-1" aria-hidden>
        {[0, 1, 2, 3].map((segment) => (
          <div key={segment} className="h-1 flex-1 overflow-hidden rounded-full bg-surface-3">
            <motion.div className={cn('h-full', level.tone)} initial={false} animate={{ width: segment < score ? '100%' : '0%' }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} />
          </div>
        ))}
      </div>
      <p id={`${id}-strength`} aria-live="polite" className={cn('mt-1.5 text-xs font-medium', value ? level.text : 'text-subtle')}>
        {value ? `Strength: ${level.label}` : 'Use a passphrase you don’t use anywhere else.'}
      </p>
      {showRules && (
        <ul id={`${id}-rules`} className="mt-3 flex flex-col gap-1.5">
          {rules.map((rule) => (
            <li key={rule.label} className={cn('flex items-center gap-2 text-xs transition-colors', rule.ok ? 'text-fg' : 'text-muted')}>
              <span className={cn('grid size-4 place-items-center rounded-full transition-colors', rule.ok ? 'bg-success text-success-fg' : 'bg-surface-3 text-subtle')}>
                {rule.ok ? <Check className="size-2.5" strokeWidth={3} aria-hidden /> : <X className="size-2.5" strokeWidth={3} aria-hidden />}
              </span>
              {rule.label}
              <span className="sr-only">{rule.ok ? '(met)' : '(not yet met)'}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
