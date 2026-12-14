import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { RECENT_LIMIT } from '@/config/preferences'
import { useLocalStorage } from '@/hooks/useLocalStorage'

interface RecentItem {
  id: string
  viewedAt: string
}

interface LibraryContextValue {
  favourites: string[]
  isFavourite: (id: string) => boolean
  toggleFavourite: (id: string) => void
  recent: RecentItem[]
  recordView: (id: string) => void
  clearRecent: () => void
  clearFavourites: () => void
  restoreFavourites: (ids: string[]) => void
}

const LibraryContext = createContext<LibraryContextValue | null>(null)

/** Favourites and recently viewed components, persisted locally. */
export function LibraryProvider({ children }: { children: ReactNode }) {
  const [favourites, setFavourites] = useLocalStorage<string[]>('favourites', [])
  const [recent, setRecent] = useLocalStorage<RecentItem[]>('recent', [])

  const favouriteSet = useMemo(() => new Set(favourites), [favourites])

  const toggleFavourite = useCallback(
    (id: string) =>
      setFavourites((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [id, ...previous])),
    [setFavourites],
  )

  const recordView = useCallback(
    (id: string) =>
      setRecent((previous) =>
        [{ id, viewedAt: new Date().toISOString() }, ...previous.filter((item) => item.id !== id)].slice(0, RECENT_LIMIT),
      ),
    [setRecent],
  )

  const value = useMemo<LibraryContextValue>(
    () => ({
      favourites,
      isFavourite: (id) => favouriteSet.has(id),
      toggleFavourite,
      recent,
      recordView,
      clearRecent: () => setRecent([]),
      clearFavourites: () => setFavourites([]),
      restoreFavourites: (ids) => setFavourites(ids),
    }),
    [favourites, favouriteSet, toggleFavourite, recent, recordView, setRecent, setFavourites],
  )

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
}

export function useLibrary(): LibraryContextValue {
  const context = useContext(LibraryContext)
  if (!context) throw new Error('useLibrary must be used inside <LibraryProvider>')
  return context
}
