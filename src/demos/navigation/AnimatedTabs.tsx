import { useId, useState } from 'react'
import { Tabs } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { Activity, CreditCard, Settings2, Users } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface AnimatedTabsProps {
  variant?: 'underline' | 'pill' | 'segmented'
  showIcons?: boolean
  /** Slide panels in the direction of travel. */
  directional?: boolean
}

const tabs = [
  { id: 'overview', label: 'Overview', icon: Activity, body: 'Revenue is up 12.4% this month, driven by annual plan upgrades.' },
  { id: 'members', label: 'Members', icon: Users, body: '24 members across 3 teams. 2 invitations are waiting to be accepted.' },
  { id: 'billing', label: 'Billing', icon: CreditCard, body: 'Next invoice of £1,240.00 on 1 January. Paid by Visa ending 4242.' },
  { id: 'settings', label: 'Settings', icon: Settings2, body: 'Workspace name, domain verification and data retention policies.' },
]

/**
 * Tabs with a shared sliding indicator and direction-aware panel transitions.
 * Built on Radix Tabs for roving focus and correct tab/tabpanel semantics.
 */
export default function AnimatedTabs({ variant = 'underline', showIcons = true, directional = true }: AnimatedTabsProps) {
  const [value, setValue] = useState('overview')
  const [direction, setDirection] = useState(1)
  const layoutId = useId()
  const index = tabs.findIndex((tab) => tab.id === value)

  const change = (next: string) => {
    setDirection(tabs.findIndex((tab) => tab.id === next) > index ? 1 : -1)
    setValue(next)
  }

  return (
    <Tabs.Root value={value} onValueChange={change} className="w-full max-w-lg">
      <Tabs.List
        aria-label="Workspace"
        className={cn(
          'relative flex',
          variant === 'underline' && 'gap-1 border-b border-border',
          variant === 'pill' && 'gap-1',
          variant === 'segmented' && 'rounded-lg bg-surface-2 p-1',
        )}
      >
        {tabs.map((tab) => {
          const active = tab.id === value
          return (
            <Tabs.Trigger
              key={tab.id}
              value={tab.id}
              className={cn(
                'relative flex h-9 items-center gap-2 px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150',
                active ? 'text-fg' : 'text-muted hover:text-fg',
                variant === 'segmented' && 'flex-1 justify-center rounded-md',
                variant === 'pill' && 'rounded-full',
              )}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                  className={cn(
                    'absolute',
                    variant === 'underline' && 'inset-x-2 -bottom-px h-0.5 rounded-full bg-fg',
                    variant === 'pill' && 'inset-0 rounded-full bg-surface-2 ring-1 ring-border',
                    variant === 'segmented' && 'inset-0 rounded-md bg-surface shadow-sm ring-1 ring-border',
                  )}
                />
              )}
              <span className="relative flex items-center gap-2">
                {showIcons && <tab.icon className="size-4 max-sm:hidden" aria-hidden />}
                {tab.label}
              </span>
            </Tabs.Trigger>
          )
        })}
      </Tabs.List>
      <div className="relative mt-4 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          {tabs
            .filter((tab) => tab.id === value)
            .map((tab) => (
              <Tabs.Content key={tab.id} value={tab.id} forceMount asChild>
                <motion.div
                  custom={direction}
                  initial={{ opacity: 0, x: directional ? direction * 24 : 0 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: directional ? direction * -24 : 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-lg border border-border bg-surface p-4"
                >
                  <p className="text-sm font-medium">{tab.label}</p>
                  <p className="mt-1 text-sm text-muted">{tab.body}</p>
                </motion.div>
              </Tabs.Content>
            ))}
        </AnimatePresence>
      </div>
    </Tabs.Root>
  )
}
