import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface TestimonialCarouselProps {
  autoplay?: boolean
  interval?: number
  showDots?: boolean
}

const quotes = [
  { body: 'We replaced three tools with Benjo UI and our design reviews went from a week to an afternoon.', name: 'Amara Osei', role: 'Head of Design, Lumen', initials: 'AO' },
  { body: 'The accessibility notes alone saved us an audit cycle. It’s now the first tab every new hire opens.', name: 'Tomás Herrera', role: 'Front-end Lead, Kestrel', initials: 'TH' },
  { body: 'Finally, components that show the error and empty states, not just the happy path.', name: 'Lena Fischer', role: 'Product Designer, Fjord', initials: 'LF' },
]

/**
 * An accessible carousel: pause control, autoplay that stops on hover/focus,
 * swipe and arrow-key navigation, and slides announced as “2 of 3”.
 */
export default function TestimonialCarousel({ autoplay = true, interval = 5, showDots = true }: TestimonialCarouselProps) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(!autoplay)
  const [hovering, setHovering] = useState(false)

  const go = useCallback((next: number) => {
    setDirection(next > index || (index === quotes.length - 1 && next === 0) ? 1 : -1)
    setIndex((next + quotes.length) % quotes.length)
  }, [index])

  useEffect(() => setPaused(!autoplay), [autoplay])
  useEffect(() => {
    if (paused || hovering) return
    const id = window.setTimeout(() => go(index + 1), interval * 1000)
    return () => window.clearTimeout(id)
  }, [index, paused, hovering, interval, go])

  const quote = quotes[index]!

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(index + 1)
        if (event.key === 'ArrowLeft') go(index - 1)
      }}
      className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6"
    >
      <div className="relative min-h-40 overflow-hidden" aria-live={paused ? 'polite' : 'off'}>
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.figure
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${quotes.length}`}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -40 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(index + 1)
              if (info.offset.x > 60) go(index - 1)
            }}
            className="cursor-grab active:cursor-grabbing"
          >
            <Quote className="size-6 text-accent-text" aria-hidden />
            <blockquote className="mt-3 text-lg leading-relaxed font-medium tracking-[-0.01em] text-balance">“{quote.body}”</blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-surface-3 text-xs font-semibold">{quote.initials}</span>
              <span>
                <span className="block text-sm font-medium">{quote.name}</span>
                <span className="block text-xs text-muted">{quote.role}</span>
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-5 flex items-center gap-2">
        <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Start automatic slide show' : 'Stop automatic slide show'} className="grid size-8 place-items-center rounded-full border border-border text-muted hover:text-fg">
          {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
        </button>
        {showDots && (
          <div className="flex gap-1.5">
            {quotes.map((q, i) => (
              <button key={q.name} type="button" onClick={() => go(i)} aria-label={`Show testimonial ${i + 1}`} aria-current={i === index} className="grid h-6 place-items-center">
                <span className={cn('block h-1.5 rounded-full transition-all duration-300', i === index ? 'w-5 bg-fg' : 'w-1.5 bg-border-strong')} />
              </button>
            ))}
          </div>
        )}
        <div className="ml-auto flex gap-1">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous testimonial" className="grid size-8 place-items-center rounded-full border border-border text-muted hover:text-fg">
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next testimonial" className="grid size-8 place-items-center rounded-full border border-border text-muted hover:text-fg">
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  )
}
