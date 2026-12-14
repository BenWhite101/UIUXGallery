import { useState } from 'react'
import { Link } from 'react-router'
import { Maximize2 } from 'lucide-react'
import type { AnyComponentEntry } from '@/types/registry'
import { categoryById, complexityLabels } from '@/registry/categories'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useInViewOnce } from '@/hooks/useInView'
import { cn } from '@/lib/cn'
import { Badge } from '@/components/ui/Badge'
import { IconButton } from '@/components/ui/IconButton'
import { FitPreview } from '@/components/preview/FitPreview'
import { FavouriteButton } from './FavouriteButton'
import { ExpandPreviewDialog } from './ExpandPreviewDialog'

interface ComponentCardProps {
  entry: AnyComponentEntry
  view?: 'grid' | 'list'
  /** Highlight "new" for entries added recently. */
  showNew?: boolean
}

const NEW_WINDOW_DAYS = 21

function isNew(entry: AnyComponentEntry) {
  return Date.now() - new Date(entry.addedAt).getTime() < NEW_WINDOW_DAYS * 86_400_000
}

function CardPreview({ entry, height }: { entry: AnyComponentEntry; height: number }) {
  const { preferences } = usePreferences()
  const { ref, inView } = useInViewOnce<HTMLDivElement>()
  const live = preferences.livePreviews
  return (
    <div
      ref={ref}
      className={cn(
        'relative overflow-hidden',
        entry.preview?.canvas === 'plain' ? 'bg-surface' : 'canvas-dots',
      )}
      style={{ height }}
      // Static thumbnails when live previews are switched off in Settings.
      inert={!live}
    >
      {inView && <FitPreview entry={entry} props={entry.cardProps} maxScale={entry.preview?.cardScale ?? 1} />}
    </div>
  )
}

export function ComponentCard({ entry, view = 'grid', showNew = true }: ComponentCardProps) {
  const [expanded, setExpanded] = useState(false)
  const category = categoryById[entry.category]
  const href = `/components/${entry.id}`
  const fresh = showNew && isNew(entry)

  if (view === 'list') {
    return (
      <article className="group grid grid-cols-1 overflow-hidden rounded-xl border border-border bg-surface transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-md sm:grid-cols-[280px_1fr]">
        <div className="border-b border-border sm:border-r sm:border-b-0">
          <CardPreview entry={entry} height={190} />
        </div>
        <div className="flex min-w-0 flex-col gap-2 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-subtle">
                <category.icon className="size-3.5" aria-hidden />
                {category.name}
                <span aria-hidden>·</span>
                {complexityLabels[entry.complexity]}
                {fresh && <Badge tone="accent">New</Badge>}
              </div>
              <h3 className="mt-1 text-base font-semibold tracking-[-0.01em]">
                <Link to={href} className="rounded-sm hover:underline hover:decoration-border-strong hover:underline-offset-4">
                  {entry.name}
                </Link>
              </h3>
            </div>
            <div className="ml-auto flex shrink-0 items-center">
              <IconButton label="Expand preview" size="sm" onClick={() => setExpanded(true)}>
                <Maximize2 />
              </IconButton>
              <FavouriteButton id={entry.id} name={entry.name} />
            </div>
          </div>
          <p className="line-clamp-2 text-sm text-muted">{entry.description}</p>
          <ul className="mt-auto flex flex-wrap gap-1 pt-1" aria-label="Tags">
            {entry.tags.slice(0, 5).map((tag) => (
              <li key={tag}>
                <Badge tone="outline">{tag}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <ExpandPreviewDialog entry={entry} open={expanded} onOpenChange={setExpanded} />
      </article>
    )
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-md">
      <div className="relative border-b border-border">
        <CardPreview entry={entry} height={220} />
        <div className="absolute top-2 right-2 flex gap-1 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <IconButton
            label="Expand preview"
            size="sm"
            onClick={() => setExpanded(true)}
            className="border border-border bg-surface shadow-xs"
          >
            <Maximize2 />
          </IconButton>
        </div>
        {fresh && (
          <Badge tone="accent" className="absolute top-2.5 left-2.5">
            New
          </Badge>
        )}
      </div>
      <div className="flex items-start gap-2 p-3.5 pr-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">
            <Link to={href} className="rounded-sm hover:underline hover:decoration-border-strong hover:underline-offset-4">
              {entry.name}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-subtle">
            {category.name}
            <span aria-hidden>·</span>
            <span className="truncate">{entry.tags.slice(0, 2).join(', ')}</span>
          </p>
        </div>
        <FavouriteButton id={entry.id} name={entry.name} />
      </div>
      <ExpandPreviewDialog entry={entry} open={expanded} onOpenChange={setExpanded} />
    </article>
  )
}
