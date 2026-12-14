import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, Info, X } from 'lucide-react'

type ToastTone = 'default' | 'success'

interface Toast {
  id: number
  message: string
  tone: ToastTone
  action?: { label: string; onClick: () => void }
}

interface ToastContextValue {
  notify: (message: string, options?: { tone?: ToastTone; action?: Toast['action'] }) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

/** App-level toasts for lightweight confirmation ("Added to favourites", "Copied"). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), [])

  const notify = useCallback<ToastContextValue['notify']>(
    (message, options) => {
      const id = ++nextId.current
      setToasts((list) => [...list.slice(-2), { id, message, tone: options?.tone ?? 'default', action: options?.action }])
      window.setTimeout(() => dismiss(id), 3600)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', duration: 0.4, bounce: 0.2 }}
              className="pointer-events-auto flex items-center gap-3 rounded-lg bg-fg py-2 pr-2 pl-3 text-sm text-inverse shadow-lg"
            >
              {toast.tone === 'success' ? (
                <CircleCheck className="size-4 shrink-0 text-success" aria-hidden />
              ) : (
                <Info className="size-4 shrink-0 opacity-70" aria-hidden />
              )}
              <span>{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  className="rounded-md px-2 py-1 text-xs font-semibold underline-offset-2 hover:underline"
                  onClick={() => {
                    toast.action?.onClick()
                    dismiss(toast.id)
                  }}
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(toast.id)}
                className="grid size-6 place-items-center rounded-md opacity-60 transition-opacity hover:opacity-100"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
