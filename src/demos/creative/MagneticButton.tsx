import { useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { ArrowUpRight, CalendarDays, Mail } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface MagneticButtonProps {
  /** Maximum travel in px. Kept small so targets stay predictable. */
  strength?: number
  /** Radius around the button that starts attracting the pointer. */
  radius?: number
  stiffness?: number
}

function Magnetic({ children, strength, radius, stiffness, className }: { children: ReactNode; strength: number; radius: number; stiffness: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness, damping: 15, mass: 0.4 })
  const springY = useSpring(y, { stiffness, damping: 15, mass: 0.4 })
  // The label moves a little further than the button for a sense of depth.
  const innerX = useTransform(springX, (value) => value * 0.4)
  const innerY = useTransform(springY, (value) => value * 0.4)

  const onMove = (event: PointerEvent) => {
    const node = ref.current
    if (!node || reduce || event.pointerType !== 'mouse') return
    const rect = node.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    const distance = Math.hypot(dx, dy)
    const reach = Math.max(rect.width, rect.height) / 2 + radius
    if (distance > reach) {
      x.set(0)
      y.set(0)
      return
    }
    const pull = 1 - distance / reach
    x.set((dx / reach) * strength * (0.5 + pull))
    y.set((dy / reach) * strength * (0.5 + pull))
  }

  return (
    <div onPointerMove={onMove} onPointerLeave={() => { x.set(0); y.set(0) }} style={{ padding: radius, margin: -radius }}>
      <motion.div ref={ref} style={{ x: springX, y: springY }} className={className}>
        <motion.div style={{ x: innerX, y: innerY }}>{children}</motion.div>
      </motion.div>
    </div>
  )
}

/**
 * Buttons that lean gently towards the pointer. Travel is capped and the
 * effect is mouse-only, so touch and keyboard users get a normal, stable button.
 */
export default function MagneticButton({ strength = 14, radius = 40, stiffness = 220 }: MagneticButtonProps) {
  const items = [
    { label: 'Start a project', icon: ArrowUpRight, primary: true },
    { label: 'Email', icon: Mail },
    { label: 'Book a call', icon: CalendarDays },
  ]
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {items.map((item) => (
        <Magnetic key={item.label} strength={strength} radius={radius} stiffness={stiffness}>
          <button
            type="button"
            aria-label={item.primary ? undefined : item.label}
            className={cn(
              'inline-flex h-12 items-center gap-2 rounded-full text-sm font-medium transition-colors',
              item.primary ? 'bg-fg px-6 text-inverse hover:bg-fg/90' : 'w-12 justify-center border border-border bg-surface text-fg shadow-sm hover:bg-surface-2',
            )}
          >
            {item.primary && item.label}
            <item.icon className="size-4" aria-hidden />
          </button>
        </Magnetic>
      ))}
    </div>
  )
}
