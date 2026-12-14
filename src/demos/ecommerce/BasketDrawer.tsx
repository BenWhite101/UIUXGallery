import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react'

export interface BasketDrawerProps {
  freeShippingThreshold?: number
  side?: 'right' | 'bottom'
}

interface Line {
  id: string
  name: string
  variant: string
  price: number
  qty: number
  tone: string
}

const initialLines: Line[] = [
  { id: 'mug', name: 'Arc Ceramic Mug', variant: 'Clay · 350ml', price: 32, qty: 2, tone: 'linear-gradient(160deg,#ead2c3,#8e5640)' },
  { id: 'throw', name: 'Wool Throw', variant: 'Moss · 130×170', price: 89, qty: 1, tone: 'linear-gradient(160deg,#dde7dc,#5f7a61)' },
]

/**
 * A basket drawer with free-delivery progress, inline quantity edits and an
 * honest total. Built on Radix Dialog for focus trapping and Esc to close.
 */
export default function BasketDrawer({ freeShippingThreshold = 200, side = 'right' }: BasketDrawerProps) {
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState(initialLines)
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0)
  const remaining = Math.max(0, freeShippingThreshold - subtotal)
  const count = lines.reduce((sum, line) => sum + line.qty, 0)
  const update = (id: string, delta: number) => setLines((list) => list.map((line) => (line.id === id ? { ...line, qty: line.qty + delta } : line)).filter((line) => line.qty > 0))

  const panel = side === 'right' ? 'inset-y-0 right-0 w-[min(400px,92vw)] data-[state=open]:animate-[sheet-in-right_320ms_var(--ease-emphasized)]' : 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl data-[state=open]:animate-[sheet-in-up_320ms_var(--ease-emphasized)]'

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="relative inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium shadow-xs hover:bg-surface-2">
        <ShoppingBag className="size-4" aria-hidden /> Basket
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-2xs font-semibold text-accent-fg">{count}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-[overlay-in_200ms_ease-out]" />
        <Dialog.Content className={`fixed z-50 flex flex-col border-border bg-surface text-fg shadow-xl ${panel}`}>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Dialog.Title className="text-base font-semibold">Your basket ({count})</Dialog.Title>
            <Dialog.Close aria-label="Close basket" className="grid size-8 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg">
              <X className="size-4" aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Review items, change quantities and check out.</Dialog.Description>
          <div className="border-b border-border px-5 py-3">
            <p className="flex items-center gap-2 text-xs text-muted" aria-live="polite">
              <Truck className="size-3.5" aria-hidden />
              {remaining > 0 ? <>Spend <strong className="text-fg">£{remaining}</strong> more for free delivery</> : <strong className="text-success">You’ve unlocked free delivery</strong>}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
              <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }} transition={{ type: 'spring', bounce: 0, duration: 0.5 }} />
            </div>
          </div>
          <ul className="flex-1 overflow-y-auto px-5">
            <AnimatePresence initial={false}>
              {lines.map((line) => (
                <motion.li key={line.id} layout exit={{ opacity: 0, x: 40 }} className="flex gap-3 border-b border-border py-4">
                  <div className="size-16 shrink-0 rounded-lg" style={{ background: line.tone }} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{line.name}</p>
                    <p className="text-xs text-muted">{line.variant}</p>
                    <div className="mt-2 inline-flex h-8 items-center rounded-md border border-border">
                      <button type="button" onClick={() => update(line.id, -1)} aria-label={line.qty === 1 ? `Remove ${line.name}` : `Decrease ${line.name}`} className="grid size-8 place-items-center text-muted hover:text-fg">
                        <Minus className="size-3.5" aria-hidden />
                      </button>
                      <span className="w-6 text-center text-sm tabular-nums" aria-label={`Quantity ${line.qty}`}>{line.qty}</span>
                      <button type="button" onClick={() => update(line.id, 1)} aria-label={`Increase ${line.name}`} className="grid size-8 place-items-center text-muted hover:text-fg">
                        <Plus className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-medium tabular-nums">£{line.price * line.qty}</p>
                </motion.li>
              ))}
            </AnimatePresence>
            {lines.length === 0 && (
              <li className="py-16 text-center">
                <p className="text-sm font-medium">Your basket is empty</p>
                <button type="button" onClick={() => setLines(initialLines)} className="mt-2 text-sm text-accent-text hover:underline">Restore demo items</button>
              </li>
            )}
          </ul>
          <div className="border-t border-border p-5">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted"><dt>Subtotal</dt><dd className="tabular-nums">£{subtotal.toFixed(2)}</dd></div>
              <div className="flex justify-between text-muted"><dt>Delivery</dt><dd>{remaining > 0 ? '£4.95' : 'Free'}</dd></div>
              <div className="flex justify-between pt-1.5 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">£{(subtotal + (remaining > 0 && subtotal > 0 ? 4.95 : 0)).toFixed(2)}</dd></div>
            </dl>
            <button type="button" disabled={lines.length === 0} className="mt-4 h-11 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50">
              Checkout securely
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
