import { useId, useState, type DragEvent } from 'react'
import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface KanbanBoardProps {
  showAvatars?: boolean
  /** Limit cards in the "In progress" column (WIP limit). */
  wipLimit?: number
}

type Column = 'todo' | 'doing' | 'done'
interface Card {
  id: string
  title: string
  column: Column
  tag: string
  owner: string
}

const columns: { id: Column; title: string }[] = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'In progress' },
  { id: 'done', title: 'Done' },
]

const initial: Card[] = [
  { id: '1', title: 'Map the returns journey', column: 'todo', tag: 'Research', owner: 'AL' },
  { id: '2', title: 'Variant selector edge cases', column: 'todo', tag: 'Design', owner: 'JO' },
  { id: '3', title: 'Basket drawer motion', column: 'doing', tag: 'Design', owner: 'MA' },
  { id: '4', title: 'Payment error copy', column: 'doing', tag: 'Content', owner: 'PS' },
  { id: '5', title: 'Checkout a11y audit', column: 'done', tag: 'QA', owner: 'AL' },
]

/**
 * A kanban board with native drag and drop between columns, a WIP limit,
 * and arrow buttons that move cards without dragging.
 */
export default function KanbanBoard({ showAvatars = true, wipLimit = 3 }: KanbanBoardProps) {
  const uid = useId()
  const [cards, setCards] = useState(initial)
  const [over, setOver] = useState<Column | null>(null)
  const [message, setMessage] = useState('')

  const move = (id: string, column: Column) => {
    const card = cards.find((c) => c.id === id)
    if (!card || card.column === column) return
    if (column === 'doing' && cards.filter((c) => c.column === 'doing').length >= wipLimit) {
      setMessage(`“In progress” is at its limit of ${wipLimit}. Finish something first.`)
      return
    }
    setCards((list) => list.map((c) => (c.id === id ? { ...c, column } : c)))
    setMessage(`Moved “${card.title}” to ${columns.find((c) => c.id === column)?.title}`)
  }

  const onDrop = (event: DragEvent, column: Column) => {
    event.preventDefault()
    setOver(null)
    move(event.dataTransfer.getData('text/plain'), column)
  }

  return (
    <div className="w-full max-w-3xl">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-3">
        {columns.map((column, colIndex) => {
          const items = cards.filter((card) => card.column === column.id)
          const atLimit = column.id === 'doing' && items.length >= wipLimit
          return (
            <section
              key={column.id}
              aria-label={column.title}
              onDragOver={(event) => {
                event.preventDefault()
                setOver(column.id)
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(event) => onDrop(event, column.id)}
              className={cn('flex min-h-48 flex-col rounded-xl border bg-surface-2/60 p-2 transition-colors', over === column.id ? 'border-accent bg-accent-soft/50' : 'border-border')}
            >
              <h3 className="flex items-center justify-between px-1.5 pt-1 pb-2 text-xs font-semibold">
                {column.title}
                <span className={cn('font-mono text-2xs', atLimit ? 'text-warning' : 'text-subtle')}>
                  {items.length}
                  {column.id === 'doing' && `/${wipLimit}`}
                </span>
              </h3>
              <ul className="flex flex-col gap-2">
                {items.map((card) => (
                  <li key={card.id} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', card.id)} className="cursor-grab active:cursor-grabbing">
                    <motion.div
                      layoutId={`${uid}-${card.id}`}
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                      className="group rounded-lg border border-border bg-surface p-2.5 shadow-xs"
                    >
                    <p className="text-sm font-medium">{card.title}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="rounded-sm bg-surface-2 px-1.5 py-0.5 text-2xs text-muted">{card.tag}</span>
                      {showAvatars && <span className="grid size-5 place-items-center rounded-full bg-fg text-[9px] font-semibold text-inverse" aria-label={`Owner ${card.owner}`}>{card.owner}</span>}
                      <span className="ml-auto flex opacity-70 group-focus-within:opacity-100 group-hover:opacity-100">
                        <button type="button" disabled={colIndex === 0} onClick={() => move(card.id, columns[colIndex - 1]!.id)} aria-label={`Move “${card.title}” left`} className="grid size-6 place-items-center rounded-sm text-muted hover:bg-surface-2 disabled:opacity-30">
                          <ChevronLeft className="size-3.5" aria-hidden />
                        </button>
                        <button type="button" disabled={colIndex === columns.length - 1} onClick={() => move(card.id, columns[colIndex + 1]!.id)} aria-label={`Move “${card.title}” right`} className="grid size-6 place-items-center rounded-sm text-muted hover:bg-surface-2 disabled:opacity-30">
                          <ChevronRight className="size-3.5" aria-hidden />
                        </button>
                      </span>
                    </div>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-5 text-center text-xs text-muted">
        {message}
      </p>
    </div>
  )
}
