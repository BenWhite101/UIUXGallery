import { useId, useState } from 'react'
import { RadioGroup } from 'radix-ui'
import { motion } from 'motion/react'
import { Bike, Package, Store, Zap, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface DeliverySelectorProps {
  showDates?: boolean
  layout?: 'list' | 'grid'
}

const options: { id: string; label: string; eta: string; date: string; price: number; icon: LucideIcon; note?: string }[] = [
  { id: 'standard', label: 'Standard', eta: '3–5 working days', date: 'Fri 18 Dec', price: 0, icon: Package },
  { id: 'express', label: 'Express', eta: 'Next working day', date: 'Tue 15 Dec', price: 6.95, icon: Zap, note: 'Order within 2h 14m' },
  { id: 'sameday', label: 'Same day', eta: 'By 9pm today', date: 'Today', price: 9.95, icon: Bike },
  { id: 'collect', label: 'Click & collect', eta: 'Ready in 2 hours', date: 'Shoreditch store', price: 0, icon: Store },
]

/** Delivery options as radio cards that lead with the arrival date, the thing people actually choose by. */
export default function DeliverySelector({ showDates = true, layout = 'list' }: DeliverySelectorProps) {
  const highlightId = useId()
  const [value, setValue] = useState('express')
  return (
    <fieldset className="w-full max-w-md">
      <legend className="mb-2 text-sm font-medium">Delivery method</legend>
      <RadioGroup.Root value={value} onValueChange={setValue} className={cn('gap-2', layout === 'grid' ? 'grid grid-cols-2' : 'flex flex-col')}>
        {options.map((option) => {
          const checked = value === option.id
          return (
            <RadioGroup.Item key={option.id} value={option.id} className={cn('relative flex items-center gap-3 rounded-xl border p-3 text-left transition-colors', checked ? 'border-accent' : 'border-border hover:border-border-strong', layout === 'grid' && 'flex-col items-start')}>
              {checked && <motion.span layoutId={highlightId} className="absolute inset-0 rounded-xl bg-accent-soft/60" transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }} />}
              <span className={cn('relative grid size-9 shrink-0 place-items-center rounded-lg', checked ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted')}>
                <option.icon className="size-4" aria-hidden />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block text-sm font-medium">{option.label}</span>
                <span className="block text-xs text-muted">
                  {option.eta}
                  {showDates && <> · <span className="text-fg">{option.date}</span></>}
                </span>
                {option.note && <span className="mt-0.5 block text-2xs font-medium text-warning">{option.note}</span>}
              </span>
              <span className="relative text-sm font-semibold tabular-nums">{option.price ? `£${option.price.toFixed(2)}` : 'Free'}</span>
            </RadioGroup.Item>
          )
        })}
      </RadioGroup.Root>
    </fieldset>
  )
}
