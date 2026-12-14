import { motion, AnimatePresence } from 'motion/react'
import { Heart } from 'lucide-react'
import { useLibrary } from '@/providers/LibraryProvider'
import { useToast } from '@/providers/ToastProvider'
import { cn } from '@/lib/cn'
import { Tooltip } from '@/components/ui/Tooltip'

interface FavouriteButtonProps {
  id: string
  name: string
  size?: 'sm' | 'md'
  withLabel?: boolean
  className?: string
}

export function FavouriteButton({ id, name, size = 'sm', withLabel, className }: FavouriteButtonProps) {
  const { isFavourite, toggleFavourite } = useLibrary()
  const { notify } = useToast()
  const active = isFavourite(id)

  const onClick = () => {
    toggleFavourite(id)
    notify(active ? `Removed ${name} from favourites` : `Saved ${name} to favourites`, {
      tone: active ? 'default' : 'success',
      action: { label: 'Undo', onClick: () => toggleFavourite(id) },
    })
  }

  const button = (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={withLabel ? undefined : active ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
      className={cn(
        'relative inline-flex items-center justify-center gap-1.5 rounded-md transition-colors duration-150',
        withLabel
          ? 'h-9 border border-border bg-surface px-3 text-sm font-medium shadow-xs hover:border-border-strong'
          : size === 'sm'
            ? 'size-8'
            : 'size-9',
        active ? 'text-accent-text' : 'text-muted hover:text-fg',
        !withLabel && 'hover:bg-surface-2',
        className,
      )}
    >
      <span className="relative grid place-items-center">
        <motion.span
          key={String(active)}
          initial={active ? { scale: 0.6 } : false}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 520, damping: 14 }}
          className="grid place-items-center"
        >
          <Heart className={cn('size-4', active && 'fill-current')} aria-hidden />
        </motion.span>
        <AnimatePresence>
          {active && (
            <motion.span
              aria-hidden
              initial={{ scale: 0.4, opacity: 0.6 }}
              animate={{ scale: 2.1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="absolute size-4 rounded-full border border-accent"
            />
          )}
        </AnimatePresence>
      </span>
      {withLabel && <span>{active ? 'Saved' : 'Save'}</span>}
    </button>
  )

  return withLabel ? button : <Tooltip content={active ? 'Remove from favourites' : 'Add to favourites'}>{button}</Tooltip>
}
