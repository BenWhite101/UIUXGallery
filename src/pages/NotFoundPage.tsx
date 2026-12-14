import { Link } from 'react-router'
import { Compass } from 'lucide-react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Page } from '@/components/layout/Page'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <Page>
      <EmptyState
        icon={Compass}
        title="This page doesn’t exist"
        description="The link may be out of date. Search with Ctrl/⌘ K, or head back to the overview."
        action={
          <div className="flex gap-2">
            <Button asChild variant="primary">
              <Link to="/">Back to overview</Link>
            </Button>
            <Button asChild>
              <Link to="/components">Browse components</Link>
            </Button>
          </div>
        }
      />
    </Page>
  )
}
