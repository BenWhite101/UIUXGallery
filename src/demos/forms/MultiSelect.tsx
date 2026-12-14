import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface MultiSelectProps {
  max?: number
  allowCreate?: boolean
  placeholder?: string
}

const allOptions = ['Design systems', 'Accessibility', 'Motion', 'Prototyping', 'Research', 'Typography', 'Front-end', 'Illustration', 'Copywriting']

/**
 * Tag-style multi-select with type-ahead filtering, keyboard selection,
 * Backspace to remove the last tag, an optional limit and inline creation.
 */
export default function MultiSelect({ max = 5, allowCreate = true, placeholder = 'Add skills…' }: MultiSelectProps) {
  const [selected, setSelected] = useState<string[]>(['Design systems', 'Motion'])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [options, setOptions] = useState(allOptions)
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()

  const filtered = useMemo(() => options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase())), [options, query])
  const canCreate = allowCreate && query.trim() && !options.some((option) => option.toLowerCase() === query.trim().toLowerCase())
  const items = canCreate ? [...filtered, `Create “${query.trim()}”`] : filtered
  const full = selected.length >= max

  const toggle = (option: string) => {
    if (option.startsWith('Create “')) {
      const created = query.trim()
      setOptions((list) => [...list, created])
      if (!full) setSelected((list) => [...list, created])
      setQuery('')
      return
    }
    setSelected((list) => (list.includes(option) ? list.filter((item) => item !== option) : full ? list : [...list, option]))
    setQuery('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, items.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (event.key === 'Enter' && open && items[active]) {
      event.preventDefault()
      toggle(items[active])
    } else if (event.key === 'Backspace' && !query && selected.length) {
      setSelected((list) => list.slice(0, -1))
    } else if (event.key === 'Escape') setOpen(false)
  }

  return (
    <div className="relative w-full max-w-sm">
      <label htmlFor={id} className="text-sm font-medium">
        Skills
      </label>
      <div
        onClick={() => inputRef.current?.focus()}
        className="mt-1.5 flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface py-1.5 pr-8 pl-1.5 shadow-xs transition-colors focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/20"
      >
        <AnimatePresence initial={false}>
          {selected.map((item) => (
            <motion.span
              key={item}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="inline-flex h-6 items-center gap-1 rounded-md bg-accent-soft pr-0.5 pl-2 text-xs font-medium text-accent-text"
            >
              {item}
              <button type="button" aria-label={`Remove ${item}`} onClick={() => toggle(item)} className="grid size-5 place-items-center rounded-sm hover:bg-accent/15">
                <X className="size-3" aria-hidden />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          ref={inputRef}
          id={id}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
            setActive(0)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          placeholder={selected.length ? '' : placeholder}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && items[active] ? `${id}-opt-${active}` : undefined}
          aria-describedby={`${id}-hint`}
          className="h-6 min-w-24 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-subtle"
        />
        <ChevronDown className={cn('absolute top-[38px] right-2.5 size-4 text-subtle transition-transform', open && 'rotate-180')} aria-hidden />
      </div>
      <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted" aria-live="polite">
        {selected.length} of {max} selected{full ? ' · limit reached' : ''}
      </p>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            aria-multiselectable="true"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-[72px] z-20 max-h-52 w-full overflow-auto rounded-lg border border-border bg-surface p-1 shadow-lg"
          >
            {items.length === 0 && <li className="px-2.5 py-2 text-sm text-muted">No matches</li>}
            {items.map((option, index) => {
              const checked = selected.includes(option)
              const disabled = !checked && full && !option.startsWith('Create')
              return (
                <li
                  key={option}
                  id={`${id}-opt-${index}`}
                  role="option"
                  aria-selected={checked}
                  aria-disabled={disabled || undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => !disabled && toggle(option)}
                  onPointerMove={() => setActive(index)}
                  className={cn('flex h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm', index === active && 'bg-surface-2', disabled && 'cursor-not-allowed opacity-40')}
                >
                  <span className={cn('grid size-4 place-items-center rounded-[4px] border', checked ? 'border-accent bg-accent text-accent-fg' : 'border-border-strong')}>
                    {checked && <Check className="size-3" strokeWidth={3} aria-hidden />}
                  </span>
                  {option}
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
