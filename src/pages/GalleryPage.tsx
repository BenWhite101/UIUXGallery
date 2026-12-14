import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { SearchX } from 'lucide-react'
import type { CategoryId, Complexity, InteractionType } from '@/types/registry'
import type { SortKey } from '@/config/preferences'
import { registry } from '@/registry'
import { categoryById, complexityLabels, interactionLabels, isCategoryId } from '@/registry/categories'
import { applyFilters, sortOptions, type GalleryFilters } from '@/lib/filters'
import { pluralise } from '@/lib/format'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Page } from '@/components/layout/Page'
import { CategoryPills } from '@/components/gallery/CategoryPills'
import { GalleryToolbar } from '@/components/gallery/GalleryToolbar'
import { ComponentGrid } from '@/components/gallery/ComponentGrid'

const isSort = (value: string | null): value is SortKey => sortOptions.some((option) => option.value === value)
const isComplexity = (value: string | null): value is Complexity => !!value && value in complexityLabels
const isInteraction = (value: string | null): value is InteractionType => !!value && value in interactionLabels

export default function GalleryPage() {
  const [params, setParams] = useSearchParams()
  const { preferences, setPreference } = usePreferences()

  // Filters live in the URL so every view is deep-linkable and shareable.
  const filters: GalleryFilters = {
    query: params.get('q') ?? '',
    category: isCategoryId(params.get('category')) ? (params.get('category') as CategoryId) : null,
    complexity: isComplexity(params.get('complexity')) ? (params.get('complexity') as Complexity) : null,
    interaction: isInteraction(params.get('interaction')) ? (params.get('interaction') as InteractionType) : null,
    sort: isSort(params.get('sort')) ? (params.get('sort') as SortKey) : preferences.gallerySort,
  }

  const update = (patch: Partial<GalleryFilters>) => {
    const next = { ...filters, ...patch }
    if (patch.sort) setPreference('gallerySort', patch.sort)
    const search = new URLSearchParams()
    if (next.query) search.set('q', next.query)
    if (next.category) search.set('category', next.category)
    if (next.complexity) search.set('complexity', next.complexity)
    if (next.interaction) search.set('interaction', next.interaction)
    if (next.sort !== preferences.gallerySort || params.has('sort')) search.set('sort', next.sort)
    setParams(search, { replace: patch.query !== undefined, preventScrollReset: true })
  }

  const results = useMemo(
    () => applyFilters(registry, filters),
    [filters.query, filters.category, filters.complexity, filters.interaction, filters.sort],
  )

  const category = filters.category ? categoryById[filters.category] : null
  useDocumentTitle(category ? category.name : 'All components')

  const activeChips = [
    filters.complexity && { key: 'complexity', label: complexityLabels[filters.complexity] },
    filters.interaction && { key: 'interaction', label: interactionLabels[filters.interaction] },
    filters.query && { key: 'query', label: `“${filters.query}”` },
  ].filter(Boolean) as { key: 'complexity' | 'interaction' | 'query'; label: string }[]

  const clearAll = () => setParams(new URLSearchParams(), { preventScrollReset: true })

  return (
    <Page>
      <PageHeader
        eyebrow={category ? 'Category' : 'Gallery'}
        title={category ? category.name : 'All components'}
        description={
          category
            ? category.description
            : 'Every component in Benjo UI is live. Filter by category, complexity or how you interact with it.'
        }
      />
      <div className="sticky top-14 z-10 -mx-4 mb-6 flex flex-col gap-3 border-b border-border bg-bg/95 px-4 pt-2 pb-3 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10 supports-[backdrop-filter]:bg-bg/85 supports-[backdrop-filter]:backdrop-blur-md">
        <CategoryPills value={filters.category} onChange={(next) => update({ category: next })} />
        <GalleryToolbar
          filters={filters}
          onChange={update}
          view={preferences.galleryView}
          onViewChange={(view) => setPreference('galleryView', view)}
        />
      </div>

      <div className="mb-4 flex min-h-6 flex-wrap items-center gap-2 text-sm text-muted" aria-live="polite">
        <span>{pluralise(results.length, 'component')}</span>
        {activeChips.map((chip) => (
          <Badge key={chip.key} tone="outline" className="h-6 gap-1 pr-0.5 text-xs">
            {chip.label}
            <button
              type="button"
              aria-label={`Remove ${chip.label} filter`}
              className="grid size-5 place-items-center rounded-sm hover:bg-surface-2 hover:text-fg"
              onClick={() =>
                update(chip.key === 'query' ? { query: '' } : chip.key === 'complexity' ? { complexity: null } : { interaction: null })
              }
            >
              ×
            </button>
          </Badge>
        ))}
        {(activeChips.length > 0 || filters.category) && (
          <button type="button" onClick={clearAll} className="text-xs font-medium text-accent-text hover:underline">
            Clear all
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <ComponentGrid entries={results} view={preferences.galleryView} />
      ) : (
        <EmptyState
          icon={SearchX}
          title="Nothing matches those filters"
          description="Try a broader search, or remove a filter. Benjo UI searches names, tags, categories and descriptions."
          action={
            <Button onClick={clearAll} variant="secondary">
              Reset filters
            </Button>
          }
        />
      )}
    </Page>
  )
}
