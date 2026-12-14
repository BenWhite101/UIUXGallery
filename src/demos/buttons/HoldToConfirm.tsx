import { useEffect, useRef, useState } from 'react'
import { motion, useAnimationControls } from 'motion/react'
import { Check, Trash2 } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface HoldToConfirmProps {
  label?: string
  /** How long to hold, in ms. */
  holdDuration?: number
  tone?: 'danger' | 'accent'
}

/**
 * Destructive confirmation without a modal: press and hold (pointer or Space/Enter).
 * Releasing early cancels and the fill rewinds, which makes accidental deletion
 * very unlikely while keeping intentional deletion fast.
 */
export default function HoldToConfirm({ label = 'Hold to delete', holdDuration = 1200, tone = 'danger' }: HoldToConfirmProps) {
  const controls = useAnimationControls()
  const [done, setDone] = useState(false)
  const [holding, setHolding] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const start = () => {
    if (done || holding) return
    setHolding(true)
    void controls.start({ scaleX: 1, transition: { duration: holdDuration / 1000, ease: 'linear' } })
    timer.current = window.setTimeout(() => {
      setDone(true)
      setHolding(false)
      window.setTimeout(() => {
        setDone(false)
        void controls.start({ scaleX: 0, transition: { duration: 0 } })
      }, 2200)
    }, holdDuration)
  }

  const cancel = () => {
    if (done) return
    window.clearTimeout(timer.current)
    setHolding(false)
    void controls.start({ scaleX: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } })
  }

  const solid = tone === 'danger' ? 'bg-danger' : 'bg-accent'
  const text = tone === 'danger' ? 'text-danger' : 'text-accent-text'

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onKeyDown={(event) => {
          if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
            event.preventDefault()
            start()
          }
        }}
        onKeyUp={(event) => (event.key === ' ' || event.key === 'Enter') && cancel()}
        aria-describedby="hold-hint"
        className={cn(
          'relative h-11 w-48 touch-none overflow-hidden rounded-lg border border-border bg-surface text-sm font-medium shadow-xs select-none',
          'transition-transform duration-150 active:scale-[0.98]',
          done ? (tone === 'danger' ? 'text-danger-fg' : 'text-accent-fg') : text,
        )}
      >
        <motion.span aria-hidden initial={{ scaleX: 0 }} animate={controls} className={cn('absolute inset-0 origin-left', solid, !done && 'opacity-15')} />
        {done && <span aria-hidden className={cn('absolute inset-0', solid)} />}
        <span className="relative inline-flex items-center gap-2">
          {done ? <Check className="size-4" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
          {done ? 'Deleted' : holding ? 'Keep holding…' : label}
        </span>
      </button>
      <p id="hold-hint" className="text-xs text-muted" aria-live="polite">
        {done ? 'Project deleted. You can restore it from Trash for 30 days.' : 'Press and hold, or hold Space'}
      </p>
    </div>
  )
}
