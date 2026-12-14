import { Link } from 'react-router'
import { Dialog } from 'radix-ui'
import { ArrowUpRight, X } from 'lucide-react'
import type { AnyComponentEntry } from '@/types/registry'
import { categoryById } from '@/registry/categories'
import { LiveDemo } from '@/components/preview/LiveDemo'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { FavouriteButton } from './FavouriteButton'

interface ExpandPreviewDialogProps {
  entry: AnyComponentEntry
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** A larger, focused look at a component without leaving the gallery. */
export function ExpandPreviewDialog({ entry, open, onOpenChange }: ExpandPreviewDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-[overlay-in_180ms_ease-out]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xl data-[state=open]:animate-[dialog-in_220ms_var(--ease-out)]">
          <div className="flex items-center gap-3 border-b border-border py-2.5 pr-2.5 pl-5">
            <div className="min-w-0">
              <Dialog.Title className="truncate text-base font-semibold">{entry.name}</Dialog.Title>
              <Dialog.Description className="truncate text-xs text-muted">
                {categoryById[entry.category].name} · {entry.description}
              </Dialog.Description>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-1">
              <FavouriteButton id={entry.id} name={entry.name} size="md" />
              <Button asChild variant="primary" size="sm" className="max-sm:hidden">
                <Link to={`/components/${entry.id}`}>
                  Open details <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
              </Button>
              <Dialog.Close asChild>
                <IconButton label="Close preview" tooltip={false}>
                  <X />
                </IconButton>
              </Dialog.Close>
            </div>
          </div>
          <div className="canvas-dots min-h-[420px] flex-1 overflow-auto p-6 sm:p-10">
            <LiveDemo entry={entry} />
          </div>
          <div className="flex items-center gap-2 border-t border-border px-5 py-3 sm:hidden">
            <Button asChild variant="primary" size="sm" className="w-full">
              <Link to={`/components/${entry.id}`}>Open details</Link>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
