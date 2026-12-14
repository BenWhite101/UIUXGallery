import { useRef } from 'react'
import { LayoutGrid, List, Search, X } from 'lucide-react'
import type { Complexity, InteractionType } from '@/types/registry'
import type { GalleryView, SortKey } from '@/config/preferences'
import { complexityLabels, interactionLabels } from '@/registry/categories'
import { sortOptions, type GalleryFilters } from '@/lib/filters'
import { Select } from '@/components/ui/Select'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

interface GalleryToolbarProps {
  filters: GalleryFilters
  onChange: (patch: Partial<GalleryFilters>) => void
  view: GalleryView
  onViewChange: (view: GalleryView) => void
  showSearch?: boolean
}

export function GalleryToolbar({ filters, onChange, view, onViewChange, showSearch = true }: GalleryToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      {showSearch && (
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={filters.query}
            onChange={(event) => onChange({ query: event.target.value })}
            placeholder="Filter by name, tag or idea…"
            aria-label="Filter components"
            className="h-9 w-full rounded-md border border-border bg-surface pr-8 pl-9 text-sm shadow-xs transition-colors placeholder:text-subtle hover:border-border-strong [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.query && (
            <button
              type="button"
              aria-label="Clear filter text"
              onClick={() => {
                onChange({ query: '' })
                inputRef.current?.focus()
              }}
              className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-sm text-subtle hover:bg-surface-2 hover:text-fg"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
        <label className="sr-only" htmlFor="filter-complexity">
          Complexity
        </label>
        <Select
          id="filter-complexity"
          value={filters.complexity ?? ''}
          onChange={(event) => onChange({ complexity: (event.target.value || null) as Complexity | null })}
          options={[{ value: '', label: 'Any complexity' }, ...Object.entries(complexityLabels).map(([value, label]) => ({ value, label }))]}
        />
        <label className="sr-only" htmlFor="filter-interaction">
          Interaction type
        </label>
        <Select
          id="filter-interaction"
          value={filters.interaction ?? ''}
          onChange={(event) => onChange({ interaction: (event.target.value || null) as InteractionType | null })}
          options={[{ value: '', label: 'Any interaction' }, ...Object.entries(interactionLabels).map(([value, label]) => ({ value, label }))]}
        />
        <label className="sr-only" htmlFor="filter-sort">
          Sort by
        </label>
        <Select
          id="filter-sort"
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value as SortKey })}
          options={sortOptions}
        />
        <SegmentedControl
          label="Layout"
          value={view}
          onChange={onViewChange}
          options={[
            { value: 'grid', label: <LayoutGrid aria-hidden />, ariaLabel: 'Grid view' },
            { value: 'list', label: <List aria-hidden />, ariaLabel: 'List view' },
          ]}
        />
      </div>
    </div>
  )
}
