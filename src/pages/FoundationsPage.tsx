import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Bell, Calendar, Check, ChevronRight, Copy, Filter, Heart, Pencil, Play, Search, Settings, Share2, ShoppingBag, Trash2, Upload } from 'lucide-react'
import {
  accentTokens,
  breakpoints,
  durationTokens,
  easingTokens,
  radiusTokens,
  semanticTokens,
  shadowTokens,
  spacingScale,
  surfaceTokens,
  textTokens,
  typeScale,
  type TokenMeta,
} from '@/config/tokens'
import { useCssVariables } from '@/hooks/useCssVariables'
import { useCopy } from '@/hooks/useCopy'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { contrastGrade, contrastRatio } from '@/lib/color'
import { cn } from '@/lib/cn'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { Badge } from '@/components/ui/Badge'

const sections = [
  { id: 'colour', label: 'Colour' },
  { id: 'semantic', label: 'Semantic colour' },
  { id: 'typography', label: 'Typography' },
  { id: 'spacing', label: 'Spacing' },
  { id: 'radius', label: 'Radius' },
  { id: 'elevation', label: 'Elevation' },
  { id: 'iconography', label: 'Iconography' },
  { id: 'breakpoints', label: 'Breakpoints' },
  { id: 'motion', label: 'Motion & easing' },
  { id: 'accessibility', label: 'Accessibility & contrast' },
  { id: 'tokens', label: 'Design tokens' },
]

const allVariables = [
  ...surfaceTokens,
  ...textTokens,
  ...accentTokens,
  ...shadowTokens,
  ...durationTokens,
].map((token) => token.variable)
  .concat(semanticTokens.flatMap((token) => [token.solid, token.soft]))
  .concat(radiusTokens, easingTokens.map((token) => token.variable), ['--accent-fg', '--font-family-sans', '--font-family-mono'])

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 border-t border-border py-12 first:border-t-0 first:pt-0">
      <h2 id={`${id}-title`} className="text-xl font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      <p className="mt-1.5 max-w-2xl text-base text-muted">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function CopyToken({ text }: { text: string }) {
  const { copied, copy } = useCopy(1200)
  return (
    <button
      type="button"
      onClick={() => void copy(`var(${text})`)}
      className="group inline-flex items-center gap-1 rounded-sm font-mono text-2xs text-subtle hover:text-fg"
      aria-label={`Copy var(${text})`}
    >
      {text}
      {copied ? <Check className="size-3 text-success" aria-hidden /> : <Copy className="size-3 opacity-0 group-hover:opacity-100" aria-hidden />}
    </button>
  )
}

function Swatch({ token, value }: { token: TokenMeta; value: string | undefined }) {
  return (
    <li className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="h-16 border-b border-border" style={{ background: `var(${token.variable})` }} />
      <div className="p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-medium">{token.name}</span>
          <span className="font-mono text-2xs text-subtle uppercase">{value}</span>
        </div>
        <CopyToken text={token.variable} />
        <p className="mt-1 text-xs text-muted">{token.usage}</p>
      </div>
    </li>
  )
}

function EasingDemo({ easing, duration }: { easing: (typeof easingTokens)[number]; duration: number }) {
  const [run, setRun] = useState(0)
  const [x1, y1, x2, y2] = easing.value
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">{easing.name}</p>
          <CopyToken text={easing.variable} />
        </div>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-surface-2"
          aria-label={`Play ${easing.name} animation`}
        >
          <Play className="size-3" aria-hidden /> Play
        </button>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <svg viewBox="0 0 100 100" className="size-16 shrink-0 overflow-visible" aria-hidden>
          <rect width="100" height="100" className="fill-none stroke-border" />
          <path d={`M0 100 C ${x1 * 100} ${100 - y1 * 100}, ${x2 * 100} ${100 - y2 * 100}, 100 0`} className="fill-none stroke-accent" strokeWidth="2.5" />
        </svg>
        <div className="relative h-8 flex-1 rounded-md bg-surface-2">
          <motion.div
            key={run}
            initial={{ left: '0%' }}
            animate={{ left: run ? 'calc(100% - 2rem)' : '0%' }}
            transition={{ duration: duration / 1000, ease: easing.value }}
            className="absolute top-0 size-8 rounded-md bg-accent shadow-sm"
          />
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">{easing.usage}</p>
    </div>
  )
}

const iconSet = { Search, Heart, Bell, Settings, ShoppingBag, Calendar, Upload, Trash2, Pencil, Share2, Filter, ChevronRight }

export default function FoundationsPage() {
  useDocumentTitle('Design foundations')
  const values = useCssVariables(allVariables)
  const [iconSize, setIconSize] = useState(20)
  const [stroke, setStroke] = useState(1.75)
  const [duration, setDuration] = useState(600)
  const [pairA, setPairA] = useState('--fg-muted')
  const [pairB, setPairB] = useState('--surface')
  const isXl = useMediaQuery('(min-width: 1280px)')
  const { copied: cssCopied, copy: copyCss } = useCopy()

  const ratio = contrastRatio(values[pairA] ?? '', values[pairB] ?? '')
  const contrastPairs: [string, string, string][] = [
    ['Body text on surface', '--fg', '--surface'],
    ['Muted text on surface', '--fg-muted', '--surface'],
    ['Subtle text on background', '--fg-subtle', '--bg'],
    ['Accent text on surface', '--accent-text', '--surface'],
    ['Label on accent button', '--accent-fg', '--accent'],
    ['Danger on surface', '--danger', '--surface'],
  ]

  const exportCss = `:root {\n${allVariables.map((name) => `  ${name}: ${values[name] ?? ''};`).join('\n')}\n}`

  return (
    <Page>
      <PageHeader
        eyebrow="Design system"
        title="Design foundations"
        description="The principles and tokens every Benjo UI component is built on. Values below are read live from CSS custom properties, so switch theme or accent and watch them update."
      />
      <div className="grid gap-10 xl:grid-cols-[200px_minmax(0,1fr)]">
        {isXl && (
          <nav aria-label="On this page" className="sticky top-20 self-start">
            <p className="mb-2 text-2xs font-medium tracking-wide text-subtle uppercase">On this page</p>
            <ul className="flex flex-col gap-0.5 border-l border-border">
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="-ml-px block border-l border-transparent py-1 pl-3 text-sm text-muted hover:border-fg hover:text-fg">
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="min-w-0">
          <Section id="colour" title="Colour" description="A restrained neutral base with warm undertones does most of the work. Accent is reserved for primary actions, selection and focus, so it always means something.">
            <h3 className="mb-3 text-sm font-semibold">Surfaces & borders</h3>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
              {surfaceTokens.map((token) => (
                <Swatch key={token.variable} token={token} value={values[token.variable]} />
              ))}
            </ul>
            <h3 className="mt-8 mb-3 text-sm font-semibold">Text</h3>
            <ul className="grid gap-3 sm:grid-cols-3">
              {textTokens.map((token) => (
                <Swatch key={token.variable} token={token} value={values[token.variable]} />
              ))}
            </ul>
            <h3 className="mt-8 mb-3 text-sm font-semibold">Accent</h3>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {accentTokens.map((token) => (
                <Swatch key={token.variable} token={token} value={values[token.variable]} />
              ))}
            </ul>
          </Section>

          <Section id="semantic" title="Semantic colour" description="Status colours pair a solid tone for text and icons with a soft tone for backgrounds. Status is never communicated by colour alone: always add an icon or label.">
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {semanticTokens.map((token) => (
                <li key={token.name} className="overflow-hidden rounded-lg border border-border bg-surface">
                  <div className="flex h-16">
                    <div className="flex-1" style={{ background: `var(${token.solid})` }} />
                    <div className="flex-1" style={{ background: `var(${token.soft})` }} />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium">{token.name}</p>
                    <div className="flex flex-col">
                      <CopyToken text={token.solid} />
                      <CopyToken text={token.soft} />
                    </div>
                    <p className="mt-1 text-xs text-muted">{token.usage}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="typography" title="Typography" description="Geist for interface text and Geist Mono for code. A compact scale with tight tracking on larger sizes keeps hierarchy clear without oversized headings.">
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {typeScale.map((step) => (
                <li key={step.name} className="grid items-baseline gap-2 px-4 py-4 md:grid-cols-[140px_1fr_180px]">
                  <div>
                    <p className="text-sm font-medium">{step.name}</p>
                    <p className="font-mono text-2xs text-subtle">
                      {step.size} · {step.weight}
                    </p>
                  </div>
                  <p className={cn('truncate', step.className)}>Interfaces that explain themselves</p>
                  <p className="text-xs text-muted md:text-right">{step.usage}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="spacing" title="Spacing" description="A 4px base unit. Related items sit close together; groups are separated by larger steps. Consistent rhythm is what makes a layout feel calm.">
            <ul className="flex flex-col gap-2">
              {spacingScale.map((step) => (
                <li key={step} className="flex items-center gap-4 text-sm">
                  <span className="w-10 font-mono text-xs text-subtle">{step}</span>
                  <span className="h-3 rounded-xs bg-accent/80" style={{ width: step * 4 }} />
                  <span className="font-mono text-xs text-muted">{step * 4}px</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="radius" title="Radius" description="Radius scales with element size: small controls get tighter corners, large surfaces softer ones. Nested corners use a smaller radius than their container.">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {radiusTokens.map((token) => (
                <li key={token} className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface p-4">
                  <div className="size-16 border-2 border-accent bg-accent-soft" style={{ borderRadius: `var(${token})` }} />
                  <CopyToken text={token} />
                  <span className="font-mono text-2xs text-muted">{values[token]}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="elevation" title="Elevation & shadow" description="Shadows are soft and layered, describing height rather than decorating. In dark mode, elevation also adds a faint top highlight because shadows are less visible.">
            <ul className="grid gap-6 rounded-xl bg-surface-2 p-6 sm:grid-cols-3 lg:grid-cols-5">
              {shadowTokens.map((token) => (
                <li key={token.variable} className="flex flex-col gap-2">
                  <div className="h-20 rounded-lg bg-surface" style={{ boxShadow: `var(${token.variable})` }} />
                  <CopyToken text={token.variable} />
                  <span className="text-xs text-muted">{token.usage}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="iconography" title="Iconography" description="Lucide icons at a consistent 16px in dense UI and 20px in content, with a 1.75–2px stroke. Icons support labels; they rarely replace them.">
            <div className="mb-4 flex flex-wrap items-center gap-6 text-sm">
              <label className="flex items-center gap-3">
                <span className="text-muted">Size</span>
                <input type="range" min={12} max={32} value={iconSize} onChange={(event) => setIconSize(Number(event.target.value))} className="accent-[var(--accent)]" />
                <span className="w-10 font-mono text-xs">{iconSize}px</span>
              </label>
              <label className="flex items-center gap-3">
                <span className="text-muted">Stroke</span>
                <input type="range" min={1} max={3} step={0.25} value={stroke} onChange={(event) => setStroke(Number(event.target.value))} className="accent-[var(--accent)]" />
                <span className="w-10 font-mono text-xs">{stroke}</span>
              </label>
            </div>
            <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
              {Object.entries(iconSet).map(([name, Icon]) => {
                return (
                  <li key={name} className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border border-border bg-surface">
                    <Icon size={iconSize} strokeWidth={stroke} aria-hidden />
                    <span className="text-2xs text-subtle">{name}</span>
                  </li>
                )
              })}
            </ul>
          </Section>

          <Section id="breakpoints" title="Responsive breakpoints" description="Layouts adapt rather than shrink: navigation becomes a drawer, panels stack, and grids gain columns on wide displays. Component previews use container queries so they can be tested independently.">
            <ul className="flex flex-col gap-2">
              {breakpoints.map((breakpoint) => (
                <li key={breakpoint.name} className="grid grid-cols-[60px_1fr] items-center gap-3 text-sm sm:grid-cols-[60px_80px_1fr_220px]">
                  <Badge tone="outline" className="justify-center font-mono">
                    {breakpoint.name}
                  </Badge>
                  <span className="font-mono text-xs text-muted">≥ {breakpoint.min}px</span>
                  <div className="col-span-2 h-2 rounded-full bg-surface-2 sm:col-span-1">
                    <div className="h-full rounded-full bg-accent/70" style={{ width: `${(breakpoint.min / 1792) * 100}%` }} />
                  </div>
                  <span className="col-span-2 text-xs text-muted sm:col-span-1">{breakpoint.usage}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="motion" title="Motion & easing" description="Motion explains change: where something came from and where it went. Durations stay short, and everything collapses to instant when reduced motion is requested.">
            <label className="mb-4 flex items-center gap-3 text-sm">
              <span className="text-muted">Duration</span>
              <input type="range" min={150} max={1500} step={50} value={duration} onChange={(event) => setDuration(Number(event.target.value))} className="accent-[var(--accent)]" />
              <span className="font-mono text-xs">{duration}ms</span>
            </label>
            <div className="grid gap-3 lg:grid-cols-3">
              {easingTokens.map((easing) => (
                <EasingDemo key={easing.variable} easing={easing} duration={duration} />
              ))}
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {durationTokens.map((token) => (
                <li key={token.variable} className="rounded-lg border border-border bg-surface p-3">
                  <p className="flex items-baseline justify-between text-sm font-medium">
                    {token.name} <span className="font-mono text-xs text-subtle">{values[token.variable]}</span>
                  </p>
                  <CopyToken text={token.variable} />
                  <p className="mt-1 text-xs text-muted">{token.usage}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="accessibility" title="Accessibility & contrast" description="Every text pairing is checked against WCAG 2.2 AA (4.5:1 for body text, 3:1 for large text and UI). Try any pair below; ratios update with theme and accent.">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {contrastPairs.map(([label, fg, bg]) => {
                  const pairRatio = contrastRatio(values[fg] ?? '', values[bg] ?? '')
                  const grade = pairRatio ? contrastGrade(pairRatio) : null
                  return (
                    <li key={label} className="flex items-center gap-3 px-4 py-3">
                      <span className="grid h-9 w-14 shrink-0 place-items-center rounded-md border border-border text-sm font-semibold" style={{ color: `var(${fg})`, background: `var(${bg})` }}>
                        Aa
                      </span>
                      <span className="flex-1 text-sm">{label}</span>
                      <span className="font-mono text-xs text-muted tabular">{pairRatio ? `${pairRatio.toFixed(2)}:1` : '–'}</span>
                      {grade && <Badge tone={grade === 'Fail' ? 'danger' : grade === 'AA Large' ? 'warning' : 'success'}>{grade}</Badge>}
                    </li>
                  )
                })}
              </ul>
              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-sm font-semibold">Check a pair</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[
                    { label: 'Text', value: pairA, set: setPairA },
                    { label: 'Background', value: pairB, set: setPairB },
                  ].map((field) => (
                    <label key={field.label} className="flex flex-col gap-1 text-xs text-muted">
                      {field.label}
                      <select value={field.value} onChange={(event) => field.set(event.target.value)} className="h-8 rounded-md border border-border bg-surface px-2 text-sm text-fg">
                        {[...surfaceTokens, ...textTokens, ...accentTokens].map((token) => (
                          <option key={token.variable} value={token.variable}>
                            {token.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <div className="mt-3 grid h-24 place-items-center rounded-md border border-border text-lg font-semibold" style={{ color: `var(${pairA})`, background: `var(${pairB})` }}>
                  The quick brown fox
                </div>
                <p className="mt-3 flex items-center justify-between text-sm" aria-live="polite">
                  <span className="font-mono tabular">{ratio ? `${ratio.toFixed(2)}:1` : '–'}</span>
                  {ratio && <Badge tone={contrastGrade(ratio) === 'Fail' ? 'danger' : 'success'}>{contrastGrade(ratio)}</Badge>}
                </p>
              </div>
            </div>
            <ul className="mt-6 grid gap-3 text-sm text-muted sm:grid-cols-2">
              {[
                'Focus rings are 2px, offset, and use the accent ring colour; they appear for keyboard users only.',
                'Interactive targets are at least 24×24px (WCAG 2.5.8), and 32–44px for primary controls.',
                'Motion respects prefers-reduced-motion, with an in-app override in Settings.',
                'Dialogs trap focus, restore it on close and are dismissible with Esc.',
              ].map((tip) => (
                <li key={tip} className="flex gap-2.5 rounded-lg border border-border bg-surface p-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  {tip}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="tokens" title="Design tokens" description="CSS custom properties are the single source of truth. Tailwind maps utilities to them (bg-surface, text-muted, rounded-lg), so themes switch without re-rendering a single component.">
            <div className="overflow-hidden rounded-lg border border-border bg-surface">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <span className="text-sm font-medium">Current theme tokens</span>
                <button type="button" onClick={() => void copyCss(exportCss)} className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted hover:bg-surface-2 hover:text-fg">
                  {cssCopied ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                  {cssCopied ? 'Copied' : 'Copy as CSS'}
                </button>
              </div>
              <div className="scrollbar-thin max-h-96 overflow-auto">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-surface-2 text-xs text-subtle">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-medium">Token</th>
                      <th scope="col" className="px-4 py-2 font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {allVariables.map((name) => (
                      <tr key={name}>
                        <td className="px-4 py-2"><CopyToken text={name} /></td>
                        <td className="px-4 py-2 font-mono text-xs text-muted">
                          <span className="flex items-center gap-2">
                            {/^#/.test(values[name] ?? '') && <span className="size-3 rounded-xs border border-border" style={{ background: values[name] }} />}
                            <span className="truncate">{values[name]}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </Page>
  )
}
