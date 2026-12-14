# Benjo UI — an interactive UI/UX gallery

Benjo UI is a gallery and playground of production-minded interface components and UX
patterns. Every entry is a live, working component: you can filter and search the
library, open a component to see its variants, states, source, usage notes and
accessibility guidance, and tune supported components in the Interactive Playground.

It takes cues from Mobbin, Linear, shadcn/ui and Dribbble, but keeps its own
identity: a neutral palette, one chosen accent, Geist type, generous whitespace and
quiet borders.

## Features

- **55 live components** across 10 categories: navigation, forms, buttons, feedback,
  data, eCommerce, content, overlays, creative and full UX journeys (sign-up,
  checkout, password recovery, notification preferences).
- **Gallery** with search, category pills, complexity and interaction filters,
  sorting (popular, newest, A–Z, complexity), grid and list views. Filters live in the URL, so a
  filtered view can be shared.
- **Component pages** with Preview, Code, Usage and Accessibility tabs; viewport
  presets and a drag-to-resize stage; light/dark preview backgrounds; full-screen
  mode; props panel; variants; a states grid; best practices and related components.
- **Interactive Playground** for colours, type, spacing, radius, borders, shadows,
  motion duration and easing, states and content, with reset, generated JSX you can
  copy, and per-component saved settings.
- **Design Foundations**: colour (with live contrast ratios), typography, spacing,
  elevation, radius, icons, breakpoints, motion and the full token list.
- **Command palette** (`⌘K` / `Ctrl K`), keyboard shortcuts (`?` lists them),
  collapsible sidebar, mobile drawer.
- **Preferences** saved locally: light/dark/system theme, five accents, reduced
  motion, live card previews, code wrapping. Favourites and recently viewed
  components are saved too, and can be cleared or reset in Settings.
- **Accessibility** aimed at WCAG 2.2 AA: semantic landmarks, visible focus rings,
  keyboard support on every interactive demo, `prefers-reduced-motion` respected, and
  targets of at least 24px.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | React 19 with strict TypeScript |
| Build | Vite 8 |
| Routing | React Router 8 (data router, lazy routes) |
| Styling | Tailwind CSS 4 on top of CSS custom-property tokens |
| Motion | Motion (`motion/react`) |
| Primitives | Radix UI (`radix-ui`) for dialogs, tabs, menus, tooltips, switches |
| Icons | Lucide |
| Persistence | `localStorage` (keys are prefixed `benjo:`) |

The brief mentioned "React/Next.js". Benjo UI is a fully client-side app with no server
data, so it uses Vite with React Router instead of Next.js. That keeps the
dependency list short and the dev server fast. The registry and pages have no
Vite-specific coupling other than the `?raw` source imports, so moving to Next.js
later is possible.

## Getting started

Requires Node 20 or newer.

```bash
npm install
npm run dev        # start the dev server at http://localhost:5173
npm run typecheck  # tsc -b, no emit
npm run build      # typecheck, then a production build into dist/
npm run preview    # serve the production build locally
```

Because routing is client-side, a static host must rewrite unknown paths to
`index.html` (for example a `_redirects` rule on Netlify or `rewrites` on Vercel).
For a host without rewrites, `npm run build:static` builds into `dist-static/`
with hash routing (`#/components/…`) and relative asset paths.

## Project structure

```
src/
  App.tsx                 Router and provider tree; every page is a lazy route
  main.tsx                Entry point
  config/                 Site navigation, preferences defaults, foundation metadata
  types/registry.ts       Types for entries, controls, presets, collections
  registry/
    define.ts             defineComponent<P>() — type-checked entry helper
    categories.ts         The 10 categories (label, icon, description)
    collections.ts        Curated collections
    entries/*.ts          One file of entries per category
    index.ts              The registry, lookups, search, featured/popular/recent
  demos/<category>/*.tsx  The components themselves (one file each)
  components/
    ui/                   App-level primitives: Button, Select, Slider, Tabs…
    layout/               AppShell, sidebar, command palette, shortcuts dialog
    preview/              LiveDemo, PreviewStage, PropsPanel, FitPreview
    gallery/              Cards, grid, toolbar, filters, collection cards
  pages/                  One file per route
  providers/              Preferences, library (favourites/recent), toasts
  hooks/                  localStorage, media queries, hotkeys, copy, in-view
  lib/                    Search ranking, filters, code generation, colour maths
  styles/
    tokens.css            Design tokens for light, dark and each accent
    index.css             Tailwind theme mapping, base styles, keyframes
```

## Architecture

### The registry

Everything the app shows comes from one typed registry in `src/registry`. An entry
describes a component: its metadata (category, tags, complexity, interactions,
popularity, date added), how to load it, its default props, playground controls,
variants, states, usage examples, best practices, accessibility notes and related
entries.

`defineComponent<P>()` type-checks an entry against the demo's own props interface:
a control whose `key` is not a prop, or a select option that is not a valid value,
is a compile error. The entry is then stored in a uniform shape, so the gallery,
search, filters and pages can treat every component the same way.

### Code splitting

- Every page is a lazy route.
- Every demo is loaded with `React.lazy` through its entry's `load()`, and only when
  its card scrolls into view.
- The Code tab loads the demo's source through a `?raw` import, so source text is
  never in the main bundle.
- React, Motion and Radix are split into long-lived vendor chunks
  (`vite.config.ts`).

### Previews

`LiveDemo` renders a demo inside a Suspense boundary and an error boundary, in its
own `data-theme` scope, so a preview can be dark while the app is light. Demos lay
themselves out with container queries rather than viewport breakpoints, which is
why the viewport presets on a component page work. Gallery cards use `FitPreview`,
which renders a demo at a comfortable virtual width and scales it down to fit the
card.

### Design tokens

Tokens are CSS custom properties in `src/styles/tokens.css`:

- `[data-theme="light"]` and `[data-theme="dark"]` define surfaces, text, borders,
  shadows and status colours.
- `[data-accent="…"]` defines the accent scale (Ember, Cobalt, Jade, Violet,
  Graphite), with separate values per theme.
- `src/styles/index.css` maps them to Tailwind utilities with `@theme inline`, so you
  write `bg-surface`, `text-muted`, `border-border` or `bg-accent` and the value
  follows the theme and accent.

Use semantic token classes, not raw palette colours and not the `dark:` variant: the
theme is a data attribute, and previews can set their own.

### Preferences and state

`PreferencesProvider` owns theme, accent and motion, and writes `data-theme`,
`data-accent` and `data-motion` on `<html>`. A small inline script in `index.html`
applies the saved theme before first paint to avoid a flash. `LibraryProvider` owns
favourites and recently viewed components. All persisted state goes through
`useLocalStorage`, under keys prefixed `benjo:`.

## Adding a component

1. **Write the demo** in `src/demos/<category>/MyThing.tsx`. Export the component as
   the default export and its props interface by name:

   ```tsx
   export interface MyThingProps {
     label: string
     tone: 'neutral' | 'accent'
     radius: number
   }

   export default function MyThing({ label, tone, radius }: MyThingProps) {
     return <div className="@container …">…</div>
   }
   ```

   Keep it self-contained, use token classes, support the keyboard, and use
   container queries (`@sm:`, `@md:`) for responsive layout.

2. **Register it** in `src/registry/entries/<category>.ts`:

   ```ts
   import type { MyThingProps } from '@/demos/content/MyThing'

   defineComponent<MyThingProps>({
     id: 'my-thing',
     name: 'My Thing',
     componentName: 'MyThing',
     description: 'One sentence on what it is and when to use it.',
     category: 'content',
     tags: ['example'],
     complexity: 'basic',             // basic | intermediate | advanced
     interactions: ['click'],
     addedAt: '2026-12-14',
     popularity: 50,                  // 0–100, used for sorting
     playground: true,                // optional: show it in the Playground
     load: () => import('@/demos/content/MyThing'),
     source: () => import('@/demos/content/MyThing?raw'),
     defaultProps: { label: 'Hello', tone: 'accent', radius: 8 },
     controls: [
       { key: 'label', label: 'Label', type: 'text' },
       { key: 'tone', label: 'Tone', type: 'select', options: ['neutral', 'accent'] },
       { key: 'radius', label: 'Radius', type: 'range', min: 0, max: 24, unit: 'px' },
     ],
     variants: [{ name: 'Neutral', props: { tone: 'neutral' } }],
     states: [{ name: 'default', props: {} }],
     usage: [{ title: 'Basic', code: `<MyThing label="Hello" />` }],
     bestPractices: ['…'],
     accessibility: { notes: ['…'], keyboard: [{ keys: 'Tab', action: 'Focus' }] },
     related: ['some-other-id'],
   })
   ```

   Optional `preview` settings control the stage height, padding, alignment and
   card scale.

3. **Run `npm run typecheck`.** It catches control keys and option values that don't
   match the props. The component then appears in the gallery, search, its
   category, the command palette and (if enabled) the playground with no other
   changes.

To add it to a curated collection, add its id to `src/registry/collections.ts`.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `⌘K` / `Ctrl K` or `/` | Open search |
| `[` | Collapse or expand the sidebar |
| `T` | Toggle light and dark theme |
| `F` | Favourite the current component (on a component page) |
| `?` | Show all shortcuts |
