import { useState } from 'react'
import { DropdownMenu as RadixDropdown } from 'radix-ui'
import { Check, ChevronDown, CreditCard, LogOut, Moon, Settings, User } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface DropdownMenuProps {
  align?: 'start' | 'center' | 'end'
  showHeader?: boolean
}

const item = 'flex h-8 cursor-default items-center gap-2.5 rounded-md px-2 text-sm outline-none data-[highlighted]:bg-surface-2'

/** An account menu with a header, grouped items, a radio group for workspaces and a toggle. */
export default function DropdownMenu({ align = 'end', showHeader = true }: DropdownMenuProps) {
  const [workspace, setWorkspace] = useState('benjo')
  const [compact, setCompact] = useState(false)
  return (
    <RadixDropdown.Root>
      <RadixDropdown.Trigger className="flex h-10 items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3 pl-1 text-sm font-medium shadow-xs hover:bg-surface-2 data-[state=open]:bg-surface-2">
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-orange-400 text-xs font-semibold text-black">AO</span>
        Amara
        <ChevronDown className="size-4 text-muted" aria-hidden />
      </RadixDropdown.Trigger>
      <RadixDropdown.Portal>
        <RadixDropdown.Content align={align} sideOffset={8} className="z-50 w-60 rounded-xl border border-border bg-surface p-1 text-fg shadow-lg data-[state=open]:animate-[popover-in_140ms_var(--ease-out)]">
          {showHeader && (
            <RadixDropdown.Label className="px-2 py-2">
              <p className="text-sm font-medium">Amara Osei</p>
              <p className="text-xs text-muted">amara@lumen.studio</p>
            </RadixDropdown.Label>
          )}
          <RadixDropdown.Separator className="my-1 h-px bg-border" />
          <RadixDropdown.Label className="px-2 pt-1 pb-0.5 text-2xs font-medium tracking-wide text-subtle uppercase">Workspace</RadixDropdown.Label>
          <RadixDropdown.RadioGroup value={workspace} onValueChange={setWorkspace}>
            {[['benjo', 'Benjo'], ['lumen', 'Lumen Studio']].map(([value, label]) => (
              <RadixDropdown.RadioItem key={value} value={value!} className={item}>
                <span className="grid size-5 place-items-center rounded-md bg-surface-3 text-[10px] font-semibold">{label![0]}</span>
                {label}
                <RadixDropdown.ItemIndicator className="ml-auto">
                  <Check className="size-4 text-accent-text" aria-hidden />
                </RadixDropdown.ItemIndicator>
              </RadixDropdown.RadioItem>
            ))}
          </RadixDropdown.RadioGroup>
          <RadixDropdown.Separator className="my-1 h-px bg-border" />
          <RadixDropdown.Item className={item}><User className="size-4 text-muted" aria-hidden /> Profile</RadixDropdown.Item>
          <RadixDropdown.Item className={item}><CreditCard className="size-4 text-muted" aria-hidden /> Billing</RadixDropdown.Item>
          <RadixDropdown.Item className={item}><Settings className="size-4 text-muted" aria-hidden /> Settings</RadixDropdown.Item>
          <RadixDropdown.CheckboxItem checked={compact} onCheckedChange={setCompact} onSelect={(event) => event.preventDefault()} className={item}>
            <Moon className="size-4 text-muted" aria-hidden /> Compact mode
            <span className={cn('ml-auto h-4 w-7 rounded-full p-0.5 transition-colors', compact ? 'bg-accent' : 'bg-border-strong')} aria-hidden>
              <span className={cn('block size-3 rounded-full bg-white transition-transform', compact && 'translate-x-3')} />
            </span>
          </RadixDropdown.CheckboxItem>
          <RadixDropdown.Separator className="my-1 h-px bg-border" />
          <RadixDropdown.Item className={cn(item, 'text-muted')}><LogOut className="size-4" aria-hidden /> Sign out</RadixDropdown.Item>
        </RadixDropdown.Content>
      </RadixDropdown.Portal>
    </RadixDropdown.Root>
  )
}
