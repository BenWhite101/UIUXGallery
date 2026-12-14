import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CloudOff, RefreshCw, Wifi } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface OfflineBannerProps {
  /** Start in the offline state. */
  offline?: boolean
  queued?: number
}

/**
 * Connection status that reassures rather than alarms: what still works,
 * what is queued, and an automatic sync when the connection returns.
 * Also listens to the browser’s real online/offline events.
 */
export default function OfflineBanner({ offline: initial = true, queued = 3 }: OfflineBannerProps) {
  const [offline, setOffline] = useState(initial)
  const [syncing, setSyncing] = useState(false)
  const [restored, setRestored] = useState(false)

  useEffect(() => setOffline(initial), [initial])
  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  const reconnect = () => {
    setSyncing(true)
    window.setTimeout(() => {
      setSyncing(false)
      setOffline(false)
      setRestored(true)
      window.setTimeout(() => setRestored(false), 2400)
    }, 1200)
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <AnimatePresence initial={false}>
        {(offline || restored) && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className={cn('flex items-center gap-3 rounded-xl border p-3', restored ? 'border-success/30 bg-success-soft' : 'border-warning/30 bg-warning-soft')}>
              {restored ? <Wifi className="size-4 shrink-0 text-success" aria-hidden /> : <CloudOff className="size-4 shrink-0 text-warning" aria-hidden />}
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium text-fg">{restored ? 'Back online' : 'You’re offline'}</p>
                <p className="text-xs text-muted">{restored ? `${queued} changes synced.` : `Keep working. ${queued} changes will sync when you reconnect.`}</p>
              </div>
              {!restored && (
                <button type="button" onClick={reconnect} disabled={syncing} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 text-xs font-medium disabled:opacity-60">
                  <RefreshCw className={cn('size-3.5', syncing && 'animate-spin')} aria-hidden />
                  {syncing ? 'Retrying…' : 'Retry'}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="text-sm font-medium">Q4 planning notes</p>
        <p className="mt-1 text-xs text-muted">Edited just now {offline && '· saved on this device'}</p>
        <div className="mt-3 space-y-1.5" aria-hidden>
          <div className="h-2 w-full rounded-full bg-surface-3" />
          <div className="h-2 w-4/5 rounded-full bg-surface-3" />
        </div>
      </div>
      {!offline && !restored && (
        <button type="button" onClick={() => setOffline(true)} className="self-center text-xs text-subtle underline-offset-2 hover:text-fg hover:underline">
          Simulate going offline
        </button>
      )}
    </div>
  )
}
