import { Switch as RadixSwitch } from 'radix-ui'
import { cn } from '@/lib/cn'

interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  id?: string
  label?: string
  disabled?: boolean
  className?: string
}

export function Switch({ checked, onCheckedChange, id, label, disabled, className }: SwitchProps) {
  return (
    <RadixSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={label}
      disabled={disabled}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors duration-200',
        'bg-border-strong data-[state=checked]:bg-accent disabled:opacity-50',
        className,
      )}
    >
      <RadixSwitch.Thumb className="block size-4 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out data-[state=checked]:translate-x-[17px]" />
    </RadixSwitch.Root>
  )
}
