import { useMemo, useState, type KeyboardEvent } from 'react'
import { Popover } from 'radix-ui'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface DatePickerProps {
  mode?: 'single' | 'range'
  weekStartsOn?: 'monday' | 'sunday'
  disablePast?: boolean
  inline?: boolean
}

const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && a.toDateString() === b.toDateString()
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const fmt = (date: Date | null) => (date ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

function Calendar({ mode, weekStartsOn, disablePast, start, end, onSelect }: { mode: 'single' | 'range'; weekStartsOn: 0 | 1; disablePast: boolean; start: Date | null; end: Date | null; onSelect: (date: Date) => void }) {
  const today = startOfDay(new Date())
  const [month, setMonth] = useState(() => new Date((start ?? today).getFullYear(), (start ?? today).getMonth(), 1))
  const [focused, setFocused] = useState<Date>(start ?? today)
  const [hover, setHover] = useState<Date | null>(null)

  const days = useMemo(() => {
    const offset = (month.getDay() - weekStartsOn + 7) % 7
    return Array.from({ length: 42 }, (_, i) => addDays(month, i - offset))
  }, [month, weekStartsOn])

  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + weekStartsOn + i).toLocaleDateString('en-GB', { weekday: 'short' }))

  const moveFocus = (date: Date) => {
    setFocused(date)
    if (date.getMonth() !== month.getMonth()) setMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    window.requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-date="${date.toDateString()}"]`)?.focus())
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (event.key in map) {
      event.preventDefault()
      moveFocus(addDays(focused, map[event.key]!))
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault()
      moveFocus(new Date(focused.getFullYear(), focused.getMonth() + (event.key === 'PageUp' ? -1 : 1), focused.getDate()))
    }
  }

  const rangeEnd = end ?? (mode === 'range' && start ? hover : null)

  return (
    <div className="w-[17.5rem] select-none">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="grid size-8 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg">
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <p className="text-sm font-semibold" aria-live="polite">
          {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </p>
        <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="grid size-8 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg">
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
      <table role="grid" className="w-full border-collapse" onKeyDown={onKeyDown} aria-label={month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}>
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th key={day} scope="col" abbr={day} className="h-8 text-2xs font-medium text-subtle">
                {day.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {days.slice(week * 7, week * 7 + 7).map((date) => {
                const outside = date.getMonth() !== month.getMonth()
                const disabled = disablePast && date < today
                const selected = sameDay(date, start) || sameDay(date, end)
                const lo = start && rangeEnd ? (start < rangeEnd ? start : rangeEnd) : null
                const hi = start && rangeEnd ? (start < rangeEnd ? rangeEnd : start) : null
                const inRange = !!lo && !!hi && date > lo && date < hi
                return (
                  <td key={date.toISOString()} className={cn('p-0 text-center', inRange && 'bg-accent-soft')}>
                    <button
                      type="button"
                      data-date={date.toDateString()}
                      tabIndex={sameDay(date, focused) ? 0 : -1}
                      disabled={disabled}
                      aria-selected={selected}
                      aria-current={sameDay(date, today) ? 'date' : undefined}
                      aria-label={date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      onClick={() => {
                        setFocused(date)
                        onSelect(date)
                      }}
                      onPointerEnter={() => setHover(date)}
                      className={cn(
                        'relative mx-auto grid size-9 place-items-center rounded-md text-sm tabular-nums transition-colors',
                        outside ? 'text-subtle/60' : 'text-fg',
                        !selected && !disabled && 'hover:bg-surface-2',
                        selected && 'bg-accent font-medium text-accent-fg',
                        disabled && 'cursor-not-allowed text-subtle/40 line-through',
                      )}
                    >
                      {date.getDate()}
                      {sameDay(date, today) && !selected && <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-accent" />}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Accessible date (or range) picker with grid keyboard navigation, built on Radix Popover. */
export default function DatePicker({ mode = 'single', weekStartsOn = 'monday', disablePast = true, inline = false }: DatePickerProps) {
  const [start, setStart] = useState<Date | null>(null)
  const [end, setEnd] = useState<Date | null>(null)
  const [open, setOpen] = useState(false)

  const select = (date: Date) => {
    if (mode === 'single') {
      setStart(date)
      setOpen(false)
    } else if (!start || end) {
      setStart(date)
      setEnd(null)
    } else {
      const [a, b] = date < start ? [date, start] : [start, date]
      setStart(a)
      setEnd(b)
      setOpen(false)
    }
  }

  const label = mode === 'single' ? fmt(start) : start ? `${fmt(start)} – ${end ? fmt(end) : '…'}` : ''
  const calendar = <Calendar key={mode} mode={mode} weekStartsOn={weekStartsOn === 'monday' ? 1 : 0} disablePast={disablePast} start={start} end={end} onSelect={select} />

  if (inline) return <div className="rounded-xl border border-border bg-surface p-3 shadow-sm">{calendar}</div>

  return (
    <div className="w-full max-w-xs">
      <p id="date-label" className="mb-1.5 text-sm font-medium">
        {mode === 'single' ? 'Delivery date' : 'Stay dates'}
      </p>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger aria-labelledby="date-label date-value" className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-border bg-surface px-3 text-left text-sm shadow-xs transition-colors hover:border-border-strong data-[state=open]:border-accent data-[state=open]:ring-3 data-[state=open]:ring-accent/20">
          <CalendarDays className="size-4 text-subtle" aria-hidden />
          <span id="date-value" className={label ? 'text-fg' : 'text-subtle'}>
            {label || (mode === 'single' ? 'Choose a date' : 'Check-in – check-out')}
          </span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content sideOffset={6} align="start" className="z-50 rounded-xl border border-border bg-surface p-3 text-fg shadow-lg data-[state=open]:animate-[popover-in_160ms_var(--ease-out)]">
            {calendar}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
