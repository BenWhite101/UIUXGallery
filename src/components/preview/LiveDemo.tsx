import { Suspense, type CSSProperties } from 'react'
import type { AnyComponentEntry, ControlValue } from '@/types/registry'
import { getDemoComponent } from '@/registry'
import { cn } from '@/lib/cn'
import { DemoErrorBoundary } from './DemoErrorBoundary'

export type PreviewTheme = 'inherit' | 'light' | 'dark'

interface LiveDemoProps {
  entry: AnyComponentEntry
  props?: Record<string, ControlValue | undefined>
  theme?: PreviewTheme
  className?: string
  compact?: boolean
  /** Inline CSS variables, used by the playground's global style controls. */
  style?: CSSProperties
}

function DemoSpinner() {
  return (
    <div role="status" aria-label="Loading preview" className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-pulse rounded-full bg-border-strong"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  )
}

/**
 * Renders a registry entry's demo inside a container-query context and an
 * optional theme scope. Nested `[data-theme]` lets a preview be light inside a
 * dark app (and vice versa) because every style resolves through tokens.
 */
export function LiveDemo({ entry, props, theme = 'inherit', className, compact, style }: LiveDemoProps) {
  const Demo = getDemoComponent(entry)
  const merged = { ...entry.defaultProps, ...props }
  return (
    <div
      data-theme={theme === 'inherit' ? undefined : theme}
      className={cn('@container flex size-full items-center justify-center text-fg', className)}
      style={style}
    >
      <DemoErrorBoundary resetKey={JSON.stringify(merged)} compact={compact}>
        <Suspense fallback={<DemoSpinner />}>
          <Demo {...merged} />
        </Suspense>
      </DemoErrorBoundary>
    </div>
  )
}
