import { useState } from 'react'
import { Star, ThumbsUp } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ReviewSummaryProps {
  showHistogram?: boolean
}

const histogram = [
  { stars: 5, count: 164 },
  { stars: 4, count: 31 },
  { stars: 3, count: 9 },
  { stars: 2, count: 5 },
  { stars: 1, count: 3 },
]

const reviews = [
  { id: 1, name: 'Hannah W.', stars: 5, title: 'Perfect weight, lovely glaze', body: 'Holds heat well and the handle is comfortable even with a full mug.', helpful: 24, verified: true },
  { id: 2, name: 'Marco D.', stars: 3, title: 'Beautiful but small', body: 'Looks great; I expected a bit more capacity for the price.', helpful: 9, verified: true },
]

function Stars({ value, size = 'size-3.5' }: { value: number; size?: string }) {
  return (
    <span className="flex" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(size, i <= Math.round(value) ? 'fill-warning text-warning' : 'fill-surface-3 text-surface-3')} />
      ))}
    </span>
  )
}

/** Rating summary with a filterable histogram and helpful votes on individual reviews. */
export default function ReviewSummary({ showHistogram = true }: ReviewSummaryProps) {
  const [filter, setFilter] = useState<number | null>(null)
  const [helpful, setHelpful] = useState<Set<number>>(new Set())
  const total = histogram.reduce((sum, row) => sum + row.count, 0)
  const average = histogram.reduce((sum, row) => sum + row.stars * row.count, 0) / total
  const visible = reviews.filter((review) => filter === null || review.stars === filter)

  return (
    <div className="grid w-full max-w-2xl gap-6 @lg:grid-cols-[220px_1fr]">
      <div>
        <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums">{average.toFixed(1)}</p>
        <Stars value={average} size="size-4" />
        <p className="mt-1 text-xs text-muted">Based on {total} reviews</p>
        <span className="sr-only">Average rating {average.toFixed(1)} out of 5</span>
        {showHistogram && (
          <ul className="mt-4 flex flex-col gap-1">
            {histogram.map((row) => (
              <li key={row.stars}>
                <button type="button" aria-pressed={filter === row.stars} onClick={() => setFilter(filter === row.stars ? null : row.stars)} aria-label={`${row.stars} star reviews: ${row.count}. ${filter === row.stars ? 'Clear filter' : 'Filter'}`} className={cn('flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-xs transition-colors hover:bg-surface-2', filter === row.stars && 'bg-surface-2')}>
                  <span className="w-3 tabular-nums">{row.stars}</span>
                  <Star className="size-3 fill-warning text-warning" aria-hidden />
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                    <span className="block h-full rounded-full bg-warning" style={{ width: `${(row.count / total) * 100}%` }} />
                  </span>
                  <span className="w-7 text-right text-muted tabular-nums">{row.count}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {visible.map((review) => (
          <li key={review.id} className="py-3 first:pt-0">
            <div className="flex items-center gap-2">
              <Stars value={review.stars} />
              <span className="sr-only">{review.stars} out of 5</span>
              <p className="text-sm font-medium">{review.title}</p>
            </div>
            <p className="mt-1 text-sm text-muted">{review.body}</p>
            <div className="mt-2 flex items-center gap-3 text-xs text-subtle">
              <span>{review.name}{review.verified && ' · Verified buyer'}</span>
              <button type="button" aria-pressed={helpful.has(review.id)} onClick={() => setHelpful((set) => { const next = new Set(set); if (next.has(review.id)) next.delete(review.id); else next.add(review.id); return next })} className={cn('ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-1 hover:bg-surface-2', helpful.has(review.id) && 'text-accent-text')}>
                <ThumbsUp className="size-3" aria-hidden /> Helpful ({review.helpful + (helpful.has(review.id) ? 1 : 0)})
              </button>
            </div>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="py-6 text-center text-sm text-muted">
            No written reviews with {filter} stars yet.{' '}
            <button type="button" onClick={() => setFilter(null)} className="text-accent-text hover:underline">Show all</button>
          </li>
        )}
      </ul>
    </div>
  )
}
