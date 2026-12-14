import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ProgressIndicatorsProps {
  value?: number
  animate?: boolean
  thickness?: number
}

/** Linear, circular and segmented progress, all driven by one value with proper progressbar semantics. */
export default function ProgressIndicators({ value: initial = 64, animate = true, thickness = 6 }: ProgressIndicatorsProps) {
  const [value, setValue] = useState(initial)
  useEffect(() => setValue(initial), [initial])
  useEffect(() => {
    if (!animate) return
    const id = window.setInterval(() => setValue((v) => (v >= 100 ? 0 : Math.min(100, v + 7))), 900)
    return () => window.clearInterval(id)
  }, [animate])

  const r = 26
  const c = 2 * Math.PI * r
  const done = value >= 100
  const segments = 5

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div>
        <div className="mb-1.5 flex justify-between text-xs">
          <span id="pi-linear" className="font-medium">Uploading assets</span>
          <span className="text-muted tabular-nums">{value}%</span>
        </div>
        <div role="progressbar" aria-labelledby="pi-linear" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="overflow-hidden rounded-full bg-surface-3" style={{ height: thickness }}>
          <motion.div className={cn('h-full rounded-full', done ? 'bg-success' : 'bg-accent')} animate={{ width: `${value}%` }} transition={{ type: 'spring', bounce: 0, duration: 0.6 }} />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div role="progressbar" aria-label="Storage used" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="relative size-16 shrink-0">
          <svg viewBox="0 0 64 64" className="size-full -rotate-90">
            <circle cx="32" cy="32" r={r} fill="none" className="stroke-surface-3" strokeWidth={thickness} />
            <motion.circle cx="32" cy="32" r={r} fill="none" className={done ? 'stroke-success' : 'stroke-accent'} strokeWidth={thickness} strokeLinecap="round" strokeDasharray={c} animate={{ strokeDashoffset: c - (value / 100) * c }} transition={{ type: 'spring', bounce: 0, duration: 0.6 }} />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-xs font-semibold tabular-nums">{done ? <Check className="size-4 text-success" aria-hidden /> : `${value}%`}</span>
        </div>
        <div className="flex-1">
          <p id="pi-steps" className="mb-1.5 text-xs font-medium">
            Profile completeness
          </p>
          <div role="progressbar" aria-labelledby="pi-steps" aria-valuenow={Math.round((value / 100) * segments)} aria-valuemin={0} aria-valuemax={segments} aria-valuetext={`${Math.round((value / 100) * segments)} of ${segments} sections`} className="flex gap-1">
            {Array.from({ length: segments }, (_, i) => (
              <div key={i} className="flex-1 overflow-hidden rounded-full bg-surface-3" style={{ height: thickness }}>
                <motion.div className="h-full bg-accent" animate={{ width: (value / 100) * segments > i ? '100%' : '0%' }} transition={{ duration: 0.3 }} />
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted">{Math.round((value / 100) * segments)} of {segments} sections complete</p>
        </div>
      </div>
    </div>
  )
}
