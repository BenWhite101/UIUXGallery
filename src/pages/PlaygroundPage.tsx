import { useMemo, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowUpRight, RotateCcw, SlidersHorizontal } from 'lucide-react'
import type { ControlValue } from '@/types/registry'
import { getEntry, playgroundEntries } from '@/registry'
import { categoryById } from '@/registry/categories'
import { generateJsx } from '@/lib/codegen'
import { readableOn } from '@/lib/color'
import { cn } from '@/lib/cn'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { CodeBlock } from '@/components/ui/CodeBlock'
import { EmptyState } from '@/components/ui/EmptyState'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Select } from '@/components/ui/Select'
import { Slider } from '@/components/ui/Slider'
import { PreviewStage } from '@/components/preview/PreviewStage'
import { ControlRow, PropsPanel } from '@/components/preview/PropsPanel'

type Values = Record<string, ControlValue | undefined>

interface ThemeOverrides {
  accent: string | null
  radiusScale: number
  font: 'geist' | 'system' | 'serif' | 'mono'
}

const defaultTheme: ThemeOverrides = { accent: null, radiusScale: 1, font: 'geist' }

const fonts: Record<ThemeOverrides['font'], { label: string; stack: string }> = {
  geist: { label: 'Geist', stack: "'Geist Variable', ui-sans-serif, system-ui, sans-serif" },
  system: { label: 'System UI', stack: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
  serif: { label: 'Serif', stack: 'ui-serif, Georgia, "Times New Roman", serif' },
  mono: { label: 'Mono', stack: "'Geist Mono Variable', ui-monospace, monospace" },
}

const accentSwatches = ['#c9441a', '#2b54e0', '#0f7a5f', '#6a42e0', '#d61f69', '#17171a']
const radiusBase = { '--radius-xs': 4, '--radius-sm': 6, '--radius-md': 8, '--radius-lg': 12, '--radius-xl': 16, '--radius-2xl': 22 }

/** Token overrides applied to the preview scope; components restyle because they only use tokens. */
function themeVariables(theme: ThemeOverrides): Record<string, string> {
  const vars: Record<string, string> = {}
  if (theme.accent) {
    vars['--accent'] = theme.accent
    vars['--accent-hover'] = `color-mix(in oklab, ${theme.accent} 86%, black)`
    vars['--accent-soft'] = `color-mix(in oklab, ${theme.accent} 14%, var(--surface))`
    vars['--accent-text'] = `color-mix(in oklab, ${theme.accent} 82%, var(--fg))`
    vars['--accent-fg'] = readableOn(theme.accent)
    vars['--ring'] = theme.accent
  }
  if (theme.radiusScale !== 1) {
    for (const [name, px] of Object.entries(radiusBase)) vars[name] = `${Math.round(px * theme.radiusScale)}px`
  }
  if (theme.font !== 'geist') vars['--font-family-sans'] = fonts[theme.font].stack
  return vars
}

export default function PlaygroundPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const entry = getEntry(id) ?? (id ? undefined : playgroundEntries[0])
  useDocumentTitle(entry ? `${entry.name} · Playground` : 'Playground')

  // Customisations persist per component, so experiments survive a reload.
  const [saved, setSaved] = useLocalStorage<Record<string, Values>>('playground', {})
  const [theme, setTheme] = useLocalStorage<ThemeOverrides>('playground-theme', defaultTheme)
  const [panel, setPanel] = useState<'props' | 'theme'>('props')

  const values = useMemo<Values>(() => (entry ? { ...entry.defaultProps, ...saved[entry.id] } : {}), [entry, saved])
  const vars = themeVariables(theme)

  if (!entry || !entry.playground) {
    return (
      <Page>
        <EmptyState
          icon={SlidersHorizontal}
          title="That component isn’t in the playground yet"
          description="Pick one of the playground-ready components to customise it in real time."
          action={
            <Button asChild variant="primary">
              <Link to="/playground">Open the playground</Link>
            </Button>
          }
        />
      </Page>
    )
  }

  const setValue = (key: string, value: ControlValue) =>
    setSaved((previous) => ({ ...previous, [entry.id]: { ...previous[entry.id], [key]: value } }))
  const resetProps = () =>
    setSaved((previous) => {
      const next = { ...previous }
      delete next[entry.id]
      return next
    })
  const resetAll = () => {
    resetProps()
    setTheme(defaultTheme)
  }

  const code = generateJsx(entry.componentName, values, entry.defaultProps, vars)

  return (
    <Page wide>
      <PageHeader
        eyebrow="Interactive playground"
        title="Playground"
        description="Change properties and theme tokens and watch the component update instantly. Copy the result when it feels right."
        actions={
          <>
            <Button variant="ghost" onClick={resetAll} leading={<RotateCcw className="size-4" aria-hidden />}>
              Reset all
            </Button>
            <Button asChild leading={<ArrowUpRight className="size-4" aria-hidden />}>
              <Link to={`/components/${entry.id}`}>View documentation</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)_300px]">
        {/* Component picker: a list on wide screens, a select on small ones. */}
        <nav aria-label="Playground components" className="xl:sticky xl:top-20 xl:self-start">
          <div className="xl:hidden">
            <label htmlFor="pg-component" className="sr-only">
              Component
            </label>
            <Select
              id="pg-component"
              className="w-full"
              value={entry.id}
              onChange={(event) => void navigate(`/playground/${event.target.value}`)}
              options={playgroundEntries.map((item) => ({ value: item.id, label: item.name }))}
            />
          </div>
          <ul className="hidden flex-col gap-0.5 xl:flex">
            {playgroundEntries.map((item) => {
              const Icon = categoryById[item.category].icon
              const active = item.id === entry.id
              const customised = Boolean(saved[item.id])
              return (
                <li key={item.id}>
                  <Link
                    to={`/playground/${item.id}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors',
                      active ? 'bg-surface font-medium text-fg shadow-xs ring-1 ring-border' : 'text-muted hover:bg-surface-2 hover:text-fg',
                    )}
                  >
                    <Icon className="size-4 text-subtle" aria-hidden />
                    <span className="truncate">{item.name}</span>
                    {customised && <span className="ml-auto size-1.5 rounded-full bg-accent" aria-label="Customised" />}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-4">
          <PreviewStage entry={entry} props={values} minHeight={460} style={{ ...(vars as CSSProperties), fontFamily: 'var(--font-family-sans)' }} />
          <CodeBlock code={code} filename="Generated.tsx" showLineNumbers={false} />
        </div>

        <aside className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:self-start">
          <div className="border-b border-border p-2">
            <SegmentedControl
              label="Panel"
              className="grid w-full grid-cols-2"
              value={panel}
              onChange={setPanel}
              options={[
                { value: 'props', label: 'Component' },
                { value: 'theme', label: 'Theme tokens' },
              ]}
            />
          </div>
          {panel === 'props' ? (
            <PropsPanel entry={entry} values={values} onChange={setValue} onReset={resetProps} className="min-h-0" />
          ) : (
            <div className="flex flex-col gap-5 p-4">
              <p className="text-xs text-muted">These override design tokens inside the preview only, the same way a product theme would.</p>
              <ControlRow label="Accent colour" htmlFor="pg-accent" value={theme.accent ?? 'Default'}>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="pg-accent"
                    type="color"
                    value={theme.accent ?? '#c9441a'}
                    onChange={(event) => setTheme({ ...theme, accent: event.target.value })}
                    className="h-8 w-10 cursor-pointer rounded-md border border-border bg-surface p-0.5"
                  />
                  {accentSwatches.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={`Accent ${swatch}`}
                      aria-pressed={theme.accent === swatch}
                      onClick={() => setTheme({ ...theme, accent: swatch })}
                      className={cn('size-6 rounded-full ring-offset-2 ring-offset-surface', theme.accent === swatch && 'ring-2 ring-fg')}
                      style={{ background: swatch }}
                    />
                  ))}
                </div>
              </ControlRow>
              <ControlRow label="Corner radius" htmlFor="pg-radius" value={`${theme.radiusScale.toFixed(2)}×`}>
                <Slider label="Corner radius scale" value={theme.radiusScale} min={0} max={2} step={0.25} onChange={(radiusScale) => setTheme({ ...theme, radiusScale })} />
              </ControlRow>
              <ControlRow label="Typeface" htmlFor="pg-font">
                <Select
                  id="pg-font"
                  size="sm"
                  value={theme.font}
                  onChange={(event) => setTheme({ ...theme, font: event.target.value as ThemeOverrides['font'] })}
                  options={Object.entries(fonts).map(([value, font]) => ({ value, label: font.label }))}
                />
              </ControlRow>
              <Button size="sm" variant="ghost" onClick={() => setTheme(defaultTheme)} disabled={JSON.stringify(theme) === JSON.stringify(defaultTheme)}>
                Reset theme tokens
              </Button>
            </div>
          )}
        </aside>
      </div>
    </Page>
  )
}
