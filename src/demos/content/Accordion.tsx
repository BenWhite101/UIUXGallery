import { Accordion as RadixAccordion } from 'radix-ui'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface AccordionProps {
  type?: 'single' | 'multiple'
  appearance?: 'separated' | 'divided'
  icon?: 'plus' | 'chevron'
}

const items = [
  { q: 'Can I change plans later?', a: 'Yes. Upgrades apply immediately and are prorated. Downgrades take effect at the end of your billing period, so you never lose paid time.' },
  { q: 'What happens to my data if I cancel?', a: 'Your workspace stays readable for 30 days. Export everything as JSON or CSV at any point, then we permanently delete it.' },
  { q: 'Do you offer discounts for non-profits?', a: 'Registered charities and educational institutions get 50% off any plan. Contact us with proof of status.' },
  { q: 'Is there a limit on team members?', a: 'Starter includes 5 seats. Team and Enterprise plans are billed per seat with no upper limit.' },
]

/** FAQ accordion with smooth height animation (CSS, via Radix’s measured height variable). */
export default function Accordion({ type = 'single', appearance = 'divided', icon = 'plus' }: AccordionProps) {
  const content = items.map((item, index) => (
    <RadixAccordion.Item key={item.q} value={`item-${index}`} className={cn(appearance === 'separated' ? 'rounded-xl border border-border bg-surface px-4 data-[state=open]:shadow-sm' : 'border-b border-border last:border-b-0')}>
      <RadixAccordion.Header>
        <RadixAccordion.Trigger className="group flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium transition-colors hover:text-accent-text">
          {item.q}
          <span className="grid size-6 shrink-0 place-items-center rounded-full border border-border text-muted transition-transform duration-300 ease-out group-data-[state=open]:rotate-45">
            {icon === 'plus' ? <Plus className="size-3.5" aria-hidden /> : <Plus className="size-3.5 rotate-45 group-data-[state=open]:-rotate-45" aria-hidden />}
          </span>
        </RadixAccordion.Trigger>
      </RadixAccordion.Header>
      <RadixAccordion.Content className="overflow-hidden text-sm text-muted data-[state=closed]:animate-[accordion-up_240ms_var(--ease-out)] data-[state=open]:animate-[accordion-down_280ms_var(--ease-out)]">
        <p className="pr-10 pb-4">{item.a}</p>
      </RadixAccordion.Content>
    </RadixAccordion.Item>
  ))

  const className = cn('w-full max-w-lg', appearance === 'separated' ? 'flex flex-col gap-2' : 'rounded-xl border border-border bg-surface px-4')
  return type === 'single' ? (
    <RadixAccordion.Root type="single" collapsible defaultValue="item-0" className={className}>
      {content}
    </RadixAccordion.Root>
  ) : (
    <RadixAccordion.Root type="multiple" defaultValue={['item-0']} className={className}>
      {content}
    </RadixAccordion.Root>
  )
}
