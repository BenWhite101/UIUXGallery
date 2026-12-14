import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import { Maximize2, Monitor, MoonStar, RotateCw, Smartphone, SunMedium, SunMoon, Tablet, X, Expand } from 'lucide-react'
import type { AnyComponentEntry, ControlValue } from '@/types/registry'
import { cn } from '@/lib/cn'
import { IconButton } from '@/components/ui/IconButton'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { LiveDemo, type PreviewTheme } from './LiveDemo'

export type ViewportPreset = 'full' | 'desktop' | 'tablet' | 'mobile'

const viewportWidths: Record<Exclude<ViewportPreset, 'full'>, number> = { desktop: 1280, tablet: 768, mobile: 375 }

interface PreviewStageProps {
  entry: AnyComponentEntry
  props: Record<string, ControlValue | undefined>
  minHeight?: number
  className?: string
  style?: CSSProperties
}

function Toolbar({
  viewport,
  setViewport,
  theme,
  setTheme,
  width,
  onRefresh,
  trailing,
}: {
  viewport: ViewportPreset
  setViewport: (value: ViewportPreset) => void
  theme: PreviewTheme
  setTheme: (value: PreviewTheme) => void
  width: number | null
  onRefresh: () => void
  trailing: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border px-2 py-1.5">
      <SegmentedControl
        size="sm"
        label="Viewport"
        value={viewport}
        onChange={setViewport}
        options={[
          { value: 'full', label: <Expand aria-hidden />, ariaLabel: 'Fill available width' },
          { value: 'desktop', label: <Monitor aria-hidden />, ariaLabel: 'Desktop, 1280 pixels' },
          { value: 'tablet', label: <Tablet aria-hidden />, ariaLabel: 'Tablet, 768 pixels' },
          { value: 'mobile', label: <Smartphone aria-hidden />, ariaLabel: 'Mobile, 375 pixels' },
        ]}
      />
      <span className="hidden font-mono text-2xs text-subtle tabular sm:inline" aria-live="polite">
        {width ? `${Math.round(width)}px` : ''}
      </span>
      <div className="ml-auto flex items-center gap-1">
        <SegmentedControl
          size="sm"
          label="Preview background"
          value={theme}
          onChange={setTheme}
          options={[
            { value: 'inherit', label: <SunMoon aria-hidden />, ariaLabel: 'Match app theme' },
            { value: 'light', label: <SunMedium aria-hidden />, ariaLabel: 'Light background' },
            { value: 'dark', label: <MoonStar aria-hidden />, ariaLabel: 'Dark background' },
          ]}
        />
        <IconButton label="Restart preview" size="sm" onClick={onRefresh}>
          <RotateCw />
        </IconButton>
        {trailing}
      </div>
    </div>
  )
}

/**
 * The large interactive preview used on component pages and in the playground:
 * responsive viewport presets, a draggable width handle, light/dark canvas and full-screen mode.
 * Previews use container queries, so they respond to the frame width, not the browser window.
 */
export function PreviewStage({ entry, props, minHeight = 440, className, style }: PreviewStageProps) {
  const [viewport, setViewport] = useState<ViewportPreset>('full')
  const [customWidth, setCustomWidth] = useState<number | null>(null)
  const [theme, setTheme] = useState<PreviewTheme>('inherit')
  const [nonce, setNonce] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [measured, setMeasured] = useState<number | null>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  const width = customWidth ?? (viewport === 'full' ? null : viewportWidths[viewport])

  useEffect(() => {
    const node = frameRef.current
    if (!node) return
    const observer = new ResizeObserver(([entryRect]) => entryRect && setMeasured(entryRect.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [fullscreen])

  const chooseViewport = (value: ViewportPreset) => {
    setCustomWidth(null)
    setViewport(value)
  }

  const startResize = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const frame = frameRef.current
    if (!frame) return
    event.preventDefault()
    const startX = event.clientX
    const startWidth = frame.getBoundingClientRect().width
    const move = (moveEvent: PointerEvent) => {
      // The frame is centred, so each side moves by half the pointer delta.
      setCustomWidth(Math.max(280, startWidth + (moveEvent.clientX - startX) * 2))
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }, [])

  const onHandleKey = (event: KeyboardEvent) => {
    const current = frameRef.current?.getBoundingClientRect().width ?? 800
    if (event.key === 'ArrowLeft') setCustomWidth(Math.max(280, current - (event.shiftKey ? 80 : 16)))
    if (event.key === 'ArrowRight') setCustomWidth(current + (event.shiftKey ? 80 : 16))
  }

  const stage = (isFullscreen: boolean) => (
    <div className={cn('flex min-h-0 flex-1 overflow-auto', theme === 'inherit' ? 'canvas-dots' : '')} data-theme={theme === 'inherit' ? undefined : theme}>
      <div className={cn('relative mx-auto flex w-full', theme !== 'inherit' && 'canvas-dots')} style={{ maxWidth: width ?? undefined, minHeight: isFullscreen ? '100%' : minHeight }}>
        <div ref={frameRef} className={cn('flex w-full', width && 'border-x border-dashed border-border-strong')}>
          <LiveDemo key={nonce} entry={entry} props={props} className="p-6 sm:p-10" style={style} />
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize preview width"
          aria-valuenow={measured ? Math.round(measured) : undefined}
          tabIndex={0}
          onPointerDown={startResize}
          onKeyDown={onHandleKey}
          className="group absolute top-1/2 -right-3 hidden h-16 w-3 -translate-y-1/2 cursor-ew-resize items-center justify-center sm:flex"
        >
          <span className="h-10 w-1 rounded-full bg-border-strong transition-colors group-hover:bg-accent group-focus-visible:bg-accent" />
        </div>
      </div>
    </div>
  )

  const toolbar = (isFullscreen: boolean) => (
    <Toolbar
      viewport={customWidth ? 'full' : viewport}
      setViewport={chooseViewport}
      theme={theme}
      setTheme={setTheme}
      width={measured}
      onRefresh={() => setNonce((n) => n + 1)}
      trailing={
        isFullscreen ? (
          <Dialog.Close asChild>
            <IconButton label="Exit full screen" size="sm">
              <X />
            </IconButton>
          </Dialog.Close>
        ) : (
          <IconButton label="Full-screen preview" size="sm" onClick={() => setFullscreen(true)}>
            <Maximize2 />
          </IconButton>
        )
      }
    />
  )

  return (
    <>
      <div className={cn('flex flex-col overflow-hidden rounded-xl border border-border bg-surface', className)}>
        {toolbar(false)}
        {!fullscreen && stage(false)}
      </div>
      <Dialog.Root open={fullscreen} onOpenChange={setFullscreen}>
        <Dialog.Portal>
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex flex-col bg-surface data-[state=open]:animate-[overlay-in_160ms_ease-out]">
            <Dialog.Title className="sr-only">{entry.name}: full-screen preview</Dialog.Title>
            {toolbar(true)}
            {stage(true)}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
