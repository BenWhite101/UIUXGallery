import { featured } from '@/registry'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { ComponentGrid } from '@/components/gallery/ComponentGrid'

export default function FeaturedPage() {
  useDocumentTitle('Featured')
  const { preferences } = usePreferences()
  return (
    <Page>
      <PageHeader
        eyebrow="Editor’s picks"
        title="Featured"
        description="Components with an idea worth stealing: a detail, a behaviour or a piece of craft that lifts the whole experience."
      />
      <ComponentGrid entries={featured} view={preferences.galleryView} />
    </Page>
  )
}
