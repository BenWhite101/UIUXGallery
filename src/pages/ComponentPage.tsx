import { Suspense, use, useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Tabs } from 'radix-ui'
import { motion } from 'motion/react'
import { Check, ChevronRight, CircleCheck, Keyboard, Link2, SearchX, SlidersHorizontal } from 'lucide-react'
import type { AnyComponentEntry, ControlValue } from '@/types/registry'
import { getEntry, relatedEntries } from '@/registry'
import { categoryById, complexityLabels, interactionLabels } from '@/registry/categories'
import { generateJsx } from '@/lib/codegen'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useLibrary } from '@/providers/LibraryProvider'
import { useHotkey } from '@/hooks/useHotkey'
import { useCopy } from '@/hooks/useCopy'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { PreviewStage } from '@/components/preview/PreviewStage'
import { PropsPanel } from '@/components/preview/PropsPanel'
import { LiveDemo } from '@/components/preview/LiveDemo'
import { FavouriteButton } from '@/components/gallery/FavouriteButton'
import { ComponentGrid } from '@/components/gallery/ComponentGrid'

type TabId = 'preview' | 'code' | 'usage' | 'accessibility'
const tabs: { id: TabId; label: string }[] = [
  { id: 'preview', label: 'Preview' },
  { id: 'code', label: 'Code' },
  { id: 'usage', label: 'Usage' },
  { id: 'accessibility', label: 'Accessibility' },
]

type Values = Record<string, ControlValue | undefined>

// Cache source promises so `use()` sees a stable promise per entry.
const sourceCache = new Map<string, Promise<string>>()
function loadSource(entry: AnyComponentEntry) {
  let promise = sourceCache.get(entry.id)
  if (!promise) {
    promise = entry.source().then((module) => module.default)
    sourceCache.set(entry.id, promise)
  }
  return promise
}

function SourceCode({ entry }: { entry: AnyComponentEntry }) {
  const source = use(loadSource(entry))
  return <CodeBlock code={source} filename={`${entry.componentName}.tsx`} maxHeight={640} />
}

export default function ComponentPage() {
  const { id } = useParams()
  const entry = getEntry(id)
  useDocumentTitle(entry?.name ?? 'Component not found')

  if (!entry) {
    return (
      <Page>
        <EmptyState
          icon={SearchX}
          title="We couldn’t find that component"
          description={`There’s no component with the id “${id ?? ''}”. It may have been renamed.`}
          action={
            <Button asChild variant="primary">
              <Link to="/components">Browse all components</Link>
            </Button>
          }
        />
      </Page>
    )
  }
  // Keyed so local state (props, tab) resets when navigating between components.
  return <ComponentDetail key={entry.id} entry={entry} />
}

function ComponentDetail({ entry }: { entry: AnyComponentEntry }) {
  const [params, setParams] = useSearchParams()
  const { recordView, toggleFavourite } = useLibrary()
  const [values, setValues] = useState<Values>(entry.defaultProps)
  const { copied: linkCopied, copy: copyLink } = useCopy()
  const category = categoryById[entry.category]
  const tab = (tabs.some((item) => item.id === params.get('tab')) ? params.get('tab') : 'preview') as TabId
  const related = useMemo(() => relatedEntries(entry), [entry])

  useEffect(() => recordView(entry.id), [entry.id, recordView])
  useHotkey('f', () => toggleFavourite(entry.id))

  const setTab = (next: string) => {
    const search = new URLSearchParams(params)
    if (next === 'preview') search.delete('tab')
    else search.set('tab', next)
    setParams(search, { replace: true, preventScrollReset: true })
  }

  const activePreset = entry.variants?.find((variant) =>
    Object.entries(variant.props).every(([key, value]) => values[key] === value),
  )

  const snippet = generateJsx(entry.componentName, values, entry.defaultProps)

  return (
    <Page>
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-subtle">
          <li>
            <Link to="/components" className="rounded-sm hover:text-fg">
              Components
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li>
            <Link to={`/components?category=${entry.category}`} className="rounded-sm hover:text-fg">
              {category.name}
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="font-medium text-fg">
            {entry.name}
          </li>
        </ol>
      </nav>

      <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{entry.name}</h1>
          <p className="mt-2 text-base text-muted text-pretty">{entry.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <Badge tone="accent">
              <category.icon className="size-3" aria-hidden /> {category.name}
            </Badge>
            <Badge>{complexityLabels[entry.complexity]}</Badge>
            {entry.interactions.map((interaction) => (
              <Badge key={interaction} tone="outline">
                {interactionLabels[interaction]}
              </Badge>
            ))}
            <span className="ml-1 text-xs text-subtle">Added {formatDate(entry.addedAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => void copyLink(window.location.href.split('?')[0] ?? window.location.href)}
            leading={linkCopied ? <Check className="size-4 text-success" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
          >
            {linkCopied ? 'Link copied' : 'Copy link'}
          </Button>
          <FavouriteButton id={entry.id} name={entry.name} withLabel />
          {entry.playground && (
            <Button asChild variant="primary" leading={<SlidersHorizontal className="size-4" aria-hidden />}>
              <Link to={`/playground/${entry.id}`}>Open in playground</Link>
            </Button>
          )}
        </div>
      </header>

      <Tabs.Root value={tab} onValueChange={setTab}>
        <Tabs.List aria-label="Component documentation" className="relative mb-5 flex gap-1 border-b border-border">
          {tabs.map((item) => (
            <Tabs.Trigger
              key={item.id}
              value={item.id}
              className={cn(
                'relative -mb-px h-10 px-3 text-sm font-medium transition-colors',
                tab === item.id ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              {item.label}
              {tab === item.id && (
                <motion.span layoutId="detail-tab" className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-fg" transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }} />
              )}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="preview" className="outline-none">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex min-w-0 flex-col gap-4">
              {entry.variants && entry.variants.length > 0 && (
                <div role="group" aria-label="Variants" className="scrollbar-none flex gap-1.5 overflow-x-auto">
                  {entry.variants.map((variant) => {
                    const active = activePreset?.name === variant.name
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        aria-pressed={active}
                        title={variant.description}
                        onClick={() => setValues({ ...entry.defaultProps, ...variant.props })}
                        className={cn(
                          'h-8 shrink-0 rounded-full border px-3 text-sm transition-colors',
                          active ? 'border-fg bg-fg text-inverse' : 'border-border bg-surface text-muted hover:border-border-strong hover:text-fg',
                        )}
                      >
                        {variant.name}
                      </button>
                    )
                  })}
                </div>
              )}
              <PreviewStage entry={entry} props={values} minHeight={entry.preview?.height ?? 440} />
            </div>
            <aside className="overflow-hidden rounded-xl border border-border bg-surface xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:self-start">
              <PropsPanel
                entry={entry}
                values={values}
                onChange={(key, value) => setValues((previous) => ({ ...previous, [key]: value }))}
                onReset={() => setValues(entry.defaultProps)}
              />
            </aside>
          </div>

          {entry.states && entry.states.length > 0 && (
            <section className="mt-10" aria-labelledby="states-heading">
              <h2 id="states-heading" className="text-base font-semibold">
                Interaction states
              </h2>
              <p className="mt-1 text-sm text-muted">Each state rendered side by side, so differences are easy to compare.</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {entry.states.map((state) => (
                  <li key={state.name} className="overflow-hidden rounded-xl border border-border bg-surface">
                    <div className="canvas-dots h-36" inert>
                      <LiveDemo entry={entry} props={{ ...values, ...state.props }} compact className="p-4" />
                    </div>
                    <div className="border-t border-border px-3 py-2 text-xs font-medium capitalize text-muted">{state.name}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </Tabs.Content>

        <Tabs.Content value="code" className="flex flex-col gap-6 outline-none">
          <section aria-labelledby="snippet-heading">
            <h2 id="snippet-heading" className="mb-2 text-sm font-semibold">
              Usage with your current properties
            </h2>
            <CodeBlock code={snippet} filename="Example.tsx" showLineNumbers={false} />
          </section>
          <section aria-labelledby="source-heading">
            <h2 id="source-heading" className="mb-2 text-sm font-semibold">
              Component source
            </h2>
            <p className="mb-3 text-sm text-muted">
              React + TypeScript. Styled with Tailwind utilities that resolve to Benjo UI design tokens, so it adapts to light, dark and accent themes.
            </p>
            <Suspense fallback={<Skeleton className="h-96 rounded-lg" />}>
              <SourceCode entry={entry} />
            </Suspense>
          </section>
        </Tabs.Content>

        <Tabs.Content value="usage" className="grid gap-8 outline-none lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-6">
            {entry.usage.map((example) => (
              <section key={example.title}>
                <h2 className="text-sm font-semibold">{example.title}</h2>
                {example.description && <p className="mt-1 mb-2 text-sm text-muted">{example.description}</p>}
                <CodeBlock code={example.code} showLineNumbers={false} className="mt-2" />
              </section>
            ))}
          </div>
          <section aria-labelledby="practices-heading" className="self-start rounded-xl border border-border bg-surface p-5">
            <h2 id="practices-heading" className="text-sm font-semibold">
              UX best practices
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {entry.bestPractices.map((practice) => (
                <li key={practice} className="flex gap-2.5 text-sm text-muted">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  <span>{practice}</span>
                </li>
              ))}
            </ul>
          </section>
        </Tabs.Content>

        <Tabs.Content value="accessibility" className="grid gap-6 outline-none lg:grid-cols-2">
          <section aria-labelledby="a11y-notes" className="rounded-xl border border-border bg-surface p-5">
            <h2 id="a11y-notes" className="text-sm font-semibold">
              How this meets WCAG 2.2 AA
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {entry.accessibility.notes.map((note) => (
                <li key={note} className="flex gap-2.5 text-sm text-muted">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
            {entry.accessibility.aria && (
              <>
                <h3 className="mt-6 text-xs font-semibold tracking-wide text-subtle uppercase">ARIA in use</h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {entry.accessibility.aria.map((attribute) => (
                    <li key={attribute}>
                      <code className="rounded-sm bg-surface-2 px-1.5 py-0.5 font-mono text-xs">{attribute}</code>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
          {entry.accessibility.keyboard && (
            <section aria-labelledby="a11y-keys" className="self-start rounded-xl border border-border bg-surface p-5">
              <h2 id="a11y-keys" className="flex items-center gap-2 text-sm font-semibold">
                <Keyboard className="size-4 text-subtle" aria-hidden /> Keyboard support
              </h2>
              <table className="mt-3 w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Keys</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {entry.accessibility.keyboard.map((row) => (
                    <tr key={row.keys}>
                      <td className="py-2.5 pr-4 align-top whitespace-nowrap">
                        <code className="rounded-sm border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-xs">{row.keys}</code>
                      </td>
                      <td className="py-2.5 text-muted">{row.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </Tabs.Content>
      </Tabs.Root>

      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-4 text-base font-semibold">
            Related components
          </h2>
          <ComponentGrid entries={related} />
        </section>
      )}
    </Page>
  )
}
