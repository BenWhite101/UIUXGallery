import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { motion, useDragControls, type PanInfo } from 'motion/react'
import { Copy, Link2, Mail, MessageCircle } from 'lucide-react'

export interface BottomSheetProps {
  /** Drag distance (px) that dismisses the sheet. */
  threshold?: number
  showHandle?: boolean
}

const actions = [
  { label: 'Copy link', icon: Link2 },
  { label: 'Message', icon: MessageCircle },
  { label: 'Email', icon: Mail },
  { label: 'Duplicate', icon: Copy },
]

/**
 * A mobile bottom sheet that can be dragged down to dismiss, with velocity-aware
 * release. Esc, the scrim and a Close button all work too, so dragging is never required.
 */
export default function BottomSheet({ threshold = 120, showHandle = true }: BottomSheetProps) {
  const [open, setOpen] = useState(false)
  const controls = useDragControls()

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > threshold || info.velocity.y > 600) setOpen(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="h-10 rounded-lg border border-border bg-surface px-4 text-sm font-medium shadow-xs hover:bg-surface-2">Share…</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-[overlay-in_200ms_ease-out]" />
        <Dialog.Content asChild aria-describedby={undefined}>
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', bounce: 0.1, duration: 0.45 }}
            drag="y"
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.8 }}
            onDragEnd={onDragEnd}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-md rounded-t-3xl border border-border bg-surface px-5 pt-2 pb-8 text-fg shadow-xl"
          >
            {showHandle && (
              <div onPointerDown={(event) => controls.start(event)} className="mx-auto flex h-6 w-24 cursor-grab touch-none items-center justify-center active:cursor-grabbing" aria-hidden>
                <span className="h-1.5 w-10 rounded-full bg-border-strong" />
              </div>
            )}
            <div onPointerDown={(event) => controls.start(event)} className="touch-none">
              <Dialog.Title className="mt-2 text-base font-semibold">Share “Q4 roadmap”</Dialog.Title>
              <p className="text-sm text-muted">Anyone with the link can view.</p>
            </div>
            <ul className="mt-5 grid grid-cols-4 gap-2">
              {actions.map((action) => (
                <li key={action.label}>
                  <button type="button" onClick={() => setOpen(false)} className="flex w-full flex-col items-center gap-2 rounded-xl p-2 text-xs text-muted hover:bg-surface-2 hover:text-fg">
                    <span className="grid size-12 place-items-center rounded-full bg-surface-2">
                      <action.icon className="size-5" aria-hidden />
                    </span>
                    {action.label}
                  </button>
                </li>
              ))}
            </ul>
            <Dialog.Close className="mt-5 h-11 w-full rounded-xl bg-surface-2 text-sm font-medium hover:bg-surface-3">Close</Dialog.Close>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
