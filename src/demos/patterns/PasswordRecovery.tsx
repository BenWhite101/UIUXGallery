import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, KeyRound, MailCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface PasswordRecoveryProps {
  /** Seconds before "resend" is available again. */
  resendCooldown?: number
}

type Stage = 'request' | 'sent' | 'reset' | 'done'

/**
 * Password recovery that respects privacy and patience: the same message whether or not
 * the account exists, a resend cooldown with a visible timer, and a clear success state.
 */
export default function PasswordRecovery({ resendCooldown = 30 }: PasswordRecoveryProps) {
  const [stage, setStage] = useState<Stage>('request')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (cooldown <= 0) return
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(id)
  }, [cooldown])

  const request = (event: FormEvent) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Enter the email you signed up with')
    setError('')
    setStage('sent')
    setCooldown(resendCooldown)
  }

  const reset = (event: FormEvent) => {
    event.preventDefault()
    if (password.length < 8) return setError('Use at least 8 characters')
    if (password !== confirm) return setError('Passwords don’t match')
    setError('')
    setStage('done')
  }

  const input = 'mt-1.5 h-10 w-full rounded-lg border bg-surface px-3 text-sm outline-none focus:ring-3'
  const icon = { request: KeyRound, sent: MailCheck, reset: KeyRound, done: Check }[stage]
  const Icon = icon

  return (
    <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={stage} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          <span className={cn('grid size-11 place-items-center rounded-xl', stage === 'done' ? 'bg-success-soft text-success' : 'bg-surface-2 text-muted')}>
            <Icon className="size-5" aria-hidden />
          </span>
          {stage === 'request' && (
            <form onSubmit={request} noValidate className="mt-4">
              <h3 className="text-lg font-semibold">Forgot your password?</h3>
              <p className="mt-1 text-sm text-muted">Enter your email and we’ll send a link to reset it.</p>
              <label className="mt-5 block text-sm font-medium">
                Email
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error || undefined} aria-describedby={error ? 'pr-error' : undefined} className={cn(input, error ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20')} />
              </label>
              {error && <p id="pr-error" className="mt-1 text-xs text-danger">{error}</p>}
              <button type="submit" className="mt-4 h-10 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg">Send reset link</button>
            </form>
          )}
          {stage === 'sent' && (
            <div className="mt-4">
              <h3 className="text-lg font-semibold">Check your inbox</h3>
              <p className="mt-1 text-sm text-muted">
                If an account exists for <span className="font-medium text-fg">{email}</span>, you’ll get a reset link within a few minutes. It expires in 1 hour.
              </p>
              <button type="button" onClick={() => setStage('reset')} className="mt-5 h-10 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg">Open reset link (demo)</button>
              <p className="mt-3 text-center text-xs text-muted" aria-live="polite">
                Didn’t get it?{' '}
                <button type="button" disabled={cooldown > 0} onClick={() => setCooldown(resendCooldown)} className="font-medium text-accent-text disabled:text-subtle">
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}
                </button>
              </p>
            </div>
          )}
          {stage === 'reset' && (
            <form onSubmit={reset} noValidate className="mt-4">
              <h3 className="text-lg font-semibold">Choose a new password</h3>
              <label className="mt-5 block text-sm font-medium">New password<input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={cn(input, 'border-border focus:border-accent focus:ring-accent/20')} /></label>
              <label className="mt-3 block text-sm font-medium">Confirm password<input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-describedby={error ? 'pr-error2' : undefined} className={cn(input, 'border-border focus:border-accent focus:ring-accent/20')} /></label>
              <p id="pr-error2" role="alert" className="mt-1 min-h-4 text-xs text-danger">{error}</p>
              <button type="submit" className="mt-3 h-10 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg">Update password</button>
            </form>
          )}
          {stage === 'done' && (
            <div className="mt-4" role="status">
              <h3 className="text-lg font-semibold">Password updated</h3>
              <p className="mt-1 text-sm text-muted">We’ve signed you out of other devices for safety.</p>
              <button type="button" onClick={() => { setStage('request'); setPassword(''); setConfirm('') }} className="mt-5 h-10 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg">Continue to sign in</button>
            </div>
          )}
          {stage !== 'request' && stage !== 'done' && (
            <button type="button" onClick={() => setStage('request')} className="mt-4 inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
              <ArrowLeft className="size-3" aria-hidden /> Use a different email
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
