import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Heart, Plus, Star } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ProductCardProps {
  name?: string
  price?: number
  salePrice?: number
  badge?: 'none' | 'new' | 'sale' | 'low-stock'
  radius?: number
  imageRatio?: 'square' | 'portrait' | 'landscape'
  showRating?: boolean
  showQuickAdd?: boolean
}

const colours = [
  { name: 'Clay', swatch: '#c47b5a', image: 'linear-gradient(160deg,#ead2c3 0%,#c98f74 55%,#8e5640 100%)' },
  { name: 'Sage', swatch: '#8aa38b', image: 'linear-gradient(160deg,#dde7dc 0%,#a3b8a3 55%,#5f7a61 100%)' },
  { name: 'Ink', swatch: '#2f3542', image: 'linear-gradient(160deg,#c9ccd4 0%,#626a7c 55%,#262b36 100%)' },
]

const ratios = { square: 'aspect-square', portrait: 'aspect-[4/5]', landscape: 'aspect-[4/3]' }

/**
 * Product card with colour swatches that swap the image, a wishlist toggle,
 * honest sale pricing and a quick-add that confirms in place.
 */
export default function ProductCard({
  name = 'Arc Ceramic Mug',
  price = 32,
  salePrice = 0,
  badge = 'new',
  radius = 14,
  imageRatio = 'portrait',
  showRating = true,
  showQuickAdd = true,
}: ProductCardProps) {
  const [colour, setColour] = useState(0)
  const [wished, setWished] = useState(false)
  const [added, setAdded] = useState(false)
  const current = colours[colour]!
  const onSale = salePrice > 0 && salePrice < price

  const add = () => {
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1800)
  }

  return (
    <article className="group w-64 max-w-full">
      <div className={cn('relative overflow-hidden bg-surface-2', ratios[imageRatio])} style={{ borderRadius: radius }}>
        <AnimatePresence initial={false}>
          <motion.div key={current.name} className="absolute inset-0" style={{ background: current.image }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} role="img" aria-label={`${name} in ${current.name}`} />
        </AnimatePresence>
        <div aria-hidden className="absolute inset-x-[22%] top-[28%] bottom-[22%] rounded-b-[40%] rounded-t-lg bg-white/25 shadow-[inset_0_-12px_30px_rgb(0_0_0/0.15)] transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
        {badge !== 'none' && (
          <span className={cn('absolute top-3 left-3 rounded-full px-2 py-0.5 text-2xs font-semibold', badge === 'sale' ? 'bg-danger text-danger-fg' : badge === 'low-stock' ? 'bg-warning-soft text-warning' : 'bg-surface text-fg')}>
            {badge === 'new' ? 'New' : badge === 'sale' ? 'Sale' : 'Only 3 left'}
          </span>
        )}
        <button type="button" onClick={() => setWished((w) => !w)} aria-pressed={wished} aria-label={wished ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`} className="absolute top-2.5 right-2.5 grid size-9 place-items-center rounded-full bg-surface/90 text-fg shadow-sm transition-transform active:scale-90">
          <motion.span key={String(wished)} initial={wished ? { scale: 0.5 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}>
            <Heart className={cn('size-4', wished && 'fill-danger text-danger')} aria-hidden />
          </motion.span>
        </button>
        {showQuickAdd && (
          <button
            type="button"
            onClick={add}
            className={cn(
              'absolute inset-x-3 bottom-3 flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-medium shadow-md transition-all duration-200',
              'translate-y-0 opacity-100 sm:translate-y-2 sm:opacity-0 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100 sm:group-hover:translate-y-0 sm:group-hover:opacity-100',
              added ? 'bg-success text-success-fg' : 'bg-fg text-inverse',
            )}
          >
            {added ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
            <span aria-live="polite">{added ? 'Added to basket' : 'Quick add'}</span>
          </button>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium">
            <a href="#" onClick={(event) => event.preventDefault()} className="hover:underline hover:underline-offset-4">
              {name}
            </a>
          </h3>
          <p className="text-xs text-muted">{current.name} · Stoneware, 350ml</p>
        </div>
        <p className="shrink-0 text-right text-sm font-semibold tabular-nums">
          {onSale ? (
            <>
              <span className="text-danger">£{salePrice}</span>
              <span className="ml-1.5 text-xs font-normal text-subtle line-through">
                <span className="sr-only">was </span>£{price}
              </span>
            </>
          ) : (
            `£${price}`
          )}
        </p>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div role="radiogroup" aria-label="Colour" className="flex gap-1.5">
          {colours.map((item, index) => (
            <button key={item.name} type="button" role="radio" aria-checked={colour === index} aria-label={item.name} onClick={() => setColour(index)} className={cn('size-5 rounded-full ring-offset-2 ring-offset-bg transition-shadow', colour === index ? 'ring-2 ring-fg' : 'ring-1 ring-border')} style={{ background: item.swatch }} />
          ))}
        </div>
        {showRating && (
          <p className="flex items-center gap-1 text-xs text-muted">
            <Star className="size-3.5 fill-current text-warning" aria-hidden />
            <span>
              4.8 <span className="text-subtle">(212)</span>
            </span>
            <span className="sr-only">out of 5 stars from 212 reviews</span>
          </p>
        )}
      </div>
    </article>
  )
}
