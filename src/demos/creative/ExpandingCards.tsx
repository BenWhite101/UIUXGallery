import { useEffect, useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MapPin, X } from 'lucide-react'

export interface ExpandingCardsProps {
  /** Spring bounce for the shared-element transition. */
  bounce?: number
  duration?: number
}

const places = [
  { id: 'lofoten', title: 'Lofoten', region: 'Norway', tone: 'linear-gradient(140deg,#7ea7c9,#2f4f6f)', body: 'Granite peaks rising straight out of the Norwegian Sea. Visit in late February for the northern lights and soft blue daylight.' },
  { id: 'atacama', title: 'Atacama', region: 'Chile', tone: 'linear-gradient(140deg,#e9b58a,#a0533a)', body: 'The driest non-polar desert on Earth, with salt flats, geysers and some of the clearest night skies anywhere.' },
  { id: 'kyoto', title: 'Kyoto', region: 'Japan', tone: 'linear-gradient(140deg,#c7b6d9,#5f4a7c)', body: 'Temples, tea houses and moss gardens. Arrive early at Fushimi Inari to walk the gates before the crowds.' },
]

/**
 * Shared-element transition: the card grows into a detail view and the
 * image, title and region morph between positions via `layoutId`.
 */
export default function ExpandingCards({ bounce = 0.18, duration = 0.5 }: ExpandingCardsProps) {
  const [active, setActive] = useState<string | null>(null)
  const prefix = useId()
  const selected = places.find((place) => place.id === active)
  const transition = { type: 'spring' as const, bounce, duration }

  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setActive(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  return (
    <div className="relative w-full max-w-xl">
      <ul className="grid grid-cols-3 gap-3">
        {places.map((place) => (
          <li key={place.id}>
            <motion.button
              type="button"
              layoutId={`${prefix}-card-${place.id}`}
              transition={transition}
              onClick={() => setActive(place.id)}
              aria-label={`Open ${place.title}, ${place.region}`}
              className="flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left shadow-sm"
              style={{ borderRadius: 16 }}
            >
              <motion.div layoutId={`${prefix}-img-${place.id}`} transition={transition} className="aspect-[4/5] w-full" style={{ background: place.tone }} />
              <div className="p-3">
                <motion.p layoutId={`${prefix}-title-${place.id}`} transition={transition} className="text-sm font-semibold">
                  {place.title}
                </motion.p>
                <motion.p layoutId={`${prefix}-region-${place.id}`} transition={transition} className="text-xs text-muted">
                  {place.region}
                </motion.p>
              </div>
            </motion.button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute -inset-4 z-10 rounded-3xl bg-bg/60"
              onClick={() => setActive(null)}
            />
            <motion.div
              key="detail"
              role="dialog"
              aria-modal="true"
              aria-label={`${selected.title}, ${selected.region}`}
              layoutId={`${prefix}-card-${selected.id}`}
              transition={transition}
              className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-sm flex-col overflow-hidden border border-border bg-surface shadow-xl"
              style={{ borderRadius: 20 }}
            >
              <motion.div layoutId={`${prefix}-img-${selected.id}`} transition={transition} className="h-44 w-full" style={{ background: selected.tone }} />
              <div className="p-5">
                <motion.p layoutId={`${prefix}-title-${selected.id}`} transition={transition} className="text-lg font-semibold">
                  {selected.title}
                </motion.p>
                <motion.p layoutId={`${prefix}-region-${selected.id}`} transition={transition} className="flex items-center gap-1 text-sm text-muted">
                  <MapPin className="size-3.5" aria-hidden /> {selected.region}
                </motion.p>
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="mt-3 text-sm text-muted">
                  {selected.body}
                </motion.p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setActive(null)}
                aria-label="Close"
                className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-black/30 text-white hover:bg-black/45"
              >
                <X className="size-4" aria-hidden />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
