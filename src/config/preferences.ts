export type ThemePreference = 'light' | 'dark' | 'system'
export type AccentName = 'ember' | 'cobalt' | 'jade' | 'violet' | 'graphite'
export type MotionPreference = 'system' | 'full' | 'reduced'
export type GalleryView = 'grid' | 'list'
export type SortKey = 'popular' | 'newest' | 'name' | 'complexity'
export type CodeWrap = 'wrap' | 'scroll'

export interface Preferences {
  theme: ThemePreference
  accent: AccentName
  motion: MotionPreference
  sidebarCollapsed: boolean
  galleryView: GalleryView
  gallerySort: SortKey
  codeWrap: CodeWrap
  /** Show interactive previews in gallery cards (off = lighter static thumbnails). */
  livePreviews: boolean
}

export const defaultPreferences: Preferences = {
  theme: 'system',
  accent: 'ember',
  motion: 'system',
  sidebarCollapsed: false,
  galleryView: 'grid',
  gallerySort: 'popular',
  codeWrap: 'scroll',
  livePreviews: true,
}

export const accents: { id: AccentName; name: string; swatch: string }[] = [
  { id: 'ember', name: 'Ember', swatch: '#d84f22' },
  { id: 'cobalt', name: 'Cobalt', swatch: '#2b54e0' },
  { id: 'jade', name: 'Jade', swatch: '#0f7a5f' },
  { id: 'violet', name: 'Violet', swatch: '#6a42e0' },
  { id: 'graphite', name: 'Graphite', swatch: '#3a3a3f' },
]

export const RECENT_LIMIT = 24
