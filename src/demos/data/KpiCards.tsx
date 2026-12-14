import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface KpiCardsProps {
  showSparkline?: boolean
  layout?: 'grid' | 'row'
}

const metrics = [
  { label: 'Monthly recurring revenue', value: '£48,210', delta: 12.4, good: 'up', points: [31, 33, 32, 36, 38, 37, 41, 44, 43, 46, 48] },
  { label: 'Active customers', value: '1,284', delta: 4.1, good: 'up', points: [1180, 1190, 1201, 1198, 1215, 1230, 1228, 1244, 1260, 1271, 1284] },
  { label: 'Churn rate', value: '2.3%', delta: -0.6, good: 'down', points: [3.1, 3.0, 2.9, 3.0, 2.8, 2.7, 2.6, 2.6, 2.5, 2.4, 2.3] },
  { label: 'Avg. response time', value: '3h 12m', delta: 18, good: 'down', points: [2.4, 2.5, 2.6, 2.4, 2.7, 2.9, 3.0, 2.8, 3.1, 3.0, 3.2] },
] as const

function Sparkline({ points, label }: { points: readonly number[]; label: string }) {
  const [hover, setHover] = useState<number | null>(null)
  const min = Math.min(...points)
  const max = Math.max(...points)
  const x = (i: number) => (i / (points.length - 1)) * 100
  const y = (v: number) => 28 - ((v - min) / (max - min || 1)) * 24
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className="mt-3 h-10 w-full overflow-visible"
      role="img"
      aria-label={`${label} trend over 11 weeks, from ${points[0]} to ${points[points.length - 1]}`}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setHover(Math.round(((event.clientX - rect.left) / rect.width) * (points.length - 1)))
      }}
      onPointerLeave={() => setHover(null)}
    >
      <path d={`${d} L100,32 L0,32 Z`} className="fill-accent/10" />
      <path d={d} fill="none" className="stroke-accent" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      {hover !== null && points[hover] !== undefined && (
        <>
          <line x1={x(hover)} x2={x(hover)} y1="0" y2="32" className="stroke-border-strong" vectorEffect="non-scaling-stroke" />
          <circle cx={x(hover)} cy={y(points[hover])} r="4" className="fill-accent stroke-surface" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </>
      )}
    </svg>
  )
}

/**
 * KPI tiles where the delta is judged against the metric’s direction:
 * churn going down is good, so it shows as positive (green, with an icon and label).
 */
export default function KpiCards({ showSparkline = true, layout = 'grid' }: KpiCardsProps) {
  return (
    <div className={cn('grid w-full max-w-3xl gap-3', layout === 'grid' ? 'grid-cols-1 @sm:grid-cols-2' : 'grid-cols-1 @md:grid-cols-4')}>
      {metrics.map((metric) => {
        const up = metric.delta > 0
        const positive = (metric.good === 'up') === up
        const Icon = up ? ArrowUpRight : ArrowDownRight
        return (
          <article key={metric.label} className="rounded-xl border border-border bg-surface p-4">
            <h3 className="truncate text-xs text-muted">{metric.label}</h3>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <p className="text-2xl font-semibold tracking-[-0.02em] tabular-nums">{metric.value}</p>
              <span className={cn('inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums', positive ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger')}>
                <Icon className="size-3.5" aria-hidden />
                {Math.abs(metric.delta)}%<span className="sr-only">{positive ? ' improvement' : ' decline'} vs last month</span>
              </span>
            </div>
            {showSparkline && <Sparkline points={metric.points} label={metric.label} />}
            <p className="mt-1 text-2xs text-subtle">vs last month</p>
          </article>
        )
      })}
    </div>
  )
}
