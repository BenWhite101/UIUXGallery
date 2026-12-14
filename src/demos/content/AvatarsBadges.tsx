import { Tooltip } from 'radix-ui'
import { BadgeCheck, Circle } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface AvatarsBadgesProps {
  size?: 'sm' | 'md' | 'lg'
  max?: number
  shape?: 'circle' | 'rounded'
}

const people = [
  { name: 'Amara Osei', initials: 'AO', tone: 'from-amber-200 to-orange-400', status: 'online' },
  { name: 'Tomás Herrera', initials: 'TH', tone: 'from-sky-200 to-indigo-400', status: 'away' },
  { name: 'Lena Fischer', initials: 'LF', tone: 'from-emerald-200 to-teal-500', status: 'online' },
  { name: 'Priya Shah', initials: 'PS', tone: 'from-rose-200 to-fuchsia-400', status: 'offline' },
  { name: 'Jonas Okafor', initials: 'JO', tone: 'from-lime-200 to-green-500', status: 'online' },
  { name: 'Ada Lin', initials: 'AL', tone: 'from-violet-200 to-purple-500', status: 'away' },
] as const

const sizes = { sm: 'size-7 text-[10px]', md: 'size-9 text-xs', lg: 'size-12 text-sm' }
const statusStyle = { online: 'bg-success', away: 'bg-warning', offline: 'bg-border-strong' }

/** Avatar group with overflow count, presence indicators (with labels) and a badge set. */
export default function AvatarsBadges({ size = 'md', max = 4, shape = 'circle' }: AvatarsBadgesProps) {
  const visible = people.slice(0, max)
  const extra = people.length - visible.length
  const round = shape === 'circle' ? 'rounded-full' : 'rounded-lg'
  return (
    <Tooltip.Provider delayDuration={200}>
      <div className="flex flex-col items-center gap-6">
        <ul className="flex -space-x-2" aria-label={`${people.length} collaborators`}>
          {visible.map((person) => (
            <li key={person.name}>
              <Tooltip.Root>
                <Tooltip.Trigger asChild>
                  <button type="button" className={cn('relative grid place-items-center bg-gradient-to-br font-semibold text-black ring-2 ring-surface transition-transform hover:z-10 hover:-translate-y-0.5', sizes[size], round, person.tone)}>
                    {person.initials}
                    <span className={cn('absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-surface', statusStyle[person.status])} aria-hidden />
                    <span className="sr-only">
                      {person.name}, {person.status}
                    </span>
                  </button>
                </Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content sideOffset={6} className="z-50 rounded-md bg-fg px-2 py-1 text-xs text-inverse shadow-md">
                    {person.name} · <span className="capitalize">{person.status}</span>
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            </li>
          ))}
          {extra > 0 && (
            <li className={cn('grid place-items-center bg-surface-2 font-medium text-muted ring-2 ring-surface', sizes[size], round)} aria-label={`and ${extra} more`}>
              +{extra}
            </li>
          )}
        </ul>
        <div className="flex flex-wrap justify-center gap-2">
          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-success-soft px-2 text-xs font-medium text-success">
            <Circle className="size-2 fill-current" aria-hidden /> Live
          </span>
          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-accent-soft px-2 text-xs font-medium text-accent-text">
            <BadgeCheck className="size-3.5" aria-hidden /> Verified
          </span>
          <span className="inline-flex h-6 items-center rounded-full border border-border px-2 text-xs font-medium text-muted">Draft</span>
          <span className="inline-flex h-6 items-center rounded-full bg-fg px-2 text-xs font-medium text-inverse">Pro</span>
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-surface-2 pr-2 pl-0.5 text-xs font-medium">
            <span className="grid size-5 place-items-center rounded-full bg-danger text-[10px] font-semibold text-danger-fg">3</span> Mentions
          </span>
        </div>
      </div>
    </Tooltip.Provider>
  )
}
