import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { Tooltip } from './Tooltip'

export const iconButtonClass =
  'inline-flex shrink-0 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name; also shown as a tooltip. */
  label: string
  size?: 'sm' | 'md'
  active?: boolean
  tooltip?: boolean
  tooltipSide?: 'top' | 'right' | 'bottom' | 'left'
  shortcut?: string
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = 'md', active, tooltip = true, tooltipSide = 'bottom', shortcut, className, children, ...props },
  ref,
) {
  const button = (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      className={cn(
        iconButtonClass,
        size === 'sm' ? 'size-8' : 'size-9',
        active && 'bg-surface-2 text-fg',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
  return tooltip ? (
    <Tooltip content={label} side={tooltipSide} shortcut={shortcut}>
      {button}
    </Tooltip>
  ) : (
    button
  )
})
