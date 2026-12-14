import { motion } from 'motion/react'
import { Gauge, Globe2, Lock, Sparkles, Workflow } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface BentoGridProps {
  gap?: number
  radius?: number
  hoverLift?: boolean
}

/**
 * A bento feature grid where tile size reflects importance. Each tile carries a
 * tiny live illustration rather than a stock icon-in-a-box.
 */
export default function BentoGrid({ gap = 12, radius = 18, hoverLift = true }: BentoGridProps) {
  const tile = cn('relative overflow-hidden border border-border bg-surface p-5 transition-[transform,box-shadow] duration-300 ease-out', hoverLift && 'hover:-translate-y-0.5 hover:shadow-md')
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 @md:grid-cols-6 @md:grid-rows-[auto_auto]" style={{ gap }}>
      <article className={cn(tile, '@md:col-span-4')} style={{ borderRadius: radius }}>
        <Workflow className="size-5 text-accent-text" aria-hidden />
        <h3 className="mt-3 text-base font-semibold">Automations that explain themselves</h3>
        <p className="mt-1 max-w-sm text-sm text-muted">Every run is logged with inputs, outputs and the reason it fired.</p>
        <div className="mt-5 flex items-center gap-2" aria-hidden>
          {['Trigger', 'Filter', 'Action'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <motion.span initial={{ opacity: 0.4 }} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.5 }} className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-xs font-medium">
                {step}
              </motion.span>
              {i < 2 && <span className="h-px w-6 bg-border-strong" />}
            </div>
          ))}
        </div>
      </article>
      <article className={cn(tile, '@md:col-span-2')} style={{ borderRadius: radius }}>
        <Gauge className="size-5 text-accent-text" aria-hidden />
        <p className="mt-3 text-3xl font-semibold tracking-[-0.03em] tabular-nums">38ms</p>
        <p className="text-sm text-muted">Median response, globally</p>
      </article>
      <article className={cn(tile, '@md:col-span-2')} style={{ borderRadius: radius }}>
        <Lock className="size-5 text-accent-text" aria-hidden />
        <h3 className="mt-3 text-sm font-semibold">SOC 2 Type II</h3>
        <p className="mt-1 text-sm text-muted">Encrypted at rest and in transit.</p>
      </article>
      <article className={cn(tile, '@md:col-span-2')} style={{ borderRadius: radius }}>
        <Globe2 className="size-5 text-accent-text" aria-hidden />
        <h3 className="mt-3 text-sm font-semibold">14 regions</h3>
        <p className="mt-1 text-sm text-muted">Keep data where your customers are.</p>
      </article>
      <article className={cn(tile, '@md:col-span-2 bg-fg text-inverse')} style={{ borderRadius: radius }}>
        <Sparkles className="size-5" aria-hidden />
        <h3 className="mt-3 text-sm font-semibold">Assistive drafting</h3>
        <p className="mt-1 text-sm opacity-70">Suggestions you accept, never surprises.</p>
      </article>
    </div>
  )
}
