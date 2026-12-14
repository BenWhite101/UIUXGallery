import { collections } from '@/registry/collections'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { CollectionCard } from '@/components/gallery/CollectionCard'

export default function CollectionsPage() {
  useDocumentTitle('Collections')
  return (
    <Page>
      <PageHeader
        eyebrow="Curated"
        title="Collections"
        description="Hand-picked sets of components organised around a job to be done, so you can study how pieces work together."
      />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {collections.map((collection) => (
          <li key={collection.id}>
            <CollectionCard collection={collection} />
          </li>
        ))}
      </ul>
    </Page>
  )
}
