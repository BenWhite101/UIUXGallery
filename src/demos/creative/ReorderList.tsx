import { useState } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface ReorderListProps {
  showHandles?: boolean
  density?: 'comfortable' | 'compact'
}

interface Task {
  id: string
  title: string
  tag: string
}

const initial: Task[] = [
  { id: 'a', title: 'Audit onboarding drop-off', tag: 'Research' },
  { id: 'b', title: 'Prototype new checkout', tag: 'Design' },
  { id: 'c', title: 'Ship dark mode tokens', tag: 'Engineering' },
  { id: 'd', title: 'Write release notes', tag: 'Content' },
]

function Row({ task, index, total, move, showHandles, compact }: { task: Task; index: number; total: number; move: (from: number, to: number) => void; showHandles: boolean; compact: boolean }) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={task}
      dragListener={!showHandles}
      dragControls={controls}
      whileDrag={{ scale: 1.02, boxShadow: 'var(--shadow-lg)', zIndex: 1 }}
      className={cn('group relative flex items-center gap-3 rounded-lg border border-border bg-surface pr-1.5 shadow-xs', compact ? 'h-11 pl-2' : 'h-14 pl-2.5', !showHandles && 'cursor-grab active:cursor-grabbing')}
    >
      {showHandles && (
        <span
          onPointerDown={(event) => controls.start(event)}
          className="grid h-8 w-6 cursor-grab touch-none place-items-center rounded-sm text-subtle hover:bg-surface-2 hover:text-muted active:cursor-grabbing"
          aria-hidden
        >
          <GripVertical className="size-4" />
        </span>
      )}
      <span className="w-5 font-mono text-xs text-subtle tabular-nums">{index + 1}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{task.title}</span>
      <span className="hidden rounded-sm bg-surface-2 px-1.5 py-0.5 text-2xs text-muted sm:inline">{task.tag}</span>
      {/* Keyboard alternative to dragging (WCAG 2.5.7 Dragging Movements). */}
      <span className="flex opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        <button type="button" aria-label={`Move “${task.title}” up`} disabled={index === 0} onClick={() => move(index, index - 1)} className="grid size-7 place-items-center rounded-sm text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-30">
          <ArrowUp className="size-3.5" aria-hidden />
        </button>
        <button type="button" aria-label={`Move “${task.title}” down`} disabled={index === total - 1} onClick={() => move(index, index + 1)} className="grid size-7 place-items-center rounded-sm text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-30">
          <ArrowDown className="size-3.5" aria-hidden />
        </button>
      </span>
    </Reorder.Item>
  )
}

/** Drag to prioritise, with buttons as a non-drag alternative and a live announcement. */
export default function ReorderList({ showHandles = true, density = 'comfortable' }: ReorderListProps) {
  const [tasks, setTasks] = useState(initial)
  const [announcement, setAnnouncement] = useState('')

  const move = (from: number, to: number) => {
    setTasks((list) => {
      const next = [...list]
      const [item] = next.splice(from, 1)
      if (!item) return list
      next.splice(to, 0, item)
      setAnnouncement(`${item.title} moved to position ${to + 1} of ${list.length}`)
      return next
    })
  }

  return (
    <div className="w-full max-w-md">
      <p className="mb-2 text-xs font-medium text-subtle">Priorities this sprint</p>
      <Reorder.Group axis="y" values={tasks} onReorder={setTasks} className="flex flex-col gap-1.5">
        {tasks.map((task, index) => (
          <Row key={task.id} task={task} index={index} total={tasks.length} move={move} showHandles={showHandles} compact={density === 'compact'} />
        ))}
      </Reorder.Group>
      <p className="sr-only" aria-live="assertive">
        {announcement}
      </p>
    </div>
  )
}
