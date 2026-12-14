import { useState } from 'react'
import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface StepperProps {
  orientation?: 'horizontal' | 'vertical'
  showDescriptions?: boolean
}

const steps = [
  { title: 'Account', description: 'Email and password' },
  { title: 'Workspace', description: 'Name and URL' },
  { title: 'Invite team', description: 'Optional' },
  { title: 'Done', description: 'Start building' },
]

/** A step indicator that shows completed, current and upcoming steps without relying on colour alone. */
export default function Stepper({ orientation = 'horizontal', showDescriptions = true }: StepperProps) {
  const [current, setCurrent] = useState(1)
  const vertical = orientation === 'vertical'

  return (
    <div className={cn('flex w-full flex-col gap-6', vertical ? 'max-w-xs' : 'max-w-2xl')}>
      <ol className={cn('flex', vertical ? 'flex-col' : 'items-start')} aria-label="Setup progress">
        {steps.map((step, index) => {
          const state = index < current ? 'complete' : index === current ? 'current' : 'upcoming'
          const last = index === steps.length - 1
          return (
            <li key={step.title} className={cn('relative flex', vertical ? 'gap-3 pb-6 last:pb-0' : 'flex-1 flex-col items-center text-center')} aria-current={state === 'current' ? 'step' : undefined}>
              {!last && (
                <span aria-hidden className={cn('absolute bg-border', vertical ? 'top-8 bottom-0 left-[15px] w-0.5' : 'top-[15px] right-[-50%] left-[50%] h-0.5')}>
                  <motion.span className={cn('absolute bg-accent', vertical ? 'inset-x-0 top-0' : 'inset-y-0 left-0')} initial={false} animate={vertical ? { height: index < current ? '100%' : '0%' } : { width: index < current ? '100%' : '0%' }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} />
                </span>
              )}
              <span
                className={cn(
                  'relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold transition-colors duration-300',
                  state === 'complete' && 'border-accent bg-accent text-accent-fg',
                  state === 'current' && 'border-accent bg-surface text-accent-text',
                  state === 'upcoming' && 'border-border bg-surface text-subtle',
                )}
              >
                {state === 'complete' ? <Check className="size-4" aria-hidden /> : index + 1}
              </span>
              <span className={cn(vertical ? 'pt-1' : 'mt-2 px-1')}>
                <span className={cn('block text-sm font-medium', state === 'upcoming' ? 'text-muted' : 'text-fg')}>{step.title}</span>
                {showDescriptions && <span className="block text-xs text-subtle">{step.description}</span>}
                <span className="sr-only">{state === 'complete' ? '(completed)' : state === 'current' ? '(current step)' : ''}</span>
              </span>
            </li>
          )
        })}
      </ol>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={() => setCurrent((c) => Math.max(c - 1, 0))} disabled={current === 0} className="h-8 rounded-md border border-border bg-surface px-3 text-sm font-medium disabled:opacity-40">
          Back
        </button>
        <button type="button" onClick={() => setCurrent((c) => Math.min(c + 1, steps.length - 1))} disabled={current === steps.length - 1} className="h-8 rounded-md bg-accent px-3 text-sm font-medium text-accent-fg disabled:opacity-40">
          Continue
        </button>
      </div>
    </div>
  )
}
