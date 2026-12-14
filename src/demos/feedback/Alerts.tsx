import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

type Tone = 'info' | 'success' | 'warning' | 'danger'

export interface AlertsProps {
  appearance?: 'soft' | 'outline' | 'accent-bar'
  dismissible?: boolean
  showActions?: boolean
}

const config: Record<Tone, { icon: LucideIcon; title: string; body: string; text: string; soft: string; border: string; bar: string }> = {
  info: { icon: Info, title: 'Scheduled maintenance', body: 'Sync will pause on Sunday 02:00–02:30 GMT.', text: 'text-info', soft: 'bg-info-soft', border: 'border-info/30', bar: 'bg-info' },
  success: { icon: CircleCheck, title: 'Domain verified', body: 'benjo.design is now connected and secured.', text: 'text-success', soft: 'bg-success-soft', border: 'border-success/30', bar: 'bg-success' },
  warning: { icon: TriangleAlert, title: 'Storage almost full', body: 'You’ve used 92% of 50 GB. Older versions may be removed.', text: 'text-warning', soft: 'bg-warning-soft', border: 'border-warning/30', bar: 'bg-warning' },
  danger: { icon: CircleAlert, title: 'Payment failed', body: 'We couldn’t charge Visa •• 4242. Update it to avoid interruption.', text: 'text-danger', soft: 'bg-danger-soft', border: 'border-danger/30', bar: 'bg-danger' },
}

/** Inline alerts in four tones and three appearances. Tone is carried by icon and title, not colour alone. */
export default function Alerts({ appearance = 'soft', dismissible = true, showActions = true }: AlertsProps) {
  const [visible, setVisible] = useState<Tone[]>(['info', 'success', 'warning', 'danger'])
  return (
    <div className="flex w-full max-w-lg flex-col gap-2.5">
      <AnimatePresence initial={false}>
        {visible.map((tone) => {
          const item = config[tone]
          return (
            <motion.div key={tone} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0, marginTop: -10 }} role={tone === 'danger' ? 'alert' : 'status'}
              className={cn('relative flex gap-3 overflow-hidden rounded-lg p-3.5', appearance === 'soft' && item.soft, appearance === 'outline' && cn('border bg-surface', item.border), appearance === 'accent-bar' && 'border border-border bg-surface pl-4')}
            >
              {appearance === 'accent-bar' && <span aria-hidden className={cn('absolute inset-y-0 left-0 w-1', item.bar)} />}
              <item.icon className={cn('mt-0.5 size-4 shrink-0', item.text)} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-fg">{item.title}</p>
                <p className="mt-0.5 text-sm text-muted">{item.body}</p>
                {showActions && tone !== 'success' && (
                  <button type="button" className={cn('mt-2 text-sm font-medium underline-offset-2 hover:underline', item.text)}>
                    {tone === 'danger' ? 'Update payment method' : tone === 'warning' ? 'Manage storage' : 'Learn more'}
                  </button>
                )}
              </div>
              {dismissible && (
                <button type="button" aria-label={`Dismiss: ${item.title}`} onClick={() => setVisible((list) => list.filter((t) => t !== tone))} className="-mt-1 -mr-1 grid size-7 shrink-0 place-items-center rounded-md text-subtle hover:bg-black/5 hover:text-fg">
                  <X className="size-3.5" aria-hidden />
                </button>
              )}
            </motion.div>
          )
        })}
      </AnimatePresence>
      {visible.length < 4 && (
        <button type="button" onClick={() => setVisible(['info', 'success', 'warning', 'danger'])} className="self-center text-xs text-subtle hover:text-fg">
          Restore alerts
        </button>
      )}
    </div>
  )
}
