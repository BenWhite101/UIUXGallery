import {
  Blocks,
  Clock,
  Heart,
  LayoutDashboard,
  Library,
  Settings,
  SlidersHorizontal,
  Star,
  SwatchBook,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  /** Optional single-key shortcut shown in the command palette. */
  description: string
}

export const primaryNav: NavItem[] = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, description: 'Start here: featured, new and popular' },
  { label: 'All Components', to: '/components', icon: Blocks, description: 'Browse, filter and sort the full gallery' },
  { label: 'Recently Added', to: '/recent', icon: Clock, description: 'The newest additions to Benjo UI' },
  { label: 'Featured', to: '/featured', icon: Star, description: 'Editor’s picks worth studying closely' },
  { label: 'Collections', to: '/collections', icon: Library, description: 'Curated sets organised around a theme' },
  { label: 'Favourites', to: '/favourites', icon: Heart, description: 'Components you have saved' },
]

export const toolNav: NavItem[] = [
  { label: 'Interactive Playground', to: '/playground', icon: SlidersHorizontal, description: 'Customise components in real time' },
  { label: 'Design Foundations', to: '/foundations', icon: SwatchBook, description: 'Tokens, type, colour, spacing and motion' },
  { label: 'Settings', to: '/settings', icon: Settings, description: 'Theme, accent, motion and data' },
]

export const site = {
  name: 'Benjo UI',
  tagline: 'An interactive encyclopaedia of interface design',
  repository: 'https://github.com/BenWhite101/UIUXGallery',
}
