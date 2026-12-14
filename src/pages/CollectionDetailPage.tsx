import { Link, useParams } from 'react-router'
import { ChevronLeft, FolderX } from 'lucide-react'
import { getEntries } from '@/registry'
import { getCollection } from '@/registry/collections'
import { pluralise } from '@/lib/format'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { ComponentGrid } from '@/components/gallery/ComponentGrid'

export default function CollectionDetailPage() {
  const { id } = useParams()
  const collection = getCollection(id)
  const { preferences } = usePreferences()
  useDocumentTitle(collection?.name ?? 'Collection not found')

  if (!collection) {
    return (
      <Page>
        <EmptyState
          icon={FolderX}
          title="Collection not found"
          description="This collection may have been renamed or retired."
          action={
            <Button asChild variant="primary">
              <Link to="/collections">See all collections</Link>
            </Button>
          }
        />
      </Page>
    )
  }

  const entries = getEntries(collection.items)
  return (
    <Page>
      <Link to="/collections" className="mb-4 inline-flex items-center gap-1 rounded-sm text-sm text-subtle hover:text-fg">
        <ChevronLeft className="size-4" aria-hidden /> Collections
      </Link>
      <PageHeader eyebrow={`Collection · ${pluralise(entries.length, 'component')}`} title={collection.name} description={collection.description} />
      <ComponentGrid entries={entries} view={preferences.galleryView} />
    </Page>
  )
}
