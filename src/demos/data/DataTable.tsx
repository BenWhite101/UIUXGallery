import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface DataTableProps {
  density?: 'compact' | 'comfortable'
  selectable?: boolean
  striped?: boolean
}

type Status = 'Paid' | 'Pending' | 'Overdue' | 'Refunded'
interface Row {
  id: string
  customer: string
  email: string
  amount: number
  status: Status
  date: string
}

const rows: Row[] = [
  { id: 'INV-2041', customer: 'Northwind Traders', email: 'finance@northwind.co', amount: 4200, status: 'Paid', date: '2026-12-11' },
  { id: 'INV-2040', customer: 'Lumen Studio', email: 'hello@lumen.studio', amount: 1280, status: 'Pending', date: '2026-12-09' },
  { id: 'INV-2039', customer: 'Okafor & Sons', email: 'accounts@okafor.uk', amount: 860, status: 'Overdue', date: '2026-11-28' },
  { id: 'INV-2038', customer: 'Fjord Analytics', email: 'billing@fjord.ai', amount: 12400, status: 'Paid', date: '2026-11-24' },
  { id: 'INV-2037', customer: 'Maple Health', email: 'ap@maplehealth.ca', amount: 2350, status: 'Refunded', date: '2026-11-19' },
  { id: 'INV-2036', customer: 'Arbor Coffee', email: 'team@arbor.coffee', amount: 640, status: 'Paid', date: '2026-11-15' },
  { id: 'INV-2035', customer: 'Kestrel Labs', email: 'ops@kestrel.dev', amount: 3100, status: 'Pending', date: '2026-11-10' },
]

const statusStyle: Record<Status, string> = {
  Paid: 'bg-success-soft text-success',
  Pending: 'bg-warning-soft text-warning',
  Overdue: 'bg-danger-soft text-danger',
  Refunded: 'bg-surface-2 text-muted',
}

type SortKey = 'customer' | 'amount' | 'date'

/** A data table with sortable columns, search, status filter, row selection and a bulk-action bar. */
export default function DataTable({ density = 'comfortable', selectable = true, striped = false }: DataTableProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Status | 'All'>('All')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'date', dir: 'desc' })
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const visible = useMemo(() => {
    const q = query.toLowerCase()
    return rows
      .filter((row) => (status === 'All' || row.status === status) && (row.customer.toLowerCase().includes(q) || row.id.toLowerCase().includes(q)))
      .sort((a, b) => {
        const av = a[sort.key]
        const bv = b[sort.key]
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv))
        return sort.dir === 'asc' ? cmp : -cmp
      })
  }, [query, status, sort])

  const allSelected = visible.length > 0 && visible.every((row) => selected.has(row.id))
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(visible.map((row) => row.id)))
  const toggle = (id: string) =>
    setSelected((set) => {
      const next = new Set(set)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const header = (key: SortKey, label: string, align: 'left' | 'right' = 'left') => {
    const active = sort.key === key
    const Icon = active ? (sort.dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown
    return (
      <th scope="col" aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={cn('px-3 py-2 font-medium', align === 'right' && 'text-right')}>
        <button type="button" onClick={() => setSort({ key, dir: active && sort.dir === 'desc' ? 'asc' : 'desc' })} className={cn('inline-flex items-center gap-1 rounded-sm hover:text-fg', active && 'text-fg')}>
          {label}
          <Icon className={cn('size-3', !active && 'opacity-40')} aria-hidden />
        </button>
      </th>
    )
  }

  const pad = density === 'compact' ? 'py-1.5' : 'py-3'
  const money = (n: number) => n.toLocaleString('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })

  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
        {selected.size > 0 ? (
          <div className="flex h-8 flex-1 items-center gap-3 text-sm" role="status">
            <span className="font-medium">{selected.size} selected</span>
            <button type="button" className="h-7 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-surface-2">Send reminder</button>
            <button type="button" className="h-7 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-surface-2">Export CSV</button>
            <button type="button" onClick={() => setSelected(new Set())} className="ml-auto text-xs text-muted hover:text-fg">Clear</button>
          </div>
        ) : (
          <>
            <div className="relative min-w-40 flex-1">
              <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle" aria-hidden />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search invoices…" aria-label="Search invoices" className="h-8 w-full rounded-md border border-border bg-surface pr-2 pl-8 text-sm" />
            </div>
            <div role="group" aria-label="Filter by status" className="flex gap-1">
              {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((option) => (
                <button key={option} type="button" aria-pressed={status === option} onClick={() => setStatus(option)} className={cn('h-8 rounded-md px-2.5 text-xs font-medium', status === option ? 'bg-fg text-inverse' : 'text-muted hover:bg-surface-2 hover:text-fg')}>
                  {option}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">Invoices, sortable by customer, amount and date</caption>
          <thead className="border-b border-border bg-surface-2/50 text-left text-xs text-muted">
            <tr>
              {selectable && (
                <th scope="col" className="w-10 px-3">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all invoices" className="size-4 accent-[var(--accent)]" />
                </th>
              )}
              {header('customer', 'Customer')}
              <th scope="col" className="px-3 py-2 font-medium">Status</th>
              {header('amount', 'Amount', 'right')}
              {header('date', 'Date', 'right')}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visible.map((row, i) => (
              <tr key={row.id} className={cn('transition-colors hover:bg-surface-2/60', selected.has(row.id) && 'bg-accent-soft/60 hover:bg-accent-soft', striped && i % 2 === 1 && !selected.has(row.id) && 'bg-surface-2/40')}>
                {selectable && (
                  <td className="px-3">
                    <input type="checkbox" checked={selected.has(row.id)} onChange={() => toggle(row.id)} aria-label={`Select ${row.id}`} className="size-4 accent-[var(--accent)]" />
                  </td>
                )}
                <td className={cn('px-3', pad)}>
                  <p className="font-medium">{row.customer}</p>
                  <p className="text-xs text-subtle">{row.id} · {row.email}</p>
                </td>
                <td className={cn('px-3', pad)}>
                  <span className={cn('inline-flex rounded-sm px-1.5 py-0.5 text-2xs font-medium', statusStyle[row.status])}>{row.status}</span>
                </td>
                <td className={cn('px-3 text-right tabular-nums', pad)}>{money(row.amount)}</td>
                <td className={cn('px-3 text-right text-muted tabular-nums', pad)}>{new Date(row.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No invoices match. Try another search or status.</p>}
      </div>
    </div>
  )
}
