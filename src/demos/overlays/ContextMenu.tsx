import { useState } from 'react'
import { ContextMenu as RadixContextMenu } from 'radix-ui'
import { ChevronRight, Copy, FolderInput, Pencil, Share2, Star, Trash2 } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ContextMenuProps {
  showShortcuts?: boolean
  showIcons?: boolean
}

const item = 'flex h-8 cursor-default items-center gap-2.5 rounded-md px-2 text-sm outline-none data-[disabled]:opacity-40 data-[highlighted]:bg-surface-2'
const panel = 'z-50 min-w-52 rounded-lg border border-border bg-surface p-1 text-fg shadow-lg data-[state=open]:animate-[popover-in_120ms_var(--ease-out)]'

/** A right-click (or long-press, or Shift+F10) menu with shortcuts, a submenu, a checkbox item and a destructive action. */
export default function ContextMenu({ showShortcuts = true, showIcons = true }: ContextMenuProps) {
  const [starred, setStarred] = useState(false)
  const [last, setLast] = useState<string | null>(null)
  const kbd = (text: string) => showShortcuts && <span className="ml-auto pl-4 font-mono text-2xs text-subtle">{text}</span>
  const icon = (Icon: typeof Copy) => showIcons && <Icon className="size-4 text-muted" aria-hidden />

  return (
    <div className="flex flex-col items-center gap-3">
      <RadixContextMenu.Root>
        <RadixContextMenu.Trigger className="grid h-40 w-72 max-w-full place-items-center rounded-xl border-2 border-dashed border-border bg-surface text-center text-sm text-muted select-none data-[state=open]:border-accent">
          <span>
            Right-click or long-press
            <br />
            <span className="text-xs text-subtle">Shift + F10 from the keyboard</span>
          </span>
        </RadixContextMenu.Trigger>
        <RadixContextMenu.Portal>
          <RadixContextMenu.Content className={panel}>
            <RadixContextMenu.Item className={item} onSelect={() => setLast('Rename')}>
              {icon(Pencil)} Rename {kbd('F2')}
            </RadixContextMenu.Item>
            <RadixContextMenu.Item className={item} onSelect={() => setLast('Duplicate')}>
              {icon(Copy)} Duplicate {kbd('⌘D')}
            </RadixContextMenu.Item>
            <RadixContextMenu.CheckboxItem className={item} checked={starred} onCheckedChange={setStarred}>
              {icon(Star)} {starred ? 'Starred' : 'Star'}
              <RadixContextMenu.ItemIndicator className="ml-auto">
                <Star className="size-3.5 fill-warning text-warning" aria-hidden />
              </RadixContextMenu.ItemIndicator>
            </RadixContextMenu.CheckboxItem>
            <RadixContextMenu.Sub>
              <RadixContextMenu.SubTrigger className={cn(item, 'data-[state=open]:bg-surface-2')}>
                {icon(FolderInput)} Move to <ChevronRight className="ml-auto size-4 text-subtle" aria-hidden />
              </RadixContextMenu.SubTrigger>
              <RadixContextMenu.Portal>
                <RadixContextMenu.SubContent sideOffset={4} className={panel}>
                  {['Design', 'Research', 'Archive'].map((folder) => (
                    <RadixContextMenu.Item key={folder} className={item} onSelect={() => setLast(`Moved to ${folder}`)}>
                      {folder}
                    </RadixContextMenu.Item>
                  ))}
                </RadixContextMenu.SubContent>
              </RadixContextMenu.Portal>
            </RadixContextMenu.Sub>
            <RadixContextMenu.Item className={item} disabled>
              {icon(Share2)} Share (no permission)
            </RadixContextMenu.Item>
            <RadixContextMenu.Separator className="my-1 h-px bg-border" />
            <RadixContextMenu.Item className={cn(item, 'text-danger data-[highlighted]:bg-danger-soft')} onSelect={() => setLast('Moved to Trash')}>
              <Trash2 className="size-4" aria-hidden /> Move to Trash {kbd('⌫')}
            </RadixContextMenu.Item>
          </RadixContextMenu.Content>
        </RadixContextMenu.Portal>
      </RadixContextMenu.Root>
      <p role="status" className="h-4 text-xs text-muted">{last}</p>
    </div>
  )
}
