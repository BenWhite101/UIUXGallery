import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import { featured, getEntry, popular, recentlyAdded, registry } from '@/registry'
import { categories, categoryById } from '@/registry/categories'
import { countByCategory } from '@/registry'
import { collections } from '@/registry/collections'
import { timeAgo } from '@/lib/format'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Kbd } from '@/components/ui/Kbd'
import { modKeyLabel } from '@/hooks/useHotkey'
import { LiveDemo } from '@/components/preview/LiveDemo'
import { FitPreview } from '@/components/preview/FitPreview'
import { ComponentCard } from '@/components/gallery/ComponentCard'
import { CollectionCard } from '@/components/gallery/CollectionCard'
import { FavouriteButton } from '@/components/gallery/FavouriteButton'

const counts = countByCategory()
const suggestions = ['checkout', 'command palette', 'drag', 'validation', 'skeleton', 'pricing']

/** IDs shown in the hero specimen. Missing ids are skipped gracefully. */
const heroSpecimens = ['dynamic-island', 'otp-input', 'animated-tabs']
const experimentId = 'magnetic-button'

function SectionHeader({ title, description, to, linkLabel }: { title: string; description?: string; to?: string; linkLabel?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {to && (
        <Link to={to} className="group inline-flex shrink-0 items-center gap-1 rounded-sm text-sm font-medium text-muted hover:text-fg">
          {linkLabel ?? 'View all'}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  )
}

export default function HomePage() {
  useDocumentTitle()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const specimens = heroSpecimens.map(getEntry).filter((entry) => entry !== undefined)
  const experiment = getEntry(experimentId)

  const onSearch = (event: FormEvent) => {
    event.preventDefault()
    void navigate(query.trim() ? `/components?q=${encodeURIComponent(query.trim())}` : '/components')
  }

  return (
    <Page>
      {/* Hero */}
      <section className="grid items-center gap-10 pt-2 pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pt-6 lg:pb-20">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <Badge tone="accent" className="mb-5">
            {registry.length} live components · {counts.patterns ?? 0} UX journeys
          </Badge>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
            Interface design, <span className="text-subtle">explained by doing.</span>
          </h1>
          <p className="mt-4 max-w-lg text-lg text-muted text-pretty">
            Benjo UI is a working encyclopaedia of modern UI. Every component is live: poke it, resize it, theme it, then take the code.
          </p>
          <form onSubmit={onSearch} role="search" className="mt-7 max-w-lg">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle" aria-hidden />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search 'date picker', 'drag', 'checkout'…"
                aria-label="Search components"
                className="h-12 w-full rounded-xl border border-border bg-surface pr-28 pl-10 text-base shadow-sm transition-colors placeholder:text-subtle hover:border-border-strong"
              />
              <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-2">
                <span className="hidden items-center gap-0.5 sm:flex" aria-hidden>
                  <Kbd>{modKeyLabel}</Kbd>
                  <Kbd>K</Kbd>
                </span>
                <Button type="submit" variant="primary" size="sm" className="h-9">
                  Search
                </Button>
              </div>
            </div>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
            <span className="mr-1 text-subtle">Try</span>
            {suggestions.map((suggestion) => (
              <Link
                key={suggestion}
                to={`/components?q=${encodeURIComponent(suggestion)}`}
                className="rounded-full border border-border px-2.5 py-0.5 text-muted transition-colors hover:border-border-strong hover:text-fg"
              >
                {suggestion}
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Interactive specimen: a composed board of real, working components */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-6 gap-3"
          aria-label="Interactive previews"
          role="region"
        >
          {specimens.map((entry, index) => (
            <div
              key={entry.id}
              className={
                index === 0
                  ? 'col-span-6 overflow-hidden rounded-xl border border-border bg-surface'
                  : 'col-span-6 overflow-hidden rounded-xl border border-border bg-surface sm:col-span-3'
              }
            >
              <div className="canvas-dots relative" style={{ height: index === 0 ? 220 : 190 }}>
                <FitPreview entry={entry} props={entry.cardProps} maxScale={index === 0 ? 1 : 0.85} />
              </div>
              <Link to={`/components/${entry.id}`} className="group flex items-center justify-between border-t border-border px-3.5 py-2.5 text-sm">
                <span className="font-medium">{entry.name}</span>
                <span className="flex items-center gap-1 text-xs text-subtle group-hover:text-fg">
                  {categoryById[entry.category].name} <ArrowUpRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Categories: a dense, scannable index rather than another card grid */}
      <section className="border-t border-border py-12" aria-labelledby="categories-heading">
        <SectionHeader title="Browse by category" description="Ten areas of interface design, from first click to final checkout." to="/components" linkLabel="All components" />
        <h2 id="categories-heading" className="sr-only">
          Categories
        </h2>
        <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id} className="min-w-0 border-b border-border">
              <Link to={`/components?category=${category.id}`} className="group flex items-center gap-3.5 py-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface text-muted shadow-xs transition-colors group-hover:border-accent/40 group-hover:text-accent-text">
                  <category.icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {category.name}
                    <span className="font-mono text-2xs text-subtle">{counts[category.id] ?? 0}</span>
                  </span>
                  <span className="block truncate text-xs text-muted">{category.description}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-subtle opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured */}
      <section className="py-12" aria-label="Featured components">
        <SectionHeader title="Featured" description="Editor’s picks: each one has a detail worth borrowing." to="/featured" />
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {featured.slice(0, 6).map((entry) => (
            <li key={entry.id}>
              <ComponentCard entry={entry} />
            </li>
          ))}
        </ul>
      </section>

      {/* Featured creative experiment: a full-bleed band with one live piece */}
      {experiment && (
        <section className="my-6 overflow-hidden rounded-2xl border border-border bg-surface" aria-labelledby="experiment-heading">
          <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="flex flex-col justify-center p-8 sm:p-10">
              <p className="text-xs font-medium tracking-wide text-accent-text uppercase">Featured experiment</p>
              <h2 id="experiment-heading" className="mt-3 text-2xl font-semibold tracking-[-0.02em]">
                {experiment.name}
              </h2>
              <p className="mt-2 max-w-md text-base text-muted">{experiment.description}</p>
              <p className="mt-4 max-w-md text-sm text-subtle">
                Move your pointer near the buttons. The pull is subtle and capped, so it adds feel without making targets harder to hit, and it switches off entirely with reduced motion.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button asChild variant="primary">
                  <Link to={`/components/${experiment.id}`}>Explore the experiment</Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/components?category=creative">More creative interactions</Link>
                </Button>
              </div>
            </div>
            <div className="canvas-dots min-h-[320px] border-t border-border lg:border-t-0 lg:border-l">
              <LiveDemo entry={experiment} className="p-8" />
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-12 py-12 lg:grid-cols-2">
        {/* Recently added: a timeline-like list */}
        <section aria-labelledby="recent-heading">
          <SectionHeader title="Recently added" to="/recent" />
          <h2 id="recent-heading" className="sr-only">
            Recently added
          </h2>
          <ol className="divide-y divide-border rounded-xl border border-border bg-surface">
            {recentlyAdded.slice(0, 6).map((entry) => {
              const Icon = categoryById[entry.category].icon
              return (
                <li key={entry.id} className="flex items-center gap-3 px-4 py-3">
                  <Icon className="size-4 shrink-0 text-subtle" aria-hidden />
                  <Link to={`/components/${entry.id}`} className="min-w-0 flex-1 truncate rounded-sm text-sm font-medium hover:underline hover:underline-offset-4">
                    {entry.name}
                  </Link>
                  <span className="shrink-0 text-xs text-subtle">{timeAgo(entry.addedAt)}</span>
                </li>
              )
            })}
          </ol>
        </section>

        {/* Popular interactions: ranked */}
        <section aria-labelledby="popular-heading">
          <SectionHeader title="Popular interactions" to="/components?sort=popular" />
          <h2 id="popular-heading" className="sr-only">
            Popular interactions
          </h2>
          <ol className="flex flex-col gap-2">
            {popular.slice(0, 5).map((entry, index) => (
              <li key={entry.id} className="flex items-center gap-4 rounded-xl border border-border bg-surface py-2 pr-2 pl-4">
                <span className="w-5 font-mono text-sm text-subtle tabular">{String(index + 1).padStart(2, '0')}</span>
                <div className="min-w-0 flex-1">
                  <Link to={`/components/${entry.id}`} className="block truncate rounded-sm text-sm font-medium hover:underline hover:underline-offset-4">
                    {entry.name}
                  </Link>
                  <span className="text-xs text-subtle">{categoryById[entry.category].name}</span>
                </div>
                <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-surface-2 sm:block" aria-hidden>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${entry.popularity}%` }} />
                </div>
                <FavouriteButton id={entry.id} name={entry.name} />
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Collections */}
      <section className="py-12" aria-label="Curated collections">
        <SectionHeader title="Curated collections" description="Sets organised around a job to be done." to="/collections" />
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {collections.slice(0, 3).map((collection) => (
            <li key={collection.id}>
              <CollectionCard collection={collection} />
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
