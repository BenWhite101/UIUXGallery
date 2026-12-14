import { useMemo, useState, type KeyboardEvent } from 'react'
import { ArrowRight, Calculator, CalendarPlus, FileText, Search, Settings, UserPlus, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface CommandMenuProps {
  placeholder?: string
  showShortcuts?: boolean
  showGroups?: boolean
}

interface Command {
  id: string
  label: string
  group: 'Suggestions' | 'Actions' | 'Settings'
  icon: LucideIcon
  shortcut?: string
}

const commands: Command[] = [
  { id: 'doc', label: 'New document', group: 'Suggestions', icon: FileText, shortcut: 'N' },
  { id: 'event', label: 'Schedule meeting', group: 'Suggestions', icon: CalendarPlus, shortcut: 'M' },
  { id: 'invite', label: 'Invite teammate', group: 'Actions', icon: UserPlus, shortcut: 'I' },
  { id: 'calc', label: 'Open calculator', group: 'Actions', icon: Calculator },
  { id: 'prefs', label: 'Preferences', group: 'Settings', icon: Settings, shortcut: ',' },
]

/**
 * An inline command palette: type to filter, arrows to move, Enter to run.
 * Uses the combobox + listbox pattern with aria-activedescendant, so focus
 * stays in the input while the highlighted option is announced.
 */
export default function CommandMenu({ placeholder = 'Type a command or search…', showShortcuts = true, showGroups = true }: CommandMenuProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [ran, setRan] = useState<string | null>(null)

  const results = useMemo(() => commands.filter((command) => command.label.toLowerCase().includes(query.trim().toLowerCase())), [query])

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((i) => (i + 1) % Math.max(results.length, 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => (i - 1 + results.length) % Math.max(results.length, 1))
    } else if (event.key === 'Enter' && results[active]) {
      setRan(results[active].label)
    }
  }

  let lastGroup = ''
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
      <div className="flex items-center gap-2.5 border-b border-border px-3.5">
        <Search className="size-4 text-subtle" aria-hidden />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded="true"
          aria-controls="cmd-demo-list"
          aria-activedescendant={results[active] ? `cmd-demo-${results[active].id}` : undefined}
          aria-label="Command"
          className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-subtle"
        />
      </div>
      <div id="cmd-demo-list" role="listbox" aria-label="Commands" className="max-h-64 overflow-y-auto p-1.5">
        {results.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No commands match “{query}”.</p>}
        {results.map((command, index) => {
          const header = showGroups && command.group !== lastGroup ? command.group : null
          lastGroup = command.group
          return (
            <div key={command.id}>
              {header && <p className="px-2 pt-2 pb-1 text-2xs font-medium tracking-wide text-subtle uppercase">{header}</p>}
              <div
                id={`cmd-demo-${command.id}`}
                role="option"
                aria-selected={index === active}
                onPointerMove={() => setActive(index)}
                onClick={() => setRan(command.label)}
                className={cn('flex h-9 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm', index === active ? 'bg-surface-2 text-fg' : 'text-muted')}
              >
                <command.icon className="size-4" aria-hidden />
                <span className="flex-1">{command.label}</span>
                {showShortcuts && command.shortcut && (
                  <kbd className="rounded-[4px] border border-border px-1.5 font-mono text-2xs text-subtle">⌘{command.shortcut}</kbd>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex items-center justify-between border-t border-border bg-surface-2/50 px-3.5 py-2 text-xs text-subtle" aria-live="polite">
        <span>{ran ? `Ran “${ran}”` : '↑↓ to navigate · ↵ to run'}</span>
        <ArrowRight className="size-3.5" aria-hidden />
      </div>
    </div>
  )
}
