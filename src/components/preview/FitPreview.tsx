import { useLayoutEffect, useRef, useState } from 'react'
import type { AnyComponentEntry, ControlValue } from '@/types/registry'
import { LiveDemo } from './LiveDemo'

interface FitPreviewProps {
  entry: AnyComponentEntry
  props?: Record<string, ControlValue | undefined>
  /** Upper bound for the scale; the preview shrinks further only if it would overflow. */
  maxScale?: number
}

/**
 * Renders a live demo scaled to fit its box: the demo is laid out at a virtual
 * width of (box width / maxScale), then scaled down further if it is taller than
 * the box. A ResizeObserver keeps it fitted as the demo's content changes.
 * The demo stays fully interactive; transforms don't affect hit-testing.
 */
export function FitPreview({ entry, props, maxScale = 1 }: FitPreviewProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState({ width: 0, scale: maxScale })

  useLayoutEffect(() => {
    const outer = outerRef.current
    const inner = innerRef.current
    if (!outer || !inner) return
    const measure = () => {
      const width = outer.clientWidth / maxScale
      inner.style.width = `${width}px`
      const fitHeight = (outer.clientHeight - 8) / Math.max(inner.scrollHeight, 1)
      const scale = Math.min(maxScale, fitHeight)
      setLayout((current) => (Math.abs(current.scale - scale) > 0.005 || current.width !== width ? { width, scale } : current))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(outer)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [maxScale])

  return (
    <div ref={outerRef} className="absolute inset-0 overflow-hidden">
      <div
        ref={innerRef}
        className="absolute top-1/2 left-1/2"
        style={{ width: layout.width || undefined, transform: `translate(-50%, -50%) scale(${layout.scale})` }}
      >
        <LiveDemo entry={entry} props={props} compact className="p-4" />
      </div>
    </div>
  )
}
