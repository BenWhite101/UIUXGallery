import {
  Compass,
  FormInput,
  MousePointerClick,
  BellRing,
  ChartColumn,
  ShoppingBag,
  LayoutTemplate,
  Layers2,
  Sparkles,
  Route,
} from 'lucide-react'
import type { Category, CategoryId, Complexity, InteractionType } from '@/types/registry'

export const categories: Category[] = [
  { id: 'navigation', name: 'Navigation', description: 'Wayfinding: bars, menus, tabs, breadcrumbs and command palettes.', icon: Compass },
  { id: 'forms', name: 'Forms & Inputs', description: 'Capturing information with clarity, validation and forgiveness.', icon: FormInput },
  { id: 'buttons', name: 'Buttons & Actions', description: 'Primary, contextual and confirmation actions with honest feedback.', icon: MousePointerClick },
  { id: 'feedback', name: 'Feedback & States', description: 'Toasts, progress, skeletons, empty and error states.', icon: BellRing },
  { id: 'data', name: 'Data & Dashboards', description: 'Tables, charts, KPIs, calendars and boards for dense information.', icon: ChartColumn },
  { id: 'ecommerce', name: 'eCommerce', description: 'Product discovery, variants, baskets and checkout details.', icon: ShoppingBag },
  { id: 'content', name: 'Content & Layout', description: 'Accordions, carousels, pricing, testimonials and editorial layouts.', icon: LayoutTemplate },
  { id: 'overlays', name: 'Overlays', description: 'Dialogs, drawers, sheets and menus with proper focus management.', icon: Layers2 },
  { id: 'creative', name: 'Creative Interactions', description: 'Experimental, purposeful motion and direct manipulation.', icon: Sparkles },
  { id: 'patterns', name: 'UX Patterns', description: 'Complete journeys where components work together.', icon: Route },
]

export const categoryById = Object.fromEntries(categories.map((category) => [category.id, category])) as Record<
  CategoryId,
  Category
>

export const complexityLabels: Record<Complexity, string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

export const complexityOrder: Record<Complexity, number> = { basic: 0, intermediate: 1, advanced: 2 }

export const interactionLabels: Record<InteractionType, string> = {
  click: 'Click / tap',
  hover: 'Hover',
  keyboard: 'Keyboard',
  input: 'Text input',
  drag: 'Drag',
  gesture: 'Gesture',
  scroll: 'Scroll',
  cursor: 'Cursor-aware',
}

export function isCategoryId(value: string | null | undefined): value is CategoryId {
  return categories.some((category) => category.id === value)
}
