import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

type Tone = 'success' | 'error' | 'info'

export interface ToastStackProps {
  position?: 'bottom' | 'top'
  /** Auto-dismiss after this many seconds (0 = never). */
  duration?: number
  /** Expanded = all toasts visible; stacked = collapsed until hover/focus. */
  layout?: 'stacked' | 'expanded'
}

interface Toast {
  id: number
  tone: Tone
  title: string
  body: string
}

const samples: Record<Tone, Omit<Toast, 'id' | 'tone'>> = {
  success: { title: 'Invoice sent', body: 'INV-2041 was emailed to finance@northwind.co' },
  error: { title: 'Payment failed', body: 'The card was declined. Try another method.' },
  info: { title: 'New comment', body: 'Priya replied on “Q4 roadmap”' },
}

const icons = { success: CircleCheck, error: CircleAlert, info: Info }
const iconTone = { success: 'text-success', error: 'text-danger', info: 'text-info' }

/**
 * A stacked toast region: newest on top, older toasts tucked behind and
 * fanning out on hover or focus. Timers pause while the stack is expanded.
 */
export default function ToastStack({ position = 'bottom', duration = 5, layout = 'stacked' }: ToastStackProps) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [hovered, setHovered] = useState(false)
  const next = useRef(0)
  const expanded = layout === 'expanded' || hovered

  const push = (tone: Tone) => setToasts((list) => [...list.slice(-3), { id: ++next.current, tone, ...samples[tone] }])
  const dismiss = (id: number) => setToasts((list) => list.filter((toast) => toast.id !== id))

  useEffect(() => {
    if (!duration || expanded || toasts.length === 0) return
    const oldest = toasts[0]!
    const timer = window.setTimeout(() => dismiss(oldest.id), duration * 1000)
    return () => window.clearTimeout(timer)
  }, [toasts, expanded, duration])

  const ordered = [...toasts].reverse()
  const sign = position === 'bottom' ? -1 : 1

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-2">
        {(['success', 'error', 'info'] as const).map((tone) => (
          <button key={tone} type="button" onClick={() => push(tone)} className="h-8 rounded-md border border-border bg-surface px-3 text-xs font-medium capitalize shadow-xs hover:bg-surface-2">
            {tone} toast
          </button>
        ))}
      </div>
      <section
        aria-label="Notifications"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className={cn('relative h-48 w-full', position === 'top' && 'order-first')}
      >
        <ol>
          <AnimatePresence initial={false}>
            {ordered.map((toast, index) => {
              const Icon = icons[toast.tone]
              const offset = expanded ? index * 76 : index * 10
              return (
                <motion.li
                  key={toast.id}
                  role={toast.tone === 'error' ? 'alert' : 'status'}
                  initial={{ opacity: 0, y: sign * -24, scale: 0.95 }}
                  animate={{ opacity: index > 2 ? 0 : 1, y: sign * offset, scale: expanded ? 1 : 1 - index * 0.05 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  style={{ zIndex: 10 - index, [position === 'bottom' ? 'bottom' : 'top']: 0 }}
                  className="absolute inset-x-0 flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-lg"
                >
                  <Icon className={cn('mt-0.5 size-4 shrink-0', iconTone[toast.tone])} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{toast.title}</p>
                    <p className="truncate text-xs text-muted">{toast.body}</p>
                  </div>
                  <button type="button" onClick={() => dismiss(toast.id)} aria-label={`Dismiss ${toast.title}`} className="grid size-6 shrink-0 place-items-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg">
                    <X className="size-3.5" aria-hidden />
                  </button>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ol>
        {toasts.length === 0 && <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-xs text-subtle">Trigger a toast to see the stack</p>}
      </section>
    </div>
  )
}
