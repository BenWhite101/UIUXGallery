import { DropdownMenu } from 'radix-ui'
import { ChevronRight, Ellipsis, Home, Slash } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface BreadcrumbsProps {
  separator?: 'chevron' | 'slash'
  /** Collapse middle items once the trail is longer than this. */
  maxVisible?: number
  showHomeIcon?: boolean
}

const trail = ['Home', 'Workspace', 'Projects', 'Atlas redesign', 'Research', 'Interview notes']

/**
 * Breadcrumbs that collapse the middle of long trails into a menu, keeping the
 * first and the last two levels visible: the parts people use most.
 */
export default function Breadcrumbs({ separator = 'chevron', maxVisible = 4, showHomeIcon = true }: BreadcrumbsProps) {
  const collapse = trail.length > maxVisible
  const head = trail.slice(0, 1)
  const tail = collapse ? trail.slice(-(Math.max(maxVisible - 2, 1))) : trail.slice(1)
  const hidden = collapse ? trail.slice(1, trail.length - tail.length) : []
  const Sep = separator === 'chevron' ? ChevronRight : Slash

  const crumb = (label: string, isLast: boolean, isHome: boolean) => (
    <li className="flex items-center gap-1.5" key={label}>
      {isLast ? (
        <span aria-current="page" className="max-w-[12rem] truncate font-medium text-fg">
          {label}
        </span>
      ) : (
        <a href="#" onClick={(event) => event.preventDefault()} className="flex max-w-[10rem] items-center gap-1.5 truncate rounded-sm text-muted transition-colors hover:text-fg">
          {isHome && showHomeIcon ? <Home className="size-4" aria-label="Home" /> : label}
        </a>
      )}
      {!isLast && <Sep className={cn('shrink-0 text-subtle', separator === 'slash' ? 'size-3 -rotate-12' : 'size-3.5')} aria-hidden />}
    </li>
  )

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {head.map((label) => crumb(label, false, true))}
        {hidden.length > 0 && (
          <li className="flex items-center gap-1.5">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger aria-label={`Show ${hidden.length} more levels`} className="grid h-6 w-7 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg data-[state=open]:bg-surface-2">
                <Ellipsis className="size-4" aria-hidden />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content sideOffset={6} align="start" className="z-50 min-w-44 rounded-lg border border-border bg-surface p-1 text-fg shadow-lg data-[state=open]:animate-[popover-in_150ms_var(--ease-out)]">
                  {hidden.map((label) => (
                    <DropdownMenu.Item key={label} className="cursor-pointer rounded-md px-2.5 py-1.5 text-sm outline-none data-[highlighted]:bg-surface-2">
                      {label}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
            <Sep className={cn('shrink-0 text-subtle', separator === 'slash' ? 'size-3 -rotate-12' : 'size-3.5')} aria-hidden />
          </li>
        )}
        {tail.map((label, index) => crumb(label, index === tail.length - 1, false))}
      </ol>
    </nav>
  )
}
