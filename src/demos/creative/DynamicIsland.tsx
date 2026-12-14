import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BatteryCharging, Mic, PhoneOff, Timer, Pause, Play } from 'lucide-react'
import { cn } from '@/lib/cn'

type Mode = 'idle' | 'timer' | 'call' | 'music' | 'charging'

export interface DynamicIslandProps {
  /** Initial activity shown. */
  mode?: Mode
  autoplay?: boolean
}

const modes: { id: Mode; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'timer', label: 'Timer' },
  { id: 'call', label: 'Call' },
  { id: 'music', label: 'Music' },
  { id: 'charging', label: 'Charging' },
]

const sizes: Record<Mode, { width: number; height: number; radius: number }> = {
  idle: { width: 120, height: 34, radius: 20 },
  timer: { width: 220, height: 34, radius: 20 },
  call: { width: 330, height: 72, radius: 36 },
  music: { width: 340, height: 150, radius: 40 },
  charging: { width: 260, height: 34, radius: 20 },
}

function useElapsed(active: boolean) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!active) return
    setSeconds(0)
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [active])
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/**
 * A morphing status surface inspired by hardware-aware notches. One container
 * animates its size and radius between activities while content cross-fades,
 * so changes feel continuous rather than like separate popups.
 */
export default function DynamicIsland({ mode: initial = 'call', autoplay = false }: DynamicIslandProps) {
  const [mode, setMode] = useState<Mode>(initial)
  const [playing, setPlaying] = useState(true)
  const elapsed = useElapsed(mode === 'timer' || mode === 'call')

  useEffect(() => setMode(initial), [initial])
  useEffect(() => {
    if (!autoplay) return
    const id = window.setInterval(() => setMode((current) => modes[(modes.findIndex((m) => m.id === current) + 1) % modes.length]!.id), 2600)
    return () => window.clearInterval(id)
  }, [autoplay])

  const size = sizes[mode]

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <motion.div
        layout
        role="status"
        aria-live="polite"
        animate={{ width: size.width, height: size.height, borderRadius: size.radius }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="relative max-w-full overflow-hidden bg-[#0a0a0b] text-white shadow-lg"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, scale: 0.92, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 flex items-center px-3.5"
          >
            {mode === 'idle' && <span className="sr-only">No activity</span>}
            {mode === 'timer' && (
              <div className="flex w-full items-center justify-between text-sm">
                <Timer className="size-4 text-amber-400" aria-hidden />
                <span className="font-mono text-amber-400 tabular-nums">{elapsed}</span>
              </div>
            )}
            {mode === 'charging' && (
              <div className="flex w-full items-center justify-between text-sm">
                <span className="text-xs text-white/70">Charging</span>
                <span className="flex items-center gap-1.5 font-medium text-emerald-400">
                  82% <BatteryCharging className="size-4" aria-hidden />
                </span>
              </div>
            )}
            {mode === 'call' && (
              <div className="flex w-full items-center gap-3">
                <div className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-orange-300 to-rose-400 text-sm font-semibold text-black">MA</div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white/60">Mobile · {elapsed}</p>
                  <p className="truncate text-sm font-medium">Maya Alvarez</p>
                </div>
                <button type="button" aria-label="Mute" className="grid size-9 place-items-center rounded-full bg-white/15 hover:bg-white/25">
                  <Mic className="size-4" aria-hidden />
                </button>
                <button type="button" aria-label="End call" onClick={() => setMode('idle')} className="grid size-9 place-items-center rounded-full bg-red-500 hover:bg-red-600">
                  <PhoneOff className="size-4" aria-hidden />
                </button>
              </div>
            )}
            {mode === 'music' && (
              <div className="flex w-full flex-col gap-3 py-4">
                <div className="flex items-center gap-3">
                  <div className="size-12 rounded-xl bg-gradient-to-br from-indigo-400 via-fuchsia-400 to-amber-300" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">Northern Lights</p>
                    <p className="truncate text-xs text-white/60">Halcyon Drift</p>
                  </div>
                  <div className="flex h-5 items-end gap-0.5" aria-hidden>
                    {[0, 1, 2, 3].map((bar) => (
                      <motion.span
                        key={bar}
                        className="w-0.5 rounded-full bg-fuchsia-300"
                        animate={playing ? { height: ['30%', '100%', '45%', '80%', '30%'] } : { height: '30%' }}
                        transition={{ duration: 1, repeat: Infinity, delay: bar * 0.15 }}
                      />
                    ))}
                  </div>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-2/5 rounded-full bg-white" />
                </div>
                <div className="flex justify-center">
                  <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)} className="grid size-9 place-items-center rounded-full hover:bg-white/10">
                    {playing ? <Pause className="size-5 fill-current" aria-hidden /> : <Play className="size-5 fill-current" aria-hidden />}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div role="group" aria-label="Choose activity" className="flex flex-wrap justify-center gap-1 rounded-full border border-border bg-surface p-1 shadow-xs">
        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            onClick={() => setMode(item.id)}
            className={cn(
              'h-7 rounded-full px-3 text-xs font-medium transition-colors',
              mode === item.id ? 'bg-fg text-inverse' : 'text-muted hover:text-fg',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
