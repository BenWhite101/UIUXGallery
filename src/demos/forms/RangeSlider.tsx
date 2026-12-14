import { useState } from 'react'
import { Slider } from 'radix-ui'

export interface RangeSliderProps {
  min?: number
  max?: number
  step?: number
  showHistogram?: boolean
}

// Price distribution used to draw the histogram behind the slider.
const distribution = [2, 4, 7, 12, 18, 22, 25, 21, 17, 14, 11, 9, 8, 6, 5, 4, 3, 3, 2, 1]

/**
 * A dual-thumb price range with a histogram showing where products cluster,
 * plus number inputs for precise entry.
 */
export default function RangeSlider({ min = 0, max = 500, step = 5, showHistogram = true }: RangeSliderProps) {
  const [value, setValue] = useState<[number, number]>([80, 320])
  const peak = Math.max(...distribution)
  const clamp = (n: number) => Math.min(Math.max(n, min), max)

  return (
    <div className="w-full max-w-sm">
      <div className="mb-3 flex items-baseline justify-between">
        <p id="price-label" className="text-sm font-medium">
          Price range
        </p>
        <p className="text-xs text-muted tabular-nums" aria-live="polite">
          £{value[0]} – £{value[1]}
        </p>
      </div>
      {showHistogram && (
        <div className="flex h-14 items-end gap-0.5 px-2" aria-hidden>
          {distribution.map((count, index) => {
            const bucket = min + ((max - min) / distribution.length) * (index + 0.5)
            const inside = bucket >= value[0] && bucket <= value[1]
            return <div key={index} className={inside ? 'flex-1 rounded-t-[2px] bg-accent/70 transition-colors' : 'flex-1 rounded-t-[2px] bg-surface-3 transition-colors'} style={{ height: `${(count / peak) * 100}%` }} />
          })}
        </div>
      )}
      <Slider.Root value={value} onValueChange={(next) => setValue([next[0] ?? min, next[1] ?? max])} min={min} max={max} step={step} minStepsBetweenThumbs={2} aria-labelledby="price-label" className="relative flex h-6 touch-none items-center select-none">
        <Slider.Track className="relative h-1 grow rounded-full bg-surface-3">
          <Slider.Range className="absolute h-full rounded-full bg-accent" />
        </Slider.Track>
        {['Minimum price', 'Maximum price'].map((label) => (
          <Slider.Thumb key={label} aria-label={label} className="block size-5 rounded-full border border-border-strong bg-surface shadow-md transition-transform hover:scale-110 focus-visible:scale-110" />
        ))}
      </Slider.Root>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {(['Min', 'Max'] as const).map((label, index) => (
          <label key={label} className="flex flex-col gap-1 text-xs text-muted">
            {label}
            <span className="relative">
              <span className="absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-subtle">£</span>
              <input
                inputMode="numeric"
                value={value[index]}
                onChange={(event) => {
                  const n = clamp(Number(event.target.value.replace(/\D/g, '')) || 0)
                  setValue((v) => (index === 0 ? [Math.min(n, v[1]), v[1]] : [v[0], Math.max(n, v[0])]))
                }}
                className="h-9 w-full rounded-md border border-border bg-surface pr-2 pl-6 text-sm text-fg tabular-nums"
              />
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
