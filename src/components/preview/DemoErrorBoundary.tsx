import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RotateCcw, TriangleAlert } from 'lucide-react'

interface Props {
  children: ReactNode
  /** Changing this key resets the boundary (e.g. when props change). */
  resetKey?: unknown
  compact?: boolean
}

interface State {
  error: Error | null
}

/** Contains failures inside a single preview so one broken demo never takes down the page. */
export class DemoErrorBoundary extends Component<Props, State> {
  override state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error('[preview]', error, info.componentStack)
  }

  override componentDidUpdate(previous: Props) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) this.setState({ error: null })
  }

  override render() {
    if (!this.state.error) return this.props.children
    const isChunkError = /fetch|import|chunk/i.test(this.state.error.message)
    return (
      <div role="alert" className="flex flex-col items-center gap-2 p-4 text-center">
        <TriangleAlert className="size-5 text-warning" aria-hidden />
        <p className="text-sm font-medium text-fg">
          {isChunkError ? 'This preview could not be downloaded' : 'This preview hit an error'}
        </p>
        {!this.props.compact && (
          <p className="max-w-xs text-xs text-muted">
            {isChunkError ? 'Check your connection, then try again.' : this.state.error.message}
          </p>
        )}
        <button
          type="button"
          onClick={() => (isChunkError ? window.location.reload() : this.setState({ error: null }))}
          className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-fg hover:bg-surface-2"
        >
          <RotateCcw className="size-3.5" aria-hidden /> Try again
        </button>
      </div>
    )
  }
}
