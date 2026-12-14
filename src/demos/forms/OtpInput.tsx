import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { motion, useAnimationControls } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface OtpInputProps {
  length?: number
  /** Code that will be accepted. */
  correctCode?: string
  grouped?: boolean
  masked?: boolean
}

/**
 * One-time code entry: auto-advance, backspace to previous, arrow keys, and
 * paste of the full code into any box. Wrong codes shake and clear; right codes confirm.
 */
export default function OtpInput({ length = 6, correctCode = '123456', grouped = true, masked = false }: OtpInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(''))
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle')
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const controls = useAnimationControls()

  const values = digits.length === length ? digits : Array(length).fill('')
  const focus = (index: number) => refs.current[Math.max(0, Math.min(index, length - 1))]?.focus()

  const verify = (next: string[]) => {
    if (next.some((digit) => !digit)) return
    if (next.join('') === correctCode.slice(0, length)) setStatus('success')
    else {
      setStatus('error')
      void controls.start({ x: [0, -8, 8, -6, 6, -2, 0], transition: { duration: 0.4 } })
      window.setTimeout(() => {
        setDigits(Array(length).fill(''))
        setStatus('idle')
        focus(0)
      }, 700)
    }
  }

  const update = (index: number, value: string) => {
    const next = [...values]
    next[index] = value
    setDigits(next)
    setStatus('idle')
    if (value && index < length - 1) focus(index + 1)
    verify(next)
  }

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !values[index]) {
      event.preventDefault()
      focus(index - 1)
      const next = [...values]
      next[index - 1] = ''
      setDigits(next)
    }
    if (event.key === 'ArrowLeft') focus(index - 1)
    if (event.key === 'ArrowRight') focus(index + 1)
  }

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    const next = Array.from({ length }, (_, i) => pasted[i] ?? '')
    setDigits(next)
    focus(pasted.length)
    verify(next)
  }

  const half = Math.ceil(length / 2)

  return (
    <div className="flex flex-col items-center gap-4">
      <fieldset className="flex flex-col items-center gap-3">
        <legend className="mb-3 text-center text-sm text-muted">
          Enter the {length}-digit code sent to <span className="font-medium text-fg">•••• 4821</span>
        </legend>
        <motion.div animate={controls} className="flex items-center gap-2">
          {values.map((digit, index) => (
            <div key={index} className="flex items-center gap-2">
              {grouped && index === half && <span aria-hidden className="h-0.5 w-3 rounded-full bg-border-strong" />}
              <input
                ref={(node) => {
                  refs.current[index] = node
                }}
                value={digit}
                onChange={(event) => update(index, event.target.value.replace(/\D/g, '').slice(-1))}
                onKeyDown={(event) => onKeyDown(index, event)}
                onPaste={onPaste}
                onFocus={(event) => event.target.select()}
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                type={masked ? 'password' : 'text'}
                aria-label={`Digit ${index + 1} of ${length}`}
                aria-invalid={status === 'error' || undefined}
                className={cn(
                  'size-11 rounded-lg border bg-surface text-center font-mono text-lg font-semibold shadow-xs transition-[border-color,box-shadow] duration-150 outline-none',
                  'focus:border-accent focus:ring-3 focus:ring-accent/20',
                  status === 'error' && 'border-danger text-danger',
                  status === 'success' && 'border-success text-success',
                  status === 'idle' && (digit ? 'border-border-strong' : 'border-border'),
                )}
              />
            </div>
          ))}
        </motion.div>
      </fieldset>
      <p role="status" aria-live="polite" className={cn('flex h-5 items-center gap-1.5 text-sm', status === 'error' ? 'text-danger' : status === 'success' ? 'text-success' : 'text-subtle')}>
        {status === 'success' && <Check className="size-4" aria-hidden />}
        {status === 'error' ? 'That code didn’t match. Try again.' : status === 'success' ? 'Verified' : `Hint: try ${correctCode.slice(0, length)} or paste it`}
      </p>
    </div>
  )
}
