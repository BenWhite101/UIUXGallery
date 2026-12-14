import { useState } from 'react'
import { Check, Ruler } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface VariantSelectorProps {
  showStock?: boolean
  layout?: 'grid' | 'row'
}

const colours = [
  { name: 'Oat', swatch: '#d9cbb3' },
  { name: 'Moss', swatch: '#6d7a52' },
  { name: 'Charcoal', swatch: '#3a3a3c' },
]
// Stock per colour/size: 0 = sold out.
const stock: Record<string, Record<string, number>> = {
  Oat: { XS: 4, S: 12, M: 2, L: 0, XL: 7 },
  Moss: { XS: 0, S: 3, M: 9, L: 6, XL: 1 },
  Charcoal: { XS: 8, S: 0, M: 0, L: 14, XL: 5 },
}
const sizes = ['XS', 'S', 'M', 'L', 'XL']

/**
 * Colour and size selection that never lets someone pick an impossible combination:
 * sizes update per colour, sold-out options stay visible but crossed through,
 * and low stock is called out in words.
 */
export default function VariantSelector({ showStock = true, layout = 'row' }: VariantSelectorProps) {
  const [colour, setColour] = useState('Moss')
  const [size, setSize] = useState<string | null>('M')
  const count = size ? (stock[colour]?.[size] ?? 0) : null

  return (
    <div className="w-full max-w-sm">
      <fieldset>
        <legend className="text-sm">
          <span className="font-medium">Colour</span> <span className="text-muted">· {colour}</span>
        </legend>
        <div className="mt-2 flex gap-2">
          {colours.map((item) => (
            <label key={item.name} className="relative cursor-pointer">
              <input
                type="radio"
                name="colour"
                value={item.name}
                checked={colour === item.name}
                onChange={() => {
                  setColour(item.name)
                  if (size && !stock[item.name]?.[size]) setSize(null)
                }}
                className="peer sr-only"
              />
              <span className="grid size-10 place-items-center rounded-full ring-1 ring-border ring-offset-2 ring-offset-bg transition-shadow peer-checked:ring-2 peer-checked:ring-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring" style={{ background: item.swatch }}>
                {colour === item.name && <Check className="size-4 text-white mix-blend-difference" aria-hidden />}
              </span>
              <span className="sr-only">{item.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="flex w-full items-center justify-between text-sm">
          <span className="font-medium">Size</span>
          <a href="#" onClick={(event) => event.preventDefault()} className="flex items-center gap-1 text-xs text-muted underline-offset-2 hover:text-fg hover:underline">
            <Ruler className="size-3.5" aria-hidden /> Size guide
          </a>
        </legend>
        <div className={cn('mt-2 gap-2', layout === 'grid' ? 'grid grid-cols-3' : 'flex flex-wrap')}>
          {sizes.map((option) => {
            const available = (stock[colour]?.[option] ?? 0) > 0
            return (
              <label key={option} className={cn('relative', !available && 'cursor-not-allowed')}>
                <input type="radio" name="size" value={option} disabled={!available} checked={size === option} onChange={() => setSize(option)} className="peer sr-only" />
                <span
                  className={cn(
                    'flex h-11 min-w-14 cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors',
                    'peer-checked:border-fg peer-checked:bg-fg peer-checked:text-inverse peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
                    available ? 'border-border hover:border-border-strong' : 'cursor-not-allowed border-dashed border-border text-subtle line-through',
                  )}
                >
                  {option}
                  {!available && <span className="sr-only"> (sold out)</span>}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {showStock && (
        <p role="status" aria-live="polite" className={cn('mt-3 min-h-5 text-xs', count === null ? 'text-muted' : count <= 3 ? 'text-warning' : 'text-success')}>
          {count === null ? 'Select a size' : count <= 3 ? `Only ${count} left in ${colour}, size ${size}` : `In stock · dispatched today if ordered by 3pm`}
        </p>
      )}
      <button type="button" disabled={!size} className="mt-3 h-11 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">
        {size ? 'Add to basket' : 'Choose a size'}
      </button>
    </div>
  )
}
