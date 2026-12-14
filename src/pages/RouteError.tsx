import { isRouteErrorResponse, useRouteError } from 'react-router'
import { RotateCcw, TriangleAlert } from 'lucide-react'

/** Last-resort error screen for errors thrown outside a preview boundary. */
export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error'
  const isChunk = /dynamically imported module|Failed to fetch/i.test(message)
  return (
    <div className="grid min-h-dvh place-items-center bg-bg p-6 text-fg">
      <div role="alert" className="max-w-md text-center">
        <div className="mx-auto mb-4 grid size-11 place-items-center rounded-lg border border-border bg-surface">
          <TriangleAlert className="size-5 text-warning" aria-hidden />
        </div>
        <h1 className="text-lg font-semibold">{isChunk ? 'A new version is available' : 'Something went wrong'}</h1>
        <p className="mt-1 text-sm text-muted">
          {isChunk ? 'Part of the app couldn’t load, usually because it was just updated. Reloading fixes it.' : message}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 inline-flex h-9 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
        >
          <RotateCcw className="size-4" aria-hidden /> Reload
        </button>
      </div>
    </div>
  )
}
