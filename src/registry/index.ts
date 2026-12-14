import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { AnyComponentEntry, CategoryId, ControlValue } from '@/types/registry'
import { rankBy } from '@/lib/search'
import { categoryById } from './categories'
import { navigationEntries } from './entries/navigation'
import { formEntries } from './entries/forms'
import { buttonEntries } from './entries/buttons'
import { feedbackEntries } from './entries/feedback'
import { dataEntries } from './entries/data'
import { ecommerceEntries } from './entries/ecommerce'
import { contentEntries } from './entries/content'
import { overlayEntries } from './entries/overlays'
import { creativeEntries } from './entries/creative'
import { patternEntries } from './entries/patterns'

/**
 * The component registry: the single list every page reads from.
 * To add a component, create a demo in src/demos and append a `defineComponent`
 * entry to the matching file in ./entries. Nothing else needs to change.
 */
export const registry: readonly AnyComponentEntry[] = [
  ...navigationEntries,
  ...formEntries,
  ...buttonEntries,
  ...feedbackEntries,
  ...dataEntries,
  ...ecommerceEntries,
  ...contentEntries,
  ...overlayEntries,
  ...creativeEntries,
  ...patternEntries,
]

const byId = new Map(registry.map((entry) => [entry.id, entry]))

if (import.meta.env.DEV && byId.size !== registry.length) {
  console.warn('[registry] Duplicate component ids detected.')
}

export function getEntry(id: string | undefined): AnyComponentEntry | undefined {
  return id ? byId.get(id) : undefined
}

export function getEntries(ids: readonly string[]): AnyComponentEntry[] {
  return ids.map((id) => byId.get(id)).filter((entry): entry is AnyComponentEntry => Boolean(entry))
}

export function entriesInCategory(category: CategoryId): AnyComponentEntry[] {
  return registry.filter((entry) => entry.category === category)
}

export function countByCategory(): Record<CategoryId, number> {
  const counts = {} as Record<CategoryId, number>
  for (const entry of registry) counts[entry.category] = (counts[entry.category] ?? 0) + 1
  return counts
}

export function searchEntries(query: string, pool: readonly AnyComponentEntry[] = registry): AnyComponentEntry[] {
  return rankBy(pool, query, (entry) => [
    { value: entry.name, weight: 3 },
    { value: categoryById[entry.category].name, weight: 1.5 },
    { value: entry.tags.join(' '), weight: 1.5 },
    { value: entry.description, weight: 0.6 },
  ])
}

/** Most recently added first. */
export const recentlyAdded = [...registry].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
export const featured = registry.filter((entry) => entry.featured)
export const popular = [...registry].sort((a, b) => b.popularity - a.popularity)
export const playgroundEntries = registry.filter((entry) => entry.playground)

/** Related entries: explicit relations first, then same-category neighbours sharing tags. */
export function relatedEntries(entry: AnyComponentEntry, limit = 4): AnyComponentEntry[] {
  const explicit = getEntries(entry.related ?? []).filter((item) => item.id !== entry.id)
  const tagSet = new Set(entry.tags)
  const inferred = registry
    .filter((item) => item.id !== entry.id && !explicit.includes(item))
    .map((item) => ({
      item,
      score: (item.category === entry.category ? 2 : 0) + item.tags.filter((tag) => tagSet.has(tag)).length,
    }))
    .filter((candidate) => candidate.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((candidate) => candidate.item)
  return [...explicit, ...inferred].slice(0, limit)
}

/* Lazy component cache: one React.lazy wrapper per entry so Suspense boundaries share chunks. */
type DemoComponent = LazyExoticComponent<ComponentType<Record<string, ControlValue | undefined>>>
const lazyCache = new Map<string, DemoComponent>()

export function getDemoComponent(entry: AnyComponentEntry): DemoComponent {
  let component = lazyCache.get(entry.id)
  if (!component) {
    component = lazy(entry.load)
    lazyCache.set(entry.id, component)
  }
  return component
}

export function allTags(): string[] {
  return [...new Set(registry.flatMap((entry) => entry.tags))].sort()
}
