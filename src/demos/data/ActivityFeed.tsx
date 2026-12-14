import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, GitPullRequest, MessageSquare, Upload, UserPlus, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ActivityFeedProps {
  showFilters?: boolean
  grouped?: boolean
}

type Kind = 'comment' | 'review' | 'upload' | 'member' | 'complete'
interface Event {
  id: number
  kind: Kind
  who: string
  what: string
  target: string
  when: string
  day: 'Today' | 'Yesterday'
}

const icons: Record<Kind, LucideIcon> = { comment: MessageSquare, review: GitPullRequest, upload: Upload, member: UserPlus, complete: CircleCheck }

const events: Event[] = [
  { id: 1, kind: 'comment', who: 'Priya Shah', what: 'commented on', target: 'Checkout v3', when: '10:42', day: 'Today' },
  { id: 2, kind: 'review', who: 'Jonas Okafor', what: 'requested review on', target: 'Basket drawer', when: '09:15', day: 'Today' },
  { id: 3, kind: 'upload', who: 'Maya Alvarez', what: 'uploaded 4 files to', target: 'Brand assets', when: '08:03', day: 'Today' },
  { id: 4, kind: 'complete', who: 'Ada Lin', what: 'completed', target: 'Accessibility audit', when: '17:30', day: 'Yesterday' },
  { id: 5, kind: 'member', who: 'Sam Reed', what: 'joined', target: 'Design team', when: '11:12', day: 'Yesterday' },
]

const filters = [
  { id: 'all', label: 'All' },
  { id: 'comment', label: 'Comments' },
  { id: 'review', label: 'Reviews' },
] as const

/** A timeline-style activity feed with day groups, filters and a rail connecting events. */
export default function ActivityFeed({ showFilters = true, grouped = true }: ActivityFeedProps) {
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('all')
  const visible = events.filter((event) => filter === 'all' || event.kind === filter)
  const days = grouped ? (['Today', 'Yesterday'] as const) : ([null] as const)

  return (
    <div className="w-full max-w-md rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Activity</h3>
        {showFilters && (
          <div role="group" aria-label="Filter activity" className="flex gap-1">
            {filters.map((item) => (
              <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)} className={cn('h-7 rounded-md px-2 text-xs font-medium', filter === item.id ? 'bg-surface-2 text-fg' : 'text-muted hover:text-fg')}>
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {days.map((day) => {
        const items = visible.filter((event) => day === null || event.day === day)
        if (items.length === 0) return null
        return (
          <section key={day ?? 'all'} aria-label={day ?? 'All activity'}>
            {day && <h4 className="mt-2 mb-2 text-2xs font-medium tracking-wide text-subtle uppercase">{day}</h4>}
            <ol className="relative ml-3 border-l border-border">
              <AnimatePresence initial={false}>
                {items.map((event) => {
                  const Icon = icons[event.kind]
                  return (
                    <motion.li key={event.id} layout initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="relative pb-4 pl-6 last:pb-2">
                      <span className="absolute -left-3 grid size-6 place-items-center rounded-full border border-border bg-surface text-muted">
                        <Icon className="size-3" aria-hidden />
                      </span>
                      <p className="text-sm">
                        <span className="font-medium">{event.who}</span> <span className="text-muted">{event.what}</span> <span className="font-medium">{event.target}</span>
                      </p>
                      <time className="text-xs text-subtle">{event.when}</time>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
          </section>
        )
      })}
      {visible.length === 0 && <p className="py-6 text-center text-sm text-muted">No activity of this type yet.</p>}
    </div>
  )
}
