/**
 * Lightweight ranked search used by the command palette and gallery.
 * Scores exact, prefix, word-prefix and subsequence matches across weighted fields,
 * which is plenty for a registry of a few hundred items without pulling in a dependency.
 */
export interface SearchField {
  value: string
  weight: number
}

function scoreField(query: string, text: string): number {
  const value = text.toLowerCase()
  if (!value) return 0
  if (value === query) return 100
  if (value.startsWith(query)) return 70
  if (value.split(/[\s\-/&]+/).some((word) => word.startsWith(query))) return 50
  if (value.includes(query)) return 30
  // Subsequence ("dtpk" → "date picker")
  let i = 0
  for (const char of value) if (char === query[i]) i++
  return i === query.length && query.length > 2 ? 10 : 0
}

export function scoreItem(rawQuery: string, fields: SearchField[]): number {
  const terms = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return 1
  let total = 0
  for (const term of terms) {
    let best = 0
    for (const field of fields) best = Math.max(best, scoreField(term, field.value) * field.weight)
    if (best === 0) return 0 // every term must match something
    total += best
  }
  return total
}

export function rankBy<T>(items: readonly T[], query: string, fields: (item: T) => SearchField[]): T[] {
  if (!query.trim()) return [...items]
  return items
    .map((item) => ({ item, score: scoreItem(query, fields(item)) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item)
}
