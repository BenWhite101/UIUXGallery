import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import { Kbd } from '@/components/ui/Kbd'
import { modKeyLabel } from '@/hooks/useHotkey'

export const shortcuts: { keys: string[]; action: string }[] = [
  { keys: [modKeyLabel, 'K'], action: 'Open search and command palette' },
  { keys: ['/'], action: 'Open search' },
  { keys: ['['], action: 'Collapse or expand the sidebar' },
  { keys: ['T'], action: 'Toggle light and dark theme' },
  { keys: ['F'], action: 'Favourite the open component' },
  { keys: ['?'], action: 'Show keyboard shortcuts' },
  { keys: ['Esc'], action: 'Close dialogs, drawers and full-screen previews' },
]

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-[overlay-in_160ms_ease-out]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-surface p-5 shadow-xl data-[state=open]:animate-[dialog-in_200ms_var(--ease-out)]">
          <div className="flex items-start justify-between">
            <div>
              <Dialog.Title className="text-base font-semibold">Keyboard shortcuts</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted">Move around Benjo UI without the mouse.</Dialog.Description>
            </div>
            <Dialog.Close className="-mt-1 -mr-1 grid size-8 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg" aria-label="Close">
              <X className="size-4" aria-hidden />
            </Dialog.Close>
          </div>
          <dl className="mt-4 divide-y divide-border">
            {shortcuts.map((shortcut) => (
              <div key={shortcut.action} className="flex items-center justify-between py-2.5 text-sm">
                <dt className="text-muted">{shortcut.action}</dt>
                <dd className="flex gap-1">
                  {shortcut.keys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
