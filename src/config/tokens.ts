/**
 * Token metadata for the Design Foundations page. Values are NOT duplicated here:
 * the page reads them live from CSS custom properties (src/styles/tokens.css),
 * so documentation can never drift from what the UI actually uses.
 */
export interface TokenMeta {
  name: string
  variable: string
  usage: string
}

export const surfaceTokens: TokenMeta[] = [
  { name: 'Background', variable: '--bg', usage: 'App canvas behind everything' },
  { name: 'Surface', variable: '--surface', usage: 'Cards, panels, inputs' },
  { name: 'Surface 2', variable: '--surface-2', usage: 'Hover fills, secondary panels' },
  { name: 'Surface 3', variable: '--surface-3', usage: 'Tracks, skeletons, pressed states' },
  { name: 'Border', variable: '--border', usage: 'Default dividers and outlines' },
  { name: 'Border strong', variable: '--border-strong', usage: 'Hover outlines, input focus' },
]

export const textTokens: TokenMeta[] = [
  { name: 'Foreground', variable: '--fg', usage: 'Primary text and icons' },
  { name: 'Muted', variable: '--fg-muted', usage: 'Secondary text, descriptions' },
  { name: 'Subtle', variable: '--fg-subtle', usage: 'Metadata, placeholders, captions' },
]

export const accentTokens: TokenMeta[] = [
  { name: 'Accent', variable: '--accent', usage: 'Primary actions, selection' },
  { name: 'Accent hover', variable: '--accent-hover', usage: 'Hover/pressed for accent fills' },
  { name: 'Accent soft', variable: '--accent-soft', usage: 'Tinted backgrounds, badges' },
  { name: 'Accent text', variable: '--accent-text', usage: 'Accent-coloured text on surfaces' },
  { name: 'Focus ring', variable: '--ring', usage: 'Keyboard focus indicator' },
]

export const semanticTokens: { name: string; solid: string; soft: string; usage: string }[] = [
  { name: 'Success', solid: '--success', soft: '--success-soft', usage: 'Completion, valid input, positive change' },
  { name: 'Warning', solid: '--warning', soft: '--warning-soft', usage: 'Needs attention but not blocking' },
  { name: 'Danger', solid: '--danger', soft: '--danger-soft', usage: 'Errors and destructive actions' },
  { name: 'Info', solid: '--info', soft: '--info-soft', usage: 'Neutral guidance and tips' },
]

export const typeScale: { name: string; className: string; size: string; usage: string; weight: string }[] = [
  { name: 'Display', className: 'text-4xl font-semibold tracking-[-0.03em]', size: '40 / 46', usage: 'Rare, one per page at most', weight: '600' },
  { name: 'Title 1', className: 'text-3xl font-semibold tracking-[-0.02em]', size: '32 / 38', usage: 'Component page titles', weight: '600' },
  { name: 'Title 2', className: 'text-2xl font-semibold tracking-[-0.02em]', size: '24 / 32', usage: 'Page headers', weight: '600' },
  { name: 'Title 3', className: 'text-xl font-semibold tracking-[-0.01em]', size: '20 / 28', usage: 'Section headers', weight: '600' },
  { name: 'Body large', className: 'text-lg', size: '17 / 26', usage: 'Lead paragraphs', weight: '400' },
  { name: 'Body', className: 'text-base', size: '15 / 24', usage: 'Default reading text', weight: '400' },
  { name: 'UI', className: 'text-sm font-medium', size: '13 / 20', usage: 'Buttons, inputs, navigation', weight: '500' },
  { name: 'Caption', className: 'text-xs', size: '12 / 18', usage: 'Metadata, helper text', weight: '400' },
  { name: 'Micro', className: 'text-2xs font-medium uppercase tracking-wide', size: '11 / 16', usage: 'Overlines, badges', weight: '500' },
]

export const spacingScale = [1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24]

export const radiusTokens = ['--radius-xs', '--radius-sm', '--radius-md', '--radius-lg', '--radius-xl', '--radius-2xl']

export const shadowTokens: TokenMeta[] = [
  { name: 'xs', variable: '--shadow-xs', usage: 'Inputs and resting buttons' },
  { name: 'sm', variable: '--shadow-sm', usage: 'Raised controls, segmented thumbs' },
  { name: 'md', variable: '--shadow-md', usage: 'Hovered cards, popovers' },
  { name: 'lg', variable: '--shadow-lg', usage: 'Menus, toasts' },
  { name: 'xl', variable: '--shadow-xl', usage: 'Dialogs and command palette' },
]

export const easingTokens: { name: string; variable: string; value: [number, number, number, number]; usage: string }[] = [
  { name: 'Ease out', variable: '--ease-out', value: [0.22, 1, 0.36, 1], usage: 'Entering elements, most UI transitions' },
  { name: 'Ease in-out', variable: '--ease-in-out', value: [0.65, 0, 0.35, 1], usage: 'Elements moving on screen' },
  { name: 'Emphasized', variable: '--ease-emphasized', value: [0.2, 0, 0, 1], usage: 'Large surfaces: sheets, drawers' },
]

export const durationTokens: TokenMeta[] = [
  { name: 'Instant', variable: '--duration-instant', usage: 'Colour changes, toggles' },
  { name: 'Fast', variable: '--duration-fast', usage: 'Hover, small movements' },
  { name: 'Base', variable: '--duration-base', usage: 'Popovers, tabs, accordions' },
  { name: 'Slow', variable: '--duration-slow', usage: 'Sheets, page-level transitions' },
]

export const breakpoints: { name: string; min: number; usage: string }[] = [
  { name: 'sm', min: 640, usage: 'Large phones, landscape' },
  { name: 'md', min: 768, usage: 'Tablets portrait' },
  { name: 'lg', min: 1024, usage: 'Sidebar becomes persistent' },
  { name: 'xl', min: 1280, usage: 'Laptops; props panel docks beside preview' },
  { name: '2xl', min: 1536, usage: 'Desktop displays' },
  { name: '3xl', min: 1792, usage: 'Ultra-wide: four-column gallery' },
]
