import { useEffect } from 'react'
import { site } from '@/config/navigation'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name} · UI/UX Gallery`
  }, [title])
}
