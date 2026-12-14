import { motion } from 'motion/react'
import type { CategoryId } from '@/types/registry'
import { categories } from '@/registry/categories'
import { countByCategory, registry } from '@/registry'
import { cn } from '@/lib/cn'

const counts = countByCategory()

interface CategoryPillsProps {
  value: CategoryId | null
  onChange: (category: CategoryId | null) => void
}

/** Horizontally scrollable category filter with a shared sliding highlight. */
export function CategoryPills({ value, onChange }: CategoryPillsProps) {
  const items: { id: CategoryId | null; name: string; count: number }[] = [
    { id: null, name: 'All', count: registry.length },
    ...categories.map((category) => ({ id: category.id, name: category.name, count: counts[category.id] ?? 0 })),
  ]
  return (
    <div className="scrollbar-none -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div role="group" aria-label="Filter by category" className="flex w-max gap-1">
        {items.map((item) => {
          const active = item.id === value
          return (
            <button
              key={item.id ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.id)}
              className={cn(
                'relative flex h-8 items-center gap-1.5 rounded-full px-3 text-sm whitespace-nowrap transition-colors duration-150',
                active ? 'text-inverse' : 'text-muted hover:bg-surface-2 hover:text-fg',
              )}
            >
              {active && (
                <motion.span
                  layoutId="category-pill"
                  className="absolute inset-0 rounded-full bg-fg"
                  transition={{ type: 'spring', duration: 0.4, bounce: 0.12 }}
                />
              )}
              <span className="relative">{item.name}</span>
              <span className={cn('relative font-mono text-2xs tabular', active ? 'opacity-70' : 'text-subtle')}>
                {item.count}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
