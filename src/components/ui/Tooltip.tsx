import type { ReactNode } from 'react'
import { Tooltip as RadixTooltip } from 'radix-ui'
import { cn } from '@/lib/cn'

interface TooltipProps {
  content: ReactNode
  children: ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  shortcut?: string
  className?: string
}

export function Tooltip({ content, children, side = 'top', shortcut, className }: TooltipProps) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={6}
          className={cn(
            'z-50 flex items-center gap-2 rounded-md bg-fg px-2 py-1 text-xs font-medium text-inverse shadow-md',
            'data-[state=delayed-open]:animate-[tooltip-in_140ms_var(--ease-out)]',
            className,
          )}
        >
          {content}
          {shortcut && <span className="font-mono text-2xs opacity-60">{shortcut}</span>}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  )
}
