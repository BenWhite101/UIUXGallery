import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, MessageCircle, RotateCw } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface SkeletonLoaderProps {
  /** Simulated load time in ms. */
  delay?: number
  shimmer?: boolean
  /** Hold in the loading state. */
  loading?: boolean
}

function Bone({ className, shimmer }: { className?: string; shimmer: boolean }) {
  return (
    <div className={cn('relative overflow-hidden rounded-md bg-surface-3', className)}>
      {shimmer && (
        <motion.div
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[var(--surface)] to-transparent opacity-70"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </div>
  )
}

/**
 * Skeletons that mirror the final layout exactly, so content replaces them
 * without shifting. A short cross-fade hides the swap.
 */
export default function SkeletonLoader({ delay = 1800, shimmer = true, loading: hold = false }: SkeletonLoaderProps) {
  const [loaded, setLoaded] = useState(false)
  const [run, setRun] = useState(0)

  useEffect(() => {
    setLoaded(false)
    if (hold) return
    const id = window.setTimeout(() => setLoaded(true), delay)
    return () => window.clearTimeout(id)
  }, [delay, hold, run])

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <div className="w-full rounded-xl border border-border bg-surface p-4" aria-busy={!loaded} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {!loaded ? (
            <motion.div key="skeleton" exit={{ opacity: 0 }} transition={{ duration: 0.15 }} aria-hidden>
              <div className="flex items-center gap-3">
                <Bone shimmer={shimmer} className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Bone shimmer={shimmer} className="h-3 w-1/3" />
                  <Bone shimmer={shimmer} className="h-2.5 w-1/4" />
                </div>
              </div>
              <Bone shimmer={shimmer} className="mt-4 h-3 w-full" />
              <Bone shimmer={shimmer} className="mt-2 h-3 w-5/6" />
              <Bone shimmer={shimmer} className="mt-4 h-32 w-full rounded-lg" />
              <div className="mt-3 flex gap-4">
                <Bone shimmer={shimmer} className="h-4 w-10" />
                <Bone shimmer={shimmer} className="h-4 w-10" />
              </div>
            </motion.div>
          ) : (
            <motion.article key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-orange-400 text-sm font-semibold text-black">JO</div>
                <div>
                  <p className="text-sm font-semibold">Jonas Okafor</p>
                  <p className="text-xs text-muted">2h · Product design</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted">Shipped the new onboarding today. Completion went from 61% to 78% in the first cohort. 🎉</p>
              <div className="mt-4 h-32 rounded-lg bg-[linear-gradient(135deg,#d7e3f6,#b9c9ee_40%,#f0d4c4)]" />
              <div className="mt-3 flex gap-4 text-xs text-muted">
                <span className="flex items-center gap-1">
                  <Heart className="size-3.5" aria-hidden /> 48
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="size-3.5" aria-hidden /> 12
                </span>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
        <span className="sr-only">{loaded ? 'Post loaded' : 'Loading post'}</span>
      </div>
      <button type="button" onClick={() => setRun((n) => n + 1)} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-medium text-muted hover:text-fg">
        <RotateCw className="size-3.5" aria-hidden /> Reload
      </button>
    </div>
  )
}
