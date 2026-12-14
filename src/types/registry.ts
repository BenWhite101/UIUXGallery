import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'

/* ------------------------------------------------------------------------- */
/* Taxonomy                                                                  */
/* ------------------------------------------------------------------------- */

export type CategoryId =
  | 'navigation'
  | 'forms'
  | 'buttons'
  | 'feedback'
  | 'data'
  | 'ecommerce'
  | 'content'
  | 'overlays'
  | 'creative'
  | 'patterns'

export interface Category {
  id: CategoryId
  name: string
  /** One-line description used in category tiles and page headers. */
  description: string
  icon: LucideIcon
}

export type Complexity = 'basic' | 'intermediate' | 'advanced'

export type InteractionType = 'click' | 'hover' | 'keyboard' | 'input' | 'drag' | 'gesture' | 'scroll' | 'cursor'

export type StateName = 'default' | 'hover' | 'focus' | 'active' | 'disabled' | 'loading' | 'success' | 'error' | 'empty'

/* ------------------------------------------------------------------------- */
/* Controls: typed, declarative props editor                                 */
/* ------------------------------------------------------------------------- */

/** Values a control can produce. */
export type ControlValue = string | number | boolean

type KeysOfType<P, V> = { [K in keyof P]-?: NonNullable<P[K]> extends V ? K : never }[keyof P] & string

interface ControlBase<K extends string> {
  key: K
  label: string
  description?: string
  /** Group heading in the props panel, e.g. "Appearance", "Content", "Motion". */
  group?: string
}

export type SelectControl<P> = ControlBase<KeysOfType<P, string>> & {
  type: 'select'
  options: readonly string[]
}

export type BooleanControl<P> = ControlBase<KeysOfType<P, boolean>> & { type: 'boolean' }

export type RangeControl<P> = ControlBase<KeysOfType<P, number>> & {
  type: 'range'
  min: number
  max: number
  step?: number
  unit?: string
}

export type TextControl<P> = ControlBase<KeysOfType<P, string>> & { type: 'text'; multiline?: boolean }

export type ColorControl<P> = ControlBase<KeysOfType<P, string>> & { type: 'color'; swatches?: readonly string[] }

export type Control<P> = SelectControl<P> | BooleanControl<P> | RangeControl<P> | TextControl<P> | ColorControl<P>

/* ------------------------------------------------------------------------- */
/* Component entries                                                         */
/* ------------------------------------------------------------------------- */

export interface Preset<P> {
  name: string
  description?: string
  props: Partial<P>
}

export interface StatePreset<P> {
  name: StateName
  props: Partial<P>
}

export interface UsageExample {
  title: string
  description?: string
  code: string
}

export interface AccessibilityInfo {
  /** Short statements describing how the component meets WCAG 2.2 AA. */
  notes: string[]
  keyboard?: { keys: string; action: string }[]
  /** Relevant ARIA roles / attributes in use. */
  aria?: string[]
}

export interface PreviewConfig {
  /** Minimum preview height in px for detail pages (default 420). */
  height?: number
  /** Maximum scale for the card thumbnail (default 1). Previews also shrink automatically to fit. */
  cardScale?: number
  padding?: 'none' | 'sm' | 'md' | 'lg'
  align?: 'center' | 'start' | 'stretch'
  canvas?: 'dots' | 'plain'
}

export interface ComponentEntry<P extends object = Record<string, unknown>> {
  /** URL-safe, unique id. Used for routing and favourites. */
  id: string
  name: string
  /** Name used for generated JSX in the playground and copy actions. */
  componentName: string
  description: string
  category: CategoryId
  tags: string[]
  complexity: Complexity
  interactions: InteractionType[]
  /** ISO date the entry was added to the gallery. */
  addedAt: string
  /** 0–100, curated popularity signal used for sorting. */
  popularity: number
  featured?: boolean
  /** Enables the component in the Interactive Playground. */
  playground?: boolean

  /** Lazy-loaded demo implementation. */
  load: () => Promise<{ default: ComponentType<P> }>
  /** Lazy-loaded raw source of the demo file, shown in the Code tab. */
  source: () => Promise<{ default: string }>

  defaultProps: P
  controls?: Control<P>[]
  variants?: Preset<P>[]
  states?: StatePreset<P>[]
  /** Props used for the gallery card thumbnail. */
  cardProps?: Partial<P>

  usage: UsageExample[]
  bestPractices: string[]
  accessibility: AccessibilityInfo
  related?: string[]
  preview?: PreviewConfig
}

/** Registry entries are stored type-erased; `defineComponent` checks them at the definition site. */
export type AnyComponentEntry = ComponentEntry<Record<string, ControlValue | undefined>>

export interface Collection {
  id: string
  name: string
  description: string
  /** Component ids, in display order. */
  items: string[]
  /** Accent hue used for the collection's cover. */
  tone: 'ember' | 'cobalt' | 'jade' | 'violet' | 'graphite' | 'sand'
}
