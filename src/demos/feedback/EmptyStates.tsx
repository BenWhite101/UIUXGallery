import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FolderPlus, Inbox, Plus, SearchX, WifiOff, type LucideIcon } from 'lucide-react'

export interface EmptyStatesProps {
  kind?: 'first-use' | 'no-results' | 'cleared' | 'error'
  showIllustration?: boolean
}

const content: Record<NonNullable<EmptyStatesProps['kind']>, { icon: LucideIcon; title: string; body: string; action: string; secondary?: string }> = {
  'first-use': { icon: FolderPlus, title: 'Create your first project', body: 'Projects keep files, tasks and feedback in one place. Start from scratch or use a template.', action: 'New project', secondary: 'Browse templates' },
  'no-results': { icon: SearchX, title: 'No results for “invioce”', body: 'Check the spelling or try a broader term. Did you mean “invoice”?', action: 'Search “invoice”', secondary: 'Clear filters' },
  cleared: { icon: Inbox, title: 'You’re all caught up', body: 'No new notifications. We’ll let you know when something needs your attention.', action: 'View archive' },
  error: { icon: WifiOff, title: 'We couldn’t load your projects', body: 'This is usually temporary. Your work is safe; try again in a moment.', action: 'Try again', secondary: 'Status page' },
}

/**
 * Empty states for four distinct situations. Each one explains why the space is
 * empty and offers the most useful next step, rather than a generic “Nothing here”.
 */
export default function EmptyStates({ kind = 'first-use', showIllustration = true }: EmptyStatesProps) {
  const [current, setCurrent] = useState(kind)
  useEffect(() => setCurrent(kind), [kind])
  const shown = current
  const item = content[shown]
  const Icon = item.icon

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div role="group" aria-label="Empty state type" className="flex flex-wrap justify-center gap-1">
        {(Object.keys(content) as (keyof typeof content)[]).map((key) => (
          <button key={key} type="button" aria-pressed={shown === key} onClick={() => setCurrent(key)} className="h-7 rounded-full px-2.5 text-xs font-medium text-muted capitalize transition-colors hover:text-fg aria-pressed:bg-fg aria-pressed:text-inverse">
            {key.replace('-', ' ')}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={shown} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="flex w-full flex-col items-center rounded-xl border border-dashed border-border-strong bg-surface px-6 py-10 text-center">
          {showIllustration && (
            <div className="relative mb-5">
              <div className="absolute -inset-3 rounded-full bg-surface-2" aria-hidden />
              <div className="relative grid size-12 place-items-center rounded-xl border border-border bg-surface shadow-sm">
                <Icon className={shown === 'error' ? 'size-5 text-danger' : 'size-5 text-muted'} aria-hidden />
              </div>
            </div>
          )}
          <h3 className="text-base font-semibold">{item.title}</h3>
          <p className="mt-1 max-w-xs text-sm text-muted">{item.body}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-sm font-medium text-accent-fg hover:bg-accent-hover">
              {shown === 'first-use' && <Plus className="size-4" aria-hidden />}
              {item.action}
            </button>
            {item.secondary && (
              <button type="button" className="h-9 rounded-lg px-3.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg">
                {item.secondary}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
