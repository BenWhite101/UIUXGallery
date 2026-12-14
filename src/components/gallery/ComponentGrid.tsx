import { motion } from 'motion/react'
import type { AnyComponentEntry } from '@/types/registry'
import { cn } from '@/lib/cn'
import { ComponentCard } from './ComponentCard'

interface ComponentGridProps {
  entries: readonly AnyComponentEntry[]
  view?: 'grid' | 'list'
  className?: string
  /** Maximum columns at the widest breakpoint. */
  columns?: 3 | 4
}

export function ComponentGrid({ entries, view = 'grid', className, columns = 4 }: ComponentGridProps) {
  return (
    <ul
      className={cn(
        view === 'grid'
          ? cn(
              'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3',
              columns === 4 && '3xl:grid-cols-4',
            )
          : 'flex flex-col gap-3',
        className,
      )}
    >
      {entries.map((entry, index) => (
        <motion.li
          key={entry.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
        >
          <ComponentCard entry={entry} view={view} />
        </motion.li>
      ))}
    </ul>
  )
}
