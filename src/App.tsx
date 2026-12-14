import { lazy } from 'react'
import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router'
import { Tooltip } from 'radix-ui'
import { PreferencesProvider } from '@/providers/PreferencesProvider'
import { LibraryProvider } from '@/providers/LibraryProvider'
import { ToastProvider } from '@/providers/ToastProvider'
import { AppShell } from '@/components/layout/AppShell'
import { RouteError } from '@/pages/RouteError'

// Route-based code splitting: each page is its own chunk.
const HomePage = lazy(() => import('@/pages/HomePage'))
const GalleryPage = lazy(() => import('@/pages/GalleryPage'))
const RecentPage = lazy(() => import('@/pages/RecentPage'))
const FeaturedPage = lazy(() => import('@/pages/FeaturedPage'))
const CollectionsPage = lazy(() => import('@/pages/CollectionsPage'))
const CollectionDetailPage = lazy(() => import('@/pages/CollectionDetailPage'))
const FavouritesPage = lazy(() => import('@/pages/FavouritesPage'))
const ComponentPage = lazy(() => import('@/pages/ComponentPage'))
const PlaygroundPage = lazy(() => import('@/pages/PlaygroundPage'))
const FoundationsPage = lazy(() => import('@/pages/FoundationsPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

// Static hosts without SPA rewrites (e.g. a preview build) can opt into hash routing.
const createRouter = import.meta.env.VITE_ROUTER === 'hash' ? createHashRouter : createBrowserRouter

const router = createRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'components', element: <GalleryPage /> },
      { path: 'components/:id', element: <ComponentPage /> },
      { path: 'recent', element: <RecentPage /> },
      { path: 'featured', element: <FeaturedPage /> },
      { path: 'collections', element: <CollectionsPage /> },
      { path: 'collections/:id', element: <CollectionDetailPage /> },
      { path: 'favourites', element: <FavouritesPage /> },
      { path: 'playground', element: <PlaygroundPage /> },
      { path: 'playground/:id', element: <PlaygroundPage /> },
      { path: 'foundations', element: <FoundationsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function App() {
  return (
    <PreferencesProvider>
      <LibraryProvider>
        <ToastProvider>
          <Tooltip.Provider delayDuration={400} skipDelayDuration={150}>
            <RouterProvider router={router} />
          </Tooltip.Provider>
        </ToastProvider>
      </LibraryProvider>
    </PreferencesProvider>
  )
} 
