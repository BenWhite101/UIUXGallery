import type { AnyComponentEntry, CategoryId, Complexity, InteractionType } from '@/types/registry'
import type { SortKey } from '@/config/preferences'
import { complexityOrder } from '@/registry/categories'
import { searchEntries } from '@/registry'

export interface GalleryFilters {
  query: string
  category: CategoryId | null
  complexity: Complexity | null
  interaction: InteractionType | null
  sort: SortKey
}

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'Most popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'complexity', label: 'Complexity' },
]

export function applyFilters(entries: readonly AnyComponentEntry[], filters: GalleryFilters): AnyComponentEntry[] {
  let result = entries.filter(
    (entry) =>
      (!filters.category || entry.category === filters.category) &&
      (!filters.complexity || entry.complexity === filters.complexity) &&
      (!filters.interaction || entry.interactions.includes(filters.interaction)),
  )
  // A text query ranks by relevance unless the user picked an explicit sort.
  if (filters.query.trim()) {
    result = searchEntries(filters.query, result)
    if (filters.sort === 'popular') return result
  }
  return sortEntries(result, filters.sort)
}

export function sortEntries(entries: AnyComponentEntry[], sort: SortKey): AnyComponentEntry[] {
  const sorted = [...entries]
  switch (sort) {
    case 'newest':
      return sorted.sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'complexity':
      return sorted.sort((a, b) => complexityOrder[a.complexity] - complexityOrder[b.complexity] || b.popularity - a.popularity)
    case 'popular':
    default:
      return sorted.sort((a, b) => b.popularity - a.popularity)
  }
}
