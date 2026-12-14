import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Loader2, RotateCcw, X } from 'lucide-react'
import { cn } from '@/lib/cn'

type Phase = 'idle' | 'loading' | 'success' | 'error'

export interface LoadingButtonProps {
  label?: string
  /** Simulated request duration in ms. */
  delay?: number
  /** What the simulated request returns. */
  outcome?: 'success' | 'error' | 'random'
  /** Force a phase for documentation. */
  phase?: Phase | 'auto'
}

const content: Record<Phase, { text: string; icon: ReactNode }> = {
  idle: { text: '', icon: null },
  loading: { text: 'Saving…', icon: <Loader2 className="size-4 animate-spin" aria-hidden /> },
  success: { text: 'Saved', icon: <Check className="size-4" aria-hidden /> },
  error: { text: 'Try again', icon: <RotateCcw className="size-4" aria-hidden /> },
}

/**
 * A button that narrates the request it triggers: idle → loading → success / error.
 * Width animates between labels so the layout never jumps, and the live region
 * announces each change to screen readers.
 */
export default function LoadingButton({ label = 'Save changes', delay = 1400, outcome = 'success', phase: forced = 'auto' }: LoadingButtonProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const timer = useRef<number | undefined>(undefined)
  const current = forced === 'auto' ? phase : forced

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const run = () => {
    if (current === 'loading') return
    setPhase('loading')
    timer.current = window.setTimeout(() => {
      const ok = outcome === 'random' ? Math.random() > 0.4 : outcome === 'success'
      setPhase(ok ? 'success' : 'error')
      timer.current = window.setTimeout(() => setPhase(ok ? 'idle' : 'error'), ok ? 1600 : 99999)
    }, delay)
  }

  const text = current === 'idle' ? label : content[current].text

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        layout
        type="button"
        onClick={run}
        aria-disabled={current === 'loading'}
        transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
        className={cn(
          'inline-flex h-10 items-center justify-center gap-2 overflow-hidden rounded-lg px-4 text-sm font-medium shadow-sm transition-colors duration-200',
          current === 'success' && 'bg-success text-success-fg',
          current === 'error' && 'bg-danger text-danger-fg',
          (current === 'idle' || current === 'loading') && 'bg-accent text-accent-fg hover:bg-accent-hover',
          current === 'loading' && 'cursor-progress',
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={current}
            initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(2px)' }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-2 whitespace-nowrap"
          >
            {content[current].icon}
            {text}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      <p role="status" aria-live="polite" className="h-4 text-xs text-muted">
        {current === 'error' ? (
          <span className="inline-flex items-center gap-1 text-danger">
            <X className="size-3" aria-hidden /> Couldn’t reach the server. Your edits are kept.
          </span>
        ) : current === 'success' ? (
          'All changes saved'
        ) : (
          ''
        )}
      </p>
    </div>
  )
}
