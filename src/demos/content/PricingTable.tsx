import { useEffect, useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface PricingTableProps {
  defaultBilling?: 'monthly' | 'yearly'
  highlight?: 'starter' | 'team' | 'enterprise'
  /** Yearly discount in percent. */
  discount?: number
}

const plans = [
  { id: 'starter', name: 'Starter', monthly: 0, blurb: 'For individuals exploring ideas.', features: ['3 projects', 'Community components', 'Export to code'] },
  { id: 'team', name: 'Team', monthly: 24, blurb: 'For teams shipping products.', features: ['Unlimited projects', 'Shared libraries', 'Version history', 'Priority support'] },
  { id: 'enterprise', name: 'Enterprise', monthly: 64, blurb: 'For organisations at scale.', features: ['Everything in Team', 'SSO & SCIM', 'Audit logs', 'Dedicated success manager'] },
] as const

/** Pricing with a billing toggle, rolling price digits and a recommended plan. */
export default function PricingTable({ defaultBilling = 'yearly', highlight = 'team', discount = 20 }: PricingTableProps) {
  const pillId = useId()
  const [billing, setBilling] = useState(defaultBilling)
  useEffect(() => setBilling(defaultBilling), [defaultBilling])
  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-6">
      <div role="group" aria-label="Billing period" className="relative flex rounded-full border border-border bg-surface p-1">
        {(['monthly', 'yearly'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={billing === option} onClick={() => setBilling(option)} className={cn('relative h-8 rounded-full px-4 text-sm font-medium capitalize transition-colors', billing === option ? 'text-inverse' : 'text-muted hover:text-fg')}>
            {billing === option && <motion.span layoutId={pillId} className="absolute inset-0 rounded-full bg-fg" transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }} />}
            <span className="relative flex items-center gap-1.5">
              {option}
              {option === 'yearly' && <span className={cn('rounded-full px-1.5 text-2xs', billing === 'yearly' ? 'bg-accent text-accent-fg' : 'bg-accent-soft text-accent-text')}>−{discount}%</span>}
            </span>
          </button>
        ))}
      </div>
      <div className="grid w-full gap-3 @2xl:grid-cols-3">
        {plans.map((plan) => {
          const featured = plan.id === highlight
          const price = billing === 'yearly' ? Math.round(plan.monthly * (1 - discount / 100)) : plan.monthly
          return (
            <article key={plan.id} className={cn('relative flex flex-col rounded-2xl border bg-surface p-5', featured ? 'border-fg shadow-lg' : 'border-border')}>
              {featured && <span className="absolute -top-2.5 left-5 rounded-full bg-fg px-2 py-0.5 text-2xs font-semibold text-inverse">Most popular</span>}
              <h3 className="text-sm font-semibold">{plan.name}</h3>
              <p className="mt-1 text-xs text-muted">{plan.blurb}</p>
              <p className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-[-0.03em] tabular-nums">£</span>
                <span className="relative inline-block h-10 overflow-hidden text-3xl font-semibold tracking-[-0.03em] tabular-nums">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={price} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.25 }} className="inline-block">
                      {price}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="text-xs text-muted">/ seat / month{billing === 'yearly' && plan.monthly > 0 ? ', billed yearly' : ''}</span>
              </p>
              <ul className="mt-4 flex flex-1 flex-col gap-2 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="size-4 text-success" aria-hidden /> {feature}
                  </li>
                ))}
              </ul>
              <button type="button" className={cn('mt-5 h-10 rounded-lg text-sm font-medium transition-colors', featured ? 'bg-accent text-accent-fg hover:bg-accent-hover' : 'border border-border hover:bg-surface-2')}>
                {plan.monthly === 0 ? 'Start for free' : plan.id === 'enterprise' ? 'Contact sales' : 'Start 14-day trial'}
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}
