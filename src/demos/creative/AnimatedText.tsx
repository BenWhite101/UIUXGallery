import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { RotateCw } from 'lucide-react'

export interface AnimatedTextProps {
  text?: string
  effect?: 'rise' | 'scramble' | 'blur'
  /** Delay between words/characters in ms. */
  stagger?: number
}

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*'

function Scramble({ text, stagger }: { text: string; stagger: number }) {
  const [output, setOutput] = useState(text)
  const frame = useRef(0)
  useEffect(() => {
    let tick = 0
    const total = text.length
    const id = window.setInterval(() => {
      tick++
      const revealed = Math.floor(tick / Math.max(1, stagger / 30))
      setOutput(
        text
          .split('')
          .map((char, index) => (char === ' ' || index < revealed ? char : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join(''),
      )
      if (revealed >= total) window.clearInterval(id)
    }, 30)
    frame.current = id
    return () => window.clearInterval(id)
  }, [text, stagger])
  return <span className="font-mono">{output}</span>
}

/**
 * Typographic entrances. The full sentence is always present for assistive tech
 * (aria-label), and reduced motion renders the text immediately.
 */
export default function AnimatedText({ text = 'Design is how it works.', effect = 'rise', stagger = 60 }: AnimatedTextProps) {
  const reduce = useReducedMotion()
  const [run, setRun] = useState(0)
  const words = text.split(' ')

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p aria-label={text} className="max-w-md text-3xl font-semibold tracking-[-0.03em] text-balance">
        {reduce ? (
          text
        ) : effect === 'scramble' ? (
          <Scramble key={run} text={text} stagger={stagger} />
        ) : (
          <span key={run} aria-hidden>
            {words.map((word, index) => (
              <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-1 align-bottom">
                <motion.span
                  className="inline-block"
                  initial={effect === 'rise' ? { y: '110%' } : { opacity: 0, filter: 'blur(8px)', y: 4 }}
                  animate={effect === 'rise' ? { y: 0 } : { opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: 0.6, delay: (index * stagger) / 1000, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
                {index < words.length - 1 && ' '}
              </span>
            ))}
          </span>
        )}
      </p>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-medium text-muted shadow-xs hover:text-fg"
      >
        <RotateCw className="size-3.5" aria-hidden /> Replay
      </button>
    </div>
  )
}
