import { useState } from 'react'
import { DropdownMenu } from 'radix-ui'
import { CalendarClock, Check, ChevronDown, FileDown, Send } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface SplitButtonProps {
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md'
}

const actions = [
  { id: 'send', label: 'Send now', description: 'Deliver to 1,284 subscribers', icon: Send },
  { id: 'schedule', label: 'Schedule…', description: 'Pick the best time to send', icon: CalendarClock },
  { id: 'draft', label: 'Save as draft', description: 'Keep editing later', icon: FileDown },
] as const

/**
 * Primary action plus related alternatives. The main half remembers the last choice,
 * so frequent users get one-click access to the action they actually use.
 */
export default function SplitButton({ variant = 'primary', size = 'md' }: SplitButtonProps) {
  const [selected, setSelected] = useState<(typeof actions)[number]['id']>('send')
  const [log, setLog] = useState<string | null>(null)
  const current = actions.find((action) => action.id === selected) ?? actions[0]
  const Icon = current.icon
  const tone =
    variant === 'primary'
      ? 'bg-accent text-accent-fg hover:bg-accent-hover border-transparent'
      : 'bg-surface text-fg border-border hover:bg-surface-2'
  const height = size === 'sm' ? 'h-8 text-xs' : 'h-10 text-sm'

  return (
    <div className="flex flex-col items-center gap-3">
      <div className={cn('inline-flex rounded-lg shadow-sm', variant === 'secondary' && 'shadow-xs')}>
        <button
          type="button"
          onClick={() => setLog(`${current.label.replace('…', '')} ✓`)}
          className={cn('inline-flex items-center gap-2 rounded-l-lg border px-3.5 font-medium transition-colors', height, tone)}
        >
          <Icon className="size-4" aria-hidden />
          {current.label.replace('…', '')}
        </button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger
            aria-label="More send options"
            className={cn(
              'inline-flex items-center rounded-r-lg border border-l px-2 transition-colors data-[state=open]:brightness-95',
              height,
              tone,
              variant === 'primary' ? 'border-l-white/25' : '',
            )}
          >
            <ChevronDown className="size-4 transition-transform duration-200 [[data-state=open]_&]:rotate-180" aria-hidden />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 w-64 rounded-lg border border-border bg-surface p-1 text-fg shadow-lg data-[state=open]:animate-[popover-in_160ms_var(--ease-out)]"
            >
              <DropdownMenu.RadioGroup value={selected} onValueChange={(value) => setSelected(value as typeof selected)}>
                {actions.map((action) => (
                  <DropdownMenu.RadioItem
                    key={action.id}
                    value={action.id}
                    className="flex cursor-pointer items-start gap-3 rounded-md px-2.5 py-2 outline-none data-[highlighted]:bg-surface-2"
                  >
                    <action.icon className="mt-0.5 size-4 text-muted" aria-hidden />
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{action.label}</span>
                      <span className="block text-xs text-muted">{action.description}</span>
                    </span>
                    <DropdownMenu.ItemIndicator>
                      <Check className="mt-0.5 size-4 text-accent-text" aria-hidden />
                    </DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                ))}
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <p role="status" className="h-4 text-xs text-muted">
        {log}
      </p>
    </div>
  )
}
