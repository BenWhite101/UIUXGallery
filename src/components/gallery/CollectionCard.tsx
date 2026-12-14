import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import type { Collection } from '@/types/registry'
import { getEntries } from '@/registry'
import { categoryById } from '@/registry/categories'
import { toneStyles } from '@/registry/collections'
import { pluralise } from '@/lib/format'

/** Collection tile: a tinted cover with the category icons of its members, stacked. */
export function CollectionCard({ collection }: { collection: Collection }) {
  const entries = getEntries(collection.items)
  const tone = toneStyles[collection.tone]
  const icons = [...new Set(entries.map((entry) => entry.category))].slice(0, 4)
  return (
    <Link
      to={`/collections/${collection.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-md"
    >
      <div className="relative h-32 overflow-hidden" style={{ background: tone.bg }}>
        <div className="absolute bottom-4 left-4 flex">
          {icons.map((categoryId, index) => {
            const Icon = categoryById[categoryId].icon
            return (
              <span
                key={categoryId}
                className="grid size-10 place-items-center rounded-lg border border-black/5 bg-white shadow-sm transition-transform duration-300 ease-out group-hover:translate-x-[var(--shift)]"
                style={{ marginLeft: index ? -8 : 0, color: tone.fg, ['--shift' as string]: `${index * 6}px` }}
              >
                <Icon className="size-4.5" aria-hidden />
              </span>
            )
          })}
        </div>
        <ArrowUpRight
          className="absolute top-3 right-3 size-4 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
          style={{ color: tone.fg }}
          aria-hidden
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm font-semibold">{collection.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{collection.description}</p>
        <p className="mt-3 text-xs text-subtle">{pluralise(entries.length, 'component')}</p>
      </div>
    </Link>
  )
}
