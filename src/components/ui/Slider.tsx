import { Slider as RadixSlider } from 'radix-ui'
import { cn } from '@/lib/cn'

interface SliderProps {
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  label: string
  className?: string
}

export function Slider({ value, onChange, min, max, step = 1, label, className }: SliderProps) {
  return (
    <RadixSlider.Root
      value={[value]}
      onValueChange={([next]) => next !== undefined && onChange(next)}
      min={min}
      max={max}
      step={step}
      className={cn('relative flex h-5 w-full touch-none select-none items-center', className)}
    >
      <RadixSlider.Track className="relative h-1 grow overflow-hidden rounded-full bg-surface-3">
        <RadixSlider.Range className="absolute h-full bg-accent" />
      </RadixSlider.Track>
      <RadixSlider.Thumb
        aria-label={label}
        className="block size-4 rounded-full border border-border-strong bg-surface shadow-sm transition-transform duration-150 hover:scale-110 focus-visible:scale-110"
      />
    </RadixSlider.Root>
  )
}
