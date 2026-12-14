import type { PointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { Sparkles } from 'lucide-react'

export interface TiltCardProps {
  /** Maximum rotation in degrees. */
  maxTilt?: number
  glare?: boolean
  depth?: number
}

/**
 * A spatial card that tilts towards the cursor with layered parallax and a soft
 * spotlight. Depth comes from translateZ on child layers, not from extra shadows.
 */
export default function TiltCard({ maxTilt = 10, glare = true, depth = 40 }: TiltCardProps) {
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(py, [0, 1], [maxTilt, -maxTilt]), { stiffness: 200, damping: 20 })
  const rotateY = useSpring(useTransform(px, [0, 1], [-maxTilt, maxTilt]), { stiffness: 200, damping: 20 })
  const lightX = useTransform(px, (v) => `${v * 100}%`)
  const lightY = useTransform(py, (v) => `${v * 100}%`)
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${lightX} ${lightY}, rgb(255 255 255 / 0.16), transparent 45%)`

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce) return
    const rect = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width)
    py.set((event.clientY - rect.top) / rect.height)
  }
  const reset = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div style={{ perspective: 900 }} className="py-4">
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-56 w-80 max-w-full rounded-2xl bg-[#121214] p-6 text-white shadow-xl"
      >
        <div className="absolute inset-0 rounded-2xl bg-[radial-gradient(120%_80%_at_0%_0%,#3b2a7a_0%,transparent_60%),radial-gradient(100%_80%_at_100%_100%,#7a2f1a_0%,transparent_55%)] opacity-90" aria-hidden />
        {glare && <motion.div className="pointer-events-none absolute inset-0 rounded-2xl" style={{ background: spotlight }} aria-hidden />}
        <div style={{ transform: `translateZ(${depth}px)` }} className="relative flex h-full flex-col">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-[0.2em] text-white/60 uppercase">Atlas Pass</span>
            <Sparkles className="size-4 text-white/80" aria-hidden />
          </div>
          <p className="mt-auto font-mono text-lg tracking-[0.15em]">4821 •••• •••• 0937</p>
          <div className="mt-3 flex justify-between text-xs text-white/60">
            <span>Ada Lovelace</span>
            <span>09 / 29</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
