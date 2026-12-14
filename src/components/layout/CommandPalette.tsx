import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Dialog, VisuallyHidden } from 'radix-ui'
import { ArrowRight, CornerDownLeft, History, Moon, Palette, Search, Sun, type LucideIcon } from 'lucide-react'
import { primaryNav, toolNav } from '@/config/navigation'
import { accents } from '@/config/preferences'
import { categories, categoryById } from '@/registry/categories'
import { getEntries, popular, searchEntries } from '@/registry'
import { rankBy } from '@/lib/search'
import { cn } from '@/lib/cn'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useLibrary } from '@/providers/LibraryProvider'
import { Kbd } from '@/components/ui/Kbd'

interface PaletteItem {
  id: string
  group: 'Recently viewed' | 'Components' | 'Pages' | 'Categories' | 'Actions'
  label: string
  hint?: string
  icon: LucideIcon
  keywords?: string
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const GROUP_ORDER: PaletteItem['group'][] = ['Recently viewed', 'Components', 'Categories', 'Pages', 'Actions']

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate()
  const { resolvedTheme, setPreference, toggleTheme } = usePreferences()
  const { recent } = useLibrary()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
    }
  }, [open])

  const go = (to: string) => () => {
    onOpenChange(false)
    void navigate(to)
  }

  const items = useMemo<PaletteItem[]>(() => {
    const trimmed = query.trim()
    const components = (trimmed ? searchEntries(trimmed) : popular.slice(0, 6)).slice(0, 8).map<PaletteItem>((entry) => ({
      id: `c-${entry.id}`,
      group: 'Components',
      label: entry.name,
      hint: categoryById[entry.category].name,
      icon: categoryById[entry.category].icon,
      run: go(`/components/${entry.id}`),
    }))

    const pages = [...primaryNav, ...toolNav].map<PaletteItem>((item) => ({
      id: `p-${item.to}`,
      group: 'Pages',
      label: item.label,
      hint: item.description,
      icon: item.icon,
      run: go(item.to),
    }))

    const cats = categories.map<PaletteItem>((category) => ({
      id: `k-${category.id}`,
      group: 'Categories',
      label: category.name,
      hint: 'Category',
      icon: category.icon,
      keywords: category.description,
      run: go(`/components?category=${category.id}`),
    }))

    const actions: PaletteItem[] = [
      {
        id: 'a-theme',
        group: 'Actions',
        label: resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        icon: resolvedTheme === 'dark' ? Sun : Moon,
        keywords: 'theme dark light mode appearance',
        run: () => {
          onOpenChange(false)
          toggleTheme()
        },
      },
      ...accents.map<PaletteItem>((accent) => ({
        id: `a-accent-${accent.id}`,
        group: 'Actions',
        label: `Use ${accent.name} accent`,
        icon: Palette,
        keywords: 'accent colour color brand',
        run: () => {
          setPreference('accent', accent.id)
          onOpenChange(false)
        },
      })),
    ]

    if (!trimmed) {
      const recentItems = getEntries(recent.slice(0, 4).map((item) => item.id)).map<PaletteItem>((entry) => ({
        id: `r-${entry.id}`,
        group: 'Recently viewed',
        label: entry.name,
        hint: categoryById[entry.category].name,
        icon: History,
        run: go(`/components/${entry.id}`),
      }))
      return [...recentItems, ...components.slice(0, recentItems.length ? 3 : 6), ...pages.slice(0, 6)]
    }

    const rest = rankBy([...cats, ...pages, ...actions], trimmed, (item) => [
      { value: item.label, weight: 2 },
      { value: item.keywords ?? '', weight: 1 },
      { value: item.hint ?? '', weight: 0.5 },
    ])
    return [...components, ...rest].sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group))
  }, [query, recent, resolvedTheme])

  useEffect(() => setActiveIndex(0), [query])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (items.length ? (index + 1) % items.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (items.length ? (index - 1 + items.length) % items.length : 0))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(Math.max(items.length - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      items[activeIndex]?.run()
    }
  }

  let lastGroup: string | null = null
  const rendered: ReactNode[] = []
  items.forEach((item, index) => {
    if (item.group !== lastGroup) {
      lastGroup = item.group
      rendered.push(
        <div key={`g-${item.group}`} role="presentation" className="px-3 pt-3 pb-1 text-2xs font-medium tracking-wide text-subtle uppercase">
          {item.group}
        </div>,
      )
    }
    const active = index === activeIndex
    const Icon = item.icon
    rendered.push(
      <div
        key={item.id}
        id={`${listId}-${index}`}
        role="option"
        aria-selected={active}
        data-index={index}
        onPointerMove={() => setActiveIndex(index)}
        onClick={item.run}
        className={cn(
          'mx-1.5 flex h-10 cursor-pointer items-center gap-3 rounded-md px-2.5 text-sm',
          active ? 'bg-surface-2 text-fg' : 'text-muted',
        )}
      >
        <Icon className="size-4 shrink-0 text-subtle" aria-hidden />
        <span className={cn('truncate', active && 'font-medium')}>{item.label}</span>
        {item.hint && <span className="ml-auto hidden truncate pl-4 text-xs text-subtle sm:block">{item.hint}</span>}
        {active && <CornerDownLeft className={cn('size-3.5 shrink-0 text-subtle', !item.hint && 'ml-auto')} aria-hidden />}
      </div>,
    )
  })

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-[overlay-in_160ms_ease-out]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-[12vh] left-1/2 z-50 flex max-h-[min(560px,76vh)] w-[calc(100vw-2rem)] max-w-[620px] -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xl data-[state=open]:animate-[popover-in_180ms_var(--ease-out)]"
        >
          <VisuallyHidden.Root>
            <Dialog.Title>Search Benjo UI</Dialog.Title>
          </VisuallyHidden.Root>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-subtle" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search components, pages and actions…"
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={items.length ? `${listId}-${activeIndex}` : undefined}
              aria-autocomplete="list"
              aria-label="Search"
              className="h-13 w-full bg-transparent text-base text-fg outline-none placeholder:text-subtle"
            />
            <Kbd>Esc</Kbd>
          </div>
          <div ref={listRef} id={listId} role="listbox" aria-label="Results" className="scrollbar-thin overflow-y-auto pb-2">
            {items.length > 0 ? (
              rendered
            ) : (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-fg">No results for “{query}”</p>
                <p className="mt-1 text-sm text-muted">Try a category like “forms”, or a pattern like “checkout”.</p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 border-t border-border bg-surface-2/50 px-4 py-2 text-xs text-subtle">
            <span className="flex items-center gap-1.5">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> navigate
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>↵</Kbd> open
            </span>
            <button type="button" onClick={go(`/components?q=${encodeURIComponent(query)}`)} className="ml-auto flex items-center gap-1 hover:text-fg">
              See all results <ArrowRight className="size-3" aria-hidden />
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
