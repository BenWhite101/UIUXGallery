import { Link } from 'react-router'
import { History, Trash2 } from 'lucide-react'
import { getEntries, recentlyAdded } from '@/registry'
import { formatDate, timeAgo } from '@/lib/format'
import { useLibrary } from '@/providers/LibraryProvider'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { ComponentGrid } from '@/components/gallery/ComponentGrid'

/** Groups registry additions by month, newest first. */
function groupByMonth() {
  const groups = new Map<string, typeof recentlyAdded>()
  for (const entry of recentlyAdded.slice(0, 24)) {
    const key = new Date(entry.addedAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    groups.set(key, [...(groups.get(key) ?? []), entry])
  }
  return [...groups.entries()]
}

export default function RecentPage() {
  useDocumentTitle('Recently added')
  const { recent, clearRecent } = useLibrary()
  const { preferences } = usePreferences()
  const viewed = getEntries(recent.map((item) => item.id))

  return (
    <Page>
      <PageHeader eyebrow="What’s new" title="Recently added" description="The newest components and patterns in Benjo UI, plus what you’ve looked at lately." />

      {viewed.length > 0 && (
        <section aria-labelledby="viewed-heading" className="mb-12">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="viewed-heading" className="flex items-center gap-2 text-sm font-semibold">
              <History className="size-4 text-subtle" aria-hidden /> Recently viewed
            </h2>
            <Button variant="ghost" size="sm" onClick={clearRecent} leading={<Trash2 className="size-3.5" aria-hidden />}>
              Clear history
            </Button>
          </div>
          <ul className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            {recent.slice(0, 12).map((item) => {
              const entry = viewed.find((candidate) => candidate.id === item.id)
              if (!entry) return null
              return (
                <li key={item.id} className="shrink-0">
                  <Link
                    to={`/components/${entry.id}`}
                    className="flex w-52 flex-col rounded-lg border border-border bg-surface px-3 py-2.5 transition-colors hover:border-border-strong"
                  >
                    <span className="truncate text-sm font-medium">{entry.name}</span>
                    <span className="text-xs text-subtle">{timeAgo(item.viewedAt)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {groupByMonth().map(([month, entries]) => (
        <section key={month} aria-label={month} className="mb-12">
          <h2 className="mb-4 flex items-baseline gap-3 text-sm font-semibold">
            {month}
            <span className="text-xs font-normal text-subtle">latest {formatDate(entries[0]!.addedAt)}</span>
          </h2>
          <ComponentGrid entries={entries} view={preferences.galleryView} />
        </section>
      ))}
    </Page>
  )
}
