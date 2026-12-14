import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface QuantityStepperProps {
  max?: number
  size?: 'sm' | 'md'
  /** Show a remove button when quantity reaches 1. */
  removeAtOne?: boolean
}

/**
 * A quantity stepper with an editable value, max-stock limit, rolling digits
 * and a remove action at one, so “minus” never silently deletes an item.
 */
export default function QuantityStepper({ max = 8, size = 'md', removeAtOne = true }: QuantityStepperProps) {
  const [quantity, setQuantity] = useState(2)
  const [direction, setDirection] = useState(1)
  const [removed, setRemoved] = useState(false)
  const set = (next: number) => {
    const clamped = Math.min(Math.max(next, 1), max)
    setDirection(clamped > quantity ? 1 : -1)
    setQuantity(clamped)
  }
  const h = size === 'sm' ? 'h-8' : 'h-10'
  const w = size === 'sm' ? 'w-8' : 'w-10'

  if (removed) {
    return (
      <p className="text-sm text-muted" role="status">
        Item removed.{' '}
        <button type="button" onClick={() => { setRemoved(false); setQuantity(1) }} className="font-medium text-accent-text hover:underline">
          Undo
        </button>
      </p>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div role="group" aria-label="Quantity" className={cn('inline-flex items-center rounded-lg border border-border bg-surface shadow-xs', h)}>
        {quantity === 1 && removeAtOne ? (
          <button type="button" onClick={() => setRemoved(true)} aria-label="Remove item" className={cn('grid h-full place-items-center rounded-l-lg text-muted hover:bg-danger-soft hover:text-danger', w)}>
            <Trash2 className="size-4" aria-hidden />
          </button>
        ) : (
          <button type="button" onClick={() => set(quantity - 1)} disabled={quantity <= 1} aria-label="Decrease quantity" className={cn('grid h-full place-items-center rounded-l-lg text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40', w)}>
            <Minus className="size-4" aria-hidden />
          </button>
        )}
        <div className={cn('relative h-full overflow-hidden border-x border-border', size === 'sm' ? 'w-10' : 'w-12')}>
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.input
              key={quantity}
              custom={direction}
              initial={{ y: direction * 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: direction * -16, opacity: 0 }}
              transition={{ duration: 0.18 }}
              value={quantity}
              inputMode="numeric"
              aria-label="Quantity"
              onChange={(event) => set(Number(event.target.value.replace(/\D/g, '')) || 1)}
              className="absolute inset-0 w-full bg-transparent text-center text-sm font-semibold tabular-nums outline-none"
            />
          </AnimatePresence>
        </div>
        <button type="button" onClick={() => set(quantity + 1)} disabled={quantity >= max} aria-label="Increase quantity" className={cn('grid h-full place-items-center rounded-r-lg text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40', w)}>
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      <p aria-live="polite" className="text-xs text-muted">
        {quantity >= max ? `Maximum ${max} per order` : `£${(quantity * 24).toFixed(2)}`}
      </p>
    </div>
  )
}
