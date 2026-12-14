import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-16 text-center',
        className,
      )}
    >
      <div className="mb-4 grid size-11 place-items-center rounded-lg border border-border bg-surface text-muted shadow-xs">
        <Icon className="size-5" aria-hidden />
      </div>
      <h2 className="text-base font-semibold text-fg">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted text-pretty">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
