import { useState } from 'react'
import { AlertDialog } from 'radix-ui'
import { TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ConfirmDialogProps {
  tone?: 'danger' | 'neutral'
  /** Require typing the resource name to confirm. */
  requireTyping?: boolean
  title?: string
}

/**
 * A destructive confirmation that names the consequence. Focus starts on Cancel,
 * and for high-stakes deletions the user types the name to enable the action.
 */
export default function ConfirmDialog({ tone = 'danger', requireTyping = true, title = 'Delete “Orbit redesign”?' }: ConfirmDialogProps) {
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const name = 'orbit-redesign'
  const ready = !requireTyping || typed === name

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog.Root onOpenChange={(open) => open && setTyped('')}>
        <AlertDialog.Trigger className={cn('h-10 rounded-lg px-4 text-sm font-medium shadow-xs', tone === 'danger' ? 'bg-danger text-danger-fg hover:brightness-110' : 'border border-border bg-surface hover:bg-surface-2')}>
          {tone === 'danger' ? 'Delete project' : 'Archive project'}
        </AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-[overlay-in_160ms_ease-out]" />
          <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 text-fg shadow-xl data-[state=open]:animate-[dialog-in_200ms_var(--ease-out)]">
            <div className="flex gap-4">
              <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-surface-2 text-muted')}>
                <TriangleAlert className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <AlertDialog.Title className="text-base font-semibold">{tone === 'danger' ? title : 'Archive “Orbit redesign”?'}</AlertDialog.Title>
                <AlertDialog.Description className="mt-1.5 text-sm text-muted">
                  {tone === 'danger' ? 'This permanently deletes 48 files, 12 prototypes and all comments. Collaborators lose access immediately. This can’t be undone.' : 'Archived projects are read-only and hidden from the dashboard. You can restore them at any time.'}
                </AlertDialog.Description>
              </div>
            </div>
            {requireTyping && tone === 'danger' && (
              <label className="mt-5 block text-sm">
                Type <code className="rounded-sm bg-surface-2 px-1 font-mono text-xs">{name}</code> to confirm
                <input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" spellCheck={false} className="mt-1.5 h-9 w-full rounded-md border border-border bg-surface px-2.5 font-mono text-sm outline-none focus:border-danger focus:ring-3 focus:ring-danger/20" />
              </label>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Cancel className="h-9 rounded-lg border border-border px-4 text-sm font-medium hover:bg-surface-2">Cancel</AlertDialog.Cancel>
              <AlertDialog.Action
                disabled={tone === 'danger' && !ready}
                onClick={() => setResult(tone === 'danger' ? 'Project deleted' : 'Project archived')}
                className={cn('h-9 rounded-lg px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50', tone === 'danger' ? 'bg-danger text-danger-fg' : 'bg-accent text-accent-fg')}
              >
                {tone === 'danger' ? 'Delete permanently' : 'Archive'}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <p role="status" className="h-4 text-xs text-muted">{result}</p>
    </div>
  )
}
