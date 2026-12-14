import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface PaginationProps {
  totalPages?: number
  siblings?: number
  showJump?: boolean
  shape?: 'rounded' | 'circle'
}

/** Build a page list like [1, '…', 4, 5, 6, '…', 20]. */
function range(current: number, total: number, siblings: number): (number | 'gap')[] {
  const pages = new Set([1, total])
  for (let page = current - siblings; page <= current + siblings; page++) if (page > 1 && page < total) pages.add(page)
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  sorted.forEach((page, index) => {
    const previous = sorted[index - 1]
    if (previous !== undefined && page - previous > 1) out.push(page - previous === 2 ? previous + 1 : 'gap')
    out.push(page)
  })
  return out
}

/** Pagination with sibling windows, a results summary and an optional page jump. */
export default function Pagination({ totalPages = 20, siblings = 1, showJump = true, shape = 'rounded' }: PaginationProps) {
  const [page, setPage] = useState(5)
  const [jump, setJump] = useState('')
  const perPage = 24
  const go = (next: number) => setPage(Math.min(Math.max(next, 1), totalPages))
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-md'

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button type="button" onClick={() => go(page - 1)} disabled={page === 1} aria-label="Previous page" className={cn('grid size-9 place-items-center text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40', radius)}>
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <ul className="flex items-center gap-1">
          {range(page, totalPages, siblings).map((item, index) =>
            item === 'gap' ? (
              <li key={`gap-${index}`} aria-hidden className="w-6 text-center text-sm text-subtle">
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => go(item)}
                  aria-current={item === page ? 'page' : undefined}
                  aria-label={`Page ${item}`}
                  className={cn(
                    'grid size-9 place-items-center text-sm tabular-nums transition-colors',
                    radius,
                    item === page ? 'bg-fg font-medium text-inverse' : 'text-muted hover:bg-surface-2 hover:text-fg',
                  )}
                >
                  {item}
                </button>
              </li>
            ),
          )}
        </ul>
        <button type="button" onClick={() => go(page + 1)} disabled={page === totalPages} aria-label="Next page" className={cn('grid size-9 place-items-center text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40', radius)}>
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </nav>
      <div className="flex items-center gap-4 text-xs text-muted">
        <span aria-live="polite">
          Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, totalPages * perPage)} of {totalPages * perPage}
        </span>
        {showJump && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (jump) go(Number(jump))
              setJump('')
            }}
            className="flex items-center gap-1.5"
          >
            <label htmlFor="page-jump">Go to</label>
            <input
              id="page-jump"
              inputMode="numeric"
              value={jump}
              onChange={(event) => setJump(event.target.value.replace(/\D/g, ''))}
              placeholder={String(page)}
              className="h-7 w-12 rounded-md border border-border bg-surface px-2 text-center text-xs text-fg"
            />
          </form>
        )}
      </div>
    </div>
  )
}
