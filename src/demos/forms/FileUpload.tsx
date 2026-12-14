import { useEffect, useId, useRef, useState, type DragEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleAlert, CircleCheck, FileImage, FileText, UploadCloud, X } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface FileUploadProps {
  maxSizeMb?: number
  multiple?: boolean
  accept?: 'images' | 'documents' | 'any'
}

interface Item {
  id: number
  name: string
  size: number
  progress: number
  error?: string
  kind: 'image' | 'doc'
}

const acceptMap = { images: 'image/*', documents: '.pdf,.doc,.docx,.txt', any: '' }
const format = (bytes: number) => (bytes > 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

/**
 * Drag-and-drop upload with a click fallback, per-file progress, size validation
 * and cancel. Uploads are simulated locally; nothing leaves the browser.
 */
export default function FileUpload({ maxSizeMb = 5, multiple = true, accept = 'any' }: FileUploadProps) {
  const [items, setItems] = useState<Item[]>([])
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)
  const id = useId()

  useEffect(() => {
    if (!items.some((item) => !item.error && item.progress < 100)) return
    const timer = window.setInterval(() => {
      setItems((list) => list.map((item) => (item.error || item.progress >= 100 ? item : { ...item, progress: Math.min(100, item.progress + 6 + Math.random() * 14) })))
    }, 180)
    return () => window.clearInterval(timer)
  }, [items])

  const add = (files: FileList | null) => {
    if (!files) return
    const incoming = Array.from(files).slice(0, multiple ? 10 : 1).map<Item>((file) => ({
      id: ++nextId.current,
      name: file.name,
      size: file.size,
      progress: 0,
      kind: file.type.startsWith('image/') ? 'image' : 'doc',
      error: file.size > maxSizeMb * 1_048_576 ? `Larger than ${maxSizeMb} MB` : undefined,
    }))
    setItems((list) => (multiple ? [...list, ...incoming] : incoming))
  }

  const addSamples = () =>
    setItems((list) => [
      ...list,
      { id: ++nextId.current, name: 'brand-guidelines.pdf', size: 2_400_000, progress: 0, kind: 'doc' },
      { id: ++nextId.current, name: 'hero-photo.jpg', size: 9_800_000, progress: 0, kind: 'image', error: `Larger than ${maxSizeMb} MB` },
    ])

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    add(event.dataTransfer.files)
  }

  return (
    <div className="w-full max-w-md">
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'relative flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors duration-150',
          dragging ? 'border-accent bg-accent-soft' : 'border-border bg-surface hover:border-border-strong',
        )}
      >
        <motion.span animate={{ y: dragging ? -4 : 0 }} className="grid size-11 place-items-center rounded-full bg-surface-2 text-muted">
          <UploadCloud className="size-5" aria-hidden />
        </motion.span>
        <p className="mt-3 text-sm font-medium">
          {dragging ? 'Drop to upload' : 'Drag files here, or '}
          {!dragging && (
            <button type="button" onClick={() => inputRef.current?.click()} className="text-accent-text underline-offset-2 hover:underline">
              browse
            </button>
          )}
        </p>
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {accept === 'images' ? 'PNG, JPG or WebP' : accept === 'documents' ? 'PDF, Word or text' : 'Any file type'} up to {maxSizeMb} MB
        </p>
        <button type="button" onClick={addSamples} className="mt-3 text-xs text-subtle underline-offset-2 hover:text-fg hover:underline">
          Add sample files
        </button>
        <input ref={inputRef} type="file" multiple={multiple} accept={acceptMap[accept]} className="sr-only" aria-describedby={`${id}-hint`} aria-label="Upload files" onChange={(event) => add(event.target.files)} />
      </div>

      <ul className="mt-3 flex flex-col gap-2" aria-label="Uploads">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const done = !item.error && item.progress >= 100
            const Icon = item.kind === 'image' ? FileImage : FileText
            return (
              <motion.li key={item.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 12 }} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-2.5">
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-md', item.error ? 'bg-danger-soft text-danger' : 'bg-surface-2 text-muted')}>
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium">{item.name}</span>
                    <span className="shrink-0 text-xs text-subtle">{format(item.size)}</span>
                  </div>
                  {item.error ? (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-danger">
                      <CircleAlert className="size-3" aria-hidden /> {item.error}
                    </p>
                  ) : (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-label={`Uploading ${item.name}`} aria-valuenow={Math.round(item.progress)} aria-valuemin={0} aria-valuemax={100}>
                        <div className={cn('h-full rounded-full transition-[width] duration-200', done ? 'bg-success' : 'bg-accent')} style={{ width: `${item.progress}%` }} />
                      </div>
                      <span className="w-9 text-right text-2xs text-subtle tabular-nums">{done ? <CircleCheck className="ml-auto size-3.5 text-success" aria-label="Uploaded" /> : `${Math.round(item.progress)}%`}</span>
                    </div>
                  )}
                </div>
                <button type="button" aria-label={done ? `Remove ${item.name}` : `Cancel ${item.name}`} onClick={() => setItems((list) => list.filter((candidate) => candidate.id !== item.id))} className="grid size-7 shrink-0 place-items-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg">
                  <X className="size-3.5" aria-hidden />
                </button>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </div>
  )
}
