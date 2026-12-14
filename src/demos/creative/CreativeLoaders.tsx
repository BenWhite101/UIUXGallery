import { motion } from 'motion/react'

export interface CreativeLoadersProps {
  /** Seconds per cycle. */
  speed?: number
  size?: number
}

/**
 * Four loaders that communicate "working" without demanding attention.
 * Each is a status element with an accessible label; animation pauses
 * entirely when reduced motion is requested (handled by MotionConfig).
 */
export default function CreativeLoaders({ speed = 1.2, size = 40 }: CreativeLoadersProps) {
  const cells = Array.from({ length: 9 }, (_, i) => i)
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <figure className="flex flex-col items-center gap-3">
        <div role="status" aria-label="Loading" className="relative" style={{ width: size, height: size }}>
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-surface-3 border-t-accent"
            animate={{ rotate: 360 }}
            transition={{ duration: speed * 0.8, repeat: Infinity, ease: 'linear' }}
          />
        </div>
        <figcaption className="text-xs text-muted">Orbit</figcaption>
      </figure>

      <figure className="flex flex-col items-center gap-3">
        <div role="status" aria-label="Loading" className="grid grid-cols-3 gap-1" style={{ width: size, height: size }}>
          {cells.map((cell) => (
            <motion.span
              key={cell}
              className="rounded-[3px] bg-accent"
              animate={{ opacity: [0.2, 1, 0.2], scale: [0.85, 1, 0.85] }}
              transition={{ duration: speed, repeat: Infinity, delay: ((cell % 3) + Math.floor(cell / 3)) * (speed / 10) }}
            />
          ))}
        </div>
        <figcaption className="text-xs text-muted">Wave grid</figcaption>
      </figure>

      <figure className="flex flex-col items-center gap-3">
        <div role="status" aria-label="Loading" className="flex items-center gap-1.5" style={{ height: size }}>
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="size-2.5 rounded-full bg-fg"
              animate={{ y: [0, -size / 4, 0] }}
              transition={{ duration: speed / 2, repeat: Infinity, delay: dot * (speed / 8), ease: 'easeInOut' }}
            />
          ))}
        </div>
        <figcaption className="text-xs text-muted">Bounce</figcaption>
      </figure>

      <figure className="flex flex-col items-center gap-3">
        <div role="status" aria-label="Loading" className="relative overflow-hidden rounded-full bg-surface-3" style={{ width: size * 2, height: 6, marginBlock: (size - 6) / 2 }}>
          <motion.span
            className="absolute inset-y-0 w-1/3 rounded-full bg-accent"
            animate={{ left: ['-35%', '100%'] }}
            transition={{ duration: speed, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }}
          />
        </div>
        <figcaption className="text-xs text-muted">Indeterminate</figcaption>
      </figure>
    </div>
  )
}
