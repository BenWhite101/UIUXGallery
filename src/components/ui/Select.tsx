import type { SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: readonly (string | { value: string; label: string })[]
  size?: 'sm' | 'md'
}

/** Styled native select: fully accessible, great on mobile, zero JS overhead. */
export function Select({ options, className, size = 'md', ...props }: SelectProps) {
  return (
    <div className={cn('relative inline-flex', className)}>
      <select
        className={cn(
          'w-full appearance-none rounded-md border border-border bg-surface pr-8 pl-2.5 text-sm text-fg shadow-xs transition-colors hover:border-border-strong',
          size === 'sm' ? 'h-8' : 'h-9',
        )}
        {...props}
      >
        {options.map((option) => {
          const { value, label } = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={value} value={value}>
              {label}
            </option>
          )
        })}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-subtle" />
    </div>
  )
}
