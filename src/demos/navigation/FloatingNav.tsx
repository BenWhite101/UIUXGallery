import { useId, useState } from 'react'
import { motion } from 'motion/react'
import { Bell, Compass, House, Search, User } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface FloatingNavProps {
  showLabels?: boolean
  /** Badge count on notifications. */
  badge?: number
}

const items = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'inbox', label: 'Inbox', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
]

/**
 * A floating bottom navigation for mobile: large touch targets, a sliding
 * active pill and labels that appear for the current destination.
 */
export default function FloatingNav({ showLabels = true, badge = 3 }: FloatingNavProps) {
  const pillId = useId()
  const [active, setActive] = useState('home')
  return (
    <nav aria-label="Primary" className="rounded-full border border-border bg-surface p-1.5 shadow-lg">
      <ul className="flex items-center gap-1">
        {items.map((item) => {
          const selected = item.id === active
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setActive(item.id)}
                aria-current={selected ? 'page' : undefined}
                aria-label={showLabels && selected ? undefined : item.label}
                className={cn('relative flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium transition-colors', selected ? 'text-accent-fg' : 'text-muted hover:text-fg')}
              >
                {selected && <motion.span layoutId={pillId} className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} />}
                <span className="relative">
                  <item.icon className="size-5" aria-hidden />
                  {item.id === 'inbox' && badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold text-danger-fg ring-2 ring-surface">
                      {badge}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </span>
                {showLabels && selected && (
                  <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} className="relative overflow-hidden whitespace-nowrap">
                    {item.label}
                  </motion.span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
