import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Table2, ChartColumn } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface BarChartProps {
  range?: '7d' | '30d' | '12m'
  showGrid?: boolean
  showAverage?: boolean
}

// Deterministic demo data so the chart looks the same on every load.
function series(range: NonNullable<BarChartProps['range']>) {
  const count = range === '7d' ? 7 : range === '30d' ? 30 : 12
  const now = new Date(2026, 11, 14)
  return Array.from({ length: count }, (_, i) => {
    const seed = Math.sin((i + 1) * 12.9898 + count) * 43758.5453
    const noise = seed - Math.floor(seed)
    const trend = 1 + i / count / 2
    const base = range === '12m' ? 52000 : range === '30d' ? 1800 : 1900
    const date =
      range === '12m'
        ? new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1)
        : new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - 1 - i))
    return {
      label: range === '12m' ? date.toLocaleDateString('en-GB', { month: 'short' }) : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      value: Math.round(base * trend * (0.7 + noise * 0.6)),
    }
  })
}

const money = (n: number) => `£${n >= 10000 ? `${(n / 1000).toFixed(1)}k` : n.toLocaleString('en-GB')}`

/**
 * A single-series revenue bar chart: thin rounded bars anchored to the baseline,
 * recessive grid, a hover/focus tooltip per bar, an average reference line and a
 * table view for screen readers and anyone who prefers numbers.
 */
export default function BarChart({ range: initial = '30d', showGrid = true, showAverage = true }: BarChartProps) {
  const [range, setRange] = useState(initial)
  const [active, setActive] = useState<number | null>(null)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const data = useMemo(() => series(range), [range])

  const max = Math.max(...data.map((d) => d.value))
  const niceMax = Math.ceil(max / 10 ** Math.floor(Math.log10(max))) * 10 ** Math.floor(Math.log10(max))
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const average = total / data.length
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * niceMax)
  const point = active !== null ? data[active] : null

  return (
    <figure className="w-full max-w-2xl rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <figcaption>
          <p className="text-xs text-muted">Revenue</p>
          <p className="text-2xl font-semibold tracking-[-0.02em] tabular-nums">{money(point ? point.value : total)}</p>
          <p className="text-xs text-subtle" aria-live="polite">
            {point ? point.label : range === '12m' ? 'Last 12 months' : `Last ${range === '7d' ? '7' : '30'} days`}
          </p>
        </figcaption>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Time range" className="flex rounded-md bg-surface-2 p-0.5">
            {(['7d', '30d', '12m'] as const).map((option) => (
              <button key={option} type="button" aria-pressed={range === option} onClick={() => setRange(option)} className={cn('h-7 rounded-[5px] px-2.5 text-xs font-medium', range === option ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg')}>
                {option.toUpperCase()}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setView((v) => (v === 'chart' ? 'table' : 'chart'))} aria-label={view === 'chart' ? 'Show as table' : 'Show as chart'} className="grid size-8 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg">
            {view === 'chart' ? <Table2 className="size-4" aria-hidden /> : <ChartColumn className="size-4" aria-hidden />}
          </button>
        </div>
      </div>

      {view === 'chart' ? (
        <div className="relative mt-5 grid grid-cols-[auto_1fr] gap-2" onPointerLeave={() => setActive(null)}>
          <div className="relative h-48 w-10 text-right text-2xs text-subtle tabular-nums" aria-hidden>
            {ticks.map((tick) => (
              <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ bottom: `calc(${(tick / niceMax) * 100}% - 0.5em)`, transform: 'translateY(50%)' }}>
                {money(tick)}
              </span>
            ))}
          </div>
          <div className="relative h-48">
            {showGrid && ticks.map((tick) => <div key={tick} aria-hidden className="absolute inset-x-0 border-t border-border/70" style={{ bottom: `${(tick / niceMax) * 100}%` }} />)}
            {showAverage && (
              <div aria-hidden className="absolute inset-x-0 border-t border-dashed border-fg/40" style={{ bottom: `${(average / niceMax) * 100}%` }}>
                <span className="absolute -top-4 right-0 bg-surface px-1 text-2xs text-muted">avg {money(Math.round(average))}</span>
              </div>
            )}
            <ul className="absolute inset-0 flex items-end" style={{ gap: data.length > 14 ? 2 : 6 }} aria-label="Revenue by period">
              {data.map((d, i) => (
                <li key={`${range}-${d.label}`} className="relative flex h-full flex-1 items-end">
                  <button
                    type="button"
                    aria-label={`${d.label}: ${money(d.value)}`}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className="flex h-full w-full items-end justify-center rounded-sm outline-offset-1"
                  >
                    <motion.span
                      initial={{ height: 0 }}
                      animate={{ height: `${(d.value / niceMax) * 100}%` }}
                      transition={{ duration: 0.5, delay: i * 0.012, ease: [0.22, 1, 0.36, 1] }}
                      className={cn('block w-full max-w-7 rounded-t-[4px] transition-opacity', active === null || active === i ? 'bg-accent' : 'bg-accent opacity-35')}
                    />
                  </button>
                </li>
              ))}
            </ul>
            {point && active !== null && (
              <div className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs whitespace-nowrap shadow-md" style={{ left: `${((active + 0.5) / data.length) * 100}%` }}>
                <p className="text-muted">{point.label}</p>
                <p className="font-semibold text-fg tabular-nums">{money(point.value)}</p>
              </div>
            )}
          </div>
          <div />
          <div className="flex justify-between text-2xs text-subtle" aria-hidden>
            <span>{data[0]?.label}</span>
            <span>{data[Math.floor(data.length / 2)]?.label}</span>
            <span>{data[data.length - 1]?.label}</span>
          </div>
        </div>
      ) : (
        <div className="mt-4 max-h-56 overflow-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <caption className="sr-only">Revenue by period</caption>
            <thead className="sticky top-0 bg-surface-2 text-left text-xs text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">Period</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((d) => (
                <tr key={d.label}>
                  <td className="px-3 py-1.5">{d.label}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{money(d.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  )
}
