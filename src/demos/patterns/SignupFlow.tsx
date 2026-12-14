import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, CircleAlert, Sparkles } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface SignupFlowProps {
  /** Include the optional "invite your team" step. */
  includeInvite?: boolean
  showProgress?: boolean
}

type Step = 'account' | 'workspace' | 'role' | 'invite' | 'done'

const roles = ['Designer', 'Engineer', 'Product manager', 'Founder', 'Something else']

/**
 * A complete registration and onboarding journey: account, workspace, a
 * personalising question, optional invites and a welcome. Data persists across
 * steps, Back never loses input, and every step validates before continuing.
 */
export default function SignupFlow({ includeInvite = true, showProgress = true }: SignupFlowProps) {
  const steps: Step[] = ['account', 'workspace', 'role', ...(includeInvite ? (['invite'] as const) : []), 'done']
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [data, setData] = useState({ name: '', email: '', password: '', workspace: '', role: '', invites: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const step = steps[index] ?? 'done'
  const slug = data.workspace.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (step === 'account') {
      if (!data.name.trim()) next.name = 'Tell us what to call you'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) next.email = 'Enter a valid email address'
      if (data.password.length < 8) next.password = 'Use at least 8 characters'
    }
    if (step === 'workspace' && data.workspace.trim().length < 2) next.workspace = 'Workspace name needs at least 2 characters'
    if (step === 'role' && !data.role) next.role = 'Pick the closest match; you can change it later'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const go = (delta: number) => {
    if (delta > 0 && !validate()) return
    setErrors({})
    setDirection(delta)
    setIndex((i) => Math.min(Math.max(i + delta, 0), steps.length - 1))
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    go(1)
  }

  const field = (key: 'name' | 'email' | 'password' | 'workspace', label: string, type = 'text', autoComplete?: string) => (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        type={type}
        value={data[key]}
        autoComplete={autoComplete}
        onChange={(event) => setData((d) => ({ ...d, [key]: event.target.value }))}
        aria-invalid={!!errors[key] || undefined}
        aria-describedby={errors[key] ? `err-${key}` : undefined}
        className={cn('mt-1.5 h-10 w-full rounded-lg border bg-surface px-3 text-sm outline-none focus:ring-3', errors[key] ? 'border-danger focus:ring-danger/20' : 'border-border focus:border-accent focus:ring-accent/20')}
      />
      {errors[key] && (
        <span id={`err-${key}`} className="mt-1 flex items-center gap-1 text-xs text-danger">
          <CircleAlert className="size-3" aria-hidden /> {errors[key]}
        </span>
      )}
    </label>
  )

  const titles: Record<Step, [string, string]> = {
    account: ['Create your account', 'Free for 14 days. No card needed.'],
    workspace: ['Name your workspace', 'This is where your team’s work lives.'],
    role: ['What best describes you?', 'We’ll tailor templates to your work.'],
    invite: ['Invite your team', 'Optional. Collaboration is better together.'],
    done: ['You’re all set', ''],
  }

  return (
    <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-sm">
      {showProgress && step !== 'done' && (
        <div className="mb-5 flex items-center gap-3">
          <div className="flex flex-1 gap-1" aria-hidden>
            {steps.slice(0, -1).map((s, i) => (
              <span key={s} className={cn('h-1 flex-1 rounded-full transition-colors duration-300', i <= index ? 'bg-accent' : 'bg-surface-3')} />
            ))}
          </div>
          <span className="text-xs text-muted tabular-nums">
            Step {index + 1} of {steps.length - 1}
          </span>
        </div>
      )}
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.form
          key={step}
          onSubmit={submit}
          noValidate
          custom={direction}
          initial={{ opacity: 0, x: direction * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -24 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          aria-labelledby="signup-title"
        >
          {step === 'done' ? (
            <div className="py-4 text-center">
              <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }} className="mx-auto grid size-14 place-items-center rounded-full bg-success-soft text-success">
                <Check className="size-7" aria-hidden />
              </motion.span>
              <h3 id="signup-title" className="mt-4 text-lg font-semibold">
                Welcome, {data.name.split(' ')[0] || 'friend'}
              </h3>
              <p className="mt-1 text-sm text-muted">
                <span className="font-medium text-fg">{slug || 'your-workspace'}.atlas.app</span> is ready.
                {data.invites.trim() && ' Invites are on their way.'}
              </p>
              <button type="button" className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-medium text-accent-fg">
                <Sparkles className="size-4" aria-hidden /> Open my workspace
              </button>
              <button type="button" onClick={() => { setIndex(0); setData({ name: '', email: '', password: '', workspace: '', role: '', invites: '' }) }} className="mt-2 text-xs text-subtle hover:text-fg">
                Restart demo
              </button>
            </div>
          ) : (
            <>
              <h3 id="signup-title" className="text-lg font-semibold tracking-[-0.01em]">{titles[step][0]}</h3>
              <p className="mt-0.5 text-sm text-muted">{titles[step][1]}</p>
              <div className="mt-5 flex flex-col gap-4">
                {step === 'account' && (
                  <>
                    {field('name', 'Full name', 'text', 'name')}
                    {field('email', 'Work email', 'email', 'email')}
                    {field('password', 'Password', 'password', 'new-password')}
                  </>
                )}
                {step === 'workspace' && (
                  <>
                    {field('workspace', 'Workspace name', 'text', 'organization')}
                    <p className="-mt-2 text-xs text-muted">
                      URL: <span className="font-mono text-fg">{slug || 'your-team'}.atlas.app</span>
                    </p>
                  </>
                )}
                {step === 'role' && (
                  <fieldset aria-describedby={errors.role ? 'err-role' : undefined}>
                    <legend className="sr-only">Role</legend>
                    <div className="flex flex-wrap gap-2">
                      {roles.map((role) => (
                        <label key={role} className="cursor-pointer">
                          <input type="radio" name="role" value={role} checked={data.role === role} onChange={() => setData((d) => ({ ...d, role }))} className="peer sr-only" />
                          <span className="inline-flex h-9 items-center rounded-full border border-border px-3.5 text-sm transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent-text peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring hover:border-border-strong">
                            {role}
                          </span>
                        </label>
                      ))}
                    </div>
                    {errors.role && <p id="err-role" className="mt-2 text-xs text-danger">{errors.role}</p>}
                  </fieldset>
                )}
                {step === 'invite' && (
                  <label className="block">
                    <span className="text-sm font-medium">Email addresses</span>
                    <textarea rows={3} value={data.invites} onChange={(event) => setData((d) => ({ ...d, invites: event.target.value }))} placeholder="sam@company.com, lee@company.com" className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-3 focus:ring-accent/20" />
                  </label>
                )}
              </div>
              <div className="mt-6 flex items-center gap-2">
                {index > 0 && (
                  <button type="button" onClick={() => go(-1)} className="inline-flex h-10 items-center gap-1 rounded-lg px-3 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg">
                    <ArrowLeft className="size-4" aria-hidden /> Back
                  </button>
                )}
                <button type="submit" className="ml-auto h-10 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg hover:bg-accent-hover">
                  {step === 'invite' ? (data.invites.trim() ? 'Send invites' : 'Skip for now') : 'Continue'}
                </button>
              </div>
            </>
          )}
        </motion.form>
      </AnimatePresence>
    </div>
  )
}
