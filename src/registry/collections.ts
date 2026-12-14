import type { Collection } from '@/types/registry'

/**
 * Curated collections. Items reference registry ids; unknown ids are skipped,
 * so a collection can be drafted before every component exists.
 */
export const collections: Collection[] = [
  {
    id: 'checkout-essentials',
    name: 'Checkout essentials',
    description: 'Everything between “add to basket” and “order placed”, designed to reduce hesitation.',
    tone: 'ember',
    items: ['product-card', 'variant-selector', 'quantity-stepper', 'basket-drawer', 'delivery-selector', 'checkout-flow'],
  },
  {
    id: 'honest-feedback',
    name: 'Honest feedback',
    description: 'Components that tell people what is happening, what happened and what to do next.',
    tone: 'jade',
    items: ['loading-button', 'toast-stack', 'progress-indicators', 'skeleton-loader', 'empty-state', 'offline-banner'],
  },
  {
    id: 'keyboard-first',
    name: 'Keyboard first',
    description: 'Interfaces that power users can drive entirely from the keyboard.',
    tone: 'cobalt',
    items: ['command-palette', 'animated-tabs', 'otp-input', 'multi-select', 'data-table', 'context-menu'],
  },
  {
    id: 'motion-with-purpose',
    name: 'Motion with purpose',
    description: 'Animation used to explain change, not to decorate. Each respects reduced-motion settings.',
    tone: 'violet',
    items: ['dynamic-island', 'expanding-cards', 'magnetic-button', 'animated-text', 'reorder-list', 'creative-loaders'],
  },
  {
    id: 'forms-that-forgive',
    name: 'Forms that forgive',
    description: 'Inputs that validate kindly, accept messy input and never lose someone’s work.',
    tone: 'sand',
    items: ['inline-validation', 'password-strength', 'otp-input', 'file-upload', 'date-picker', 'signup-flow'],
  },
  {
    id: 'dashboard-kit',
    name: 'Dashboard kit',
    description: 'Dense information, made calm: tables, charts, KPIs and boards.',
    tone: 'graphite',
    items: ['kpi-card', 'bar-chart', 'data-table', 'activity-feed', 'kanban-board'],
  },
]

export const toneStyles: Record<Collection['tone'], { bg: string; fg: string }> = {
  ember: { bg: 'linear-gradient(135deg, #f6ddd2, #f1c6b4)', fg: '#7a2a10' },
  jade: { bg: 'linear-gradient(135deg, #d6efe5, #bfe4d5)', fg: '#0b5a46' },
  cobalt: { bg: 'linear-gradient(135deg, #dbe3fb, #c5d2f7)', fg: '#1c3a9e' },
  violet: { bg: 'linear-gradient(135deg, #e7e0fb, #d6cbf6)', fg: '#4a2aa8' },
  sand: { bg: 'linear-gradient(135deg, #f1ebdf, #e6dcc8)', fg: '#6b5428' },
  graphite: { bg: 'linear-gradient(135deg, #e7e7e9, #d5d5d9)', fg: '#27272a' },
}

export function getCollection(id: string | undefined) {
  return collections.find((collection) => collection.id === id)
}
