import { Link } from 'react-router'
import { Heart } from 'lucide-react'
import { getEntries } from '@/registry'
import { pluralise } from '@/lib/format'
import { useLibrary } from '@/providers/LibraryProvider'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { ComponentGrid } from '@/components/gallery/ComponentGrid'

export default function FavouritesPage() {
  useDocumentTitle('Favourites')
  const { favourites } = useLibrary()
  const { preferences } = usePreferences()
  const entries = getEntries(favourites)

  return (
    <Page>
      <PageHeader
        eyebrow={entries.length ? pluralise(entries.length, 'saved component') : 'Your library'}
        title="Favourites"
        description="Saved on this device. Press F on any component page to save it quickly."
      />
      {entries.length > 0 ? (
        <ComponentGrid entries={entries} view={preferences.galleryView} />
      ) : (
        <EmptyState
          icon={Heart}
          title="No favourites yet"
          description="Tap the heart on any component to keep it here for later. Favourites are stored locally, so they stay private to this browser."
          action={
            <Button asChild variant="primary">
              <Link to="/featured">Explore featured components</Link>
            </Button>
          }
        />
      )}
    </Page>
  )
}
