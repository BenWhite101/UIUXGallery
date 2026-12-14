import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown, CreditCard, Lock, Pencil } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface CheckoutFlowProps {
  /** Pre-fill details so the flow can be explored quickly. */
  prefill?: boolean
  expressPay?: boolean
}

type Section = 'contact' | 'delivery' | 'payment'

const formatCard = (value: string) => value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
const formatExpiry = (value: string) => value.replace(/\D/g, '').slice(0, 4).replace(/(\d{2})(?=\d)/, '$1 / ')

/**
 * A one-page, accordion-style checkout: completed sections collapse into an
 * editable summary, inputs format as you type, and the order summary stays visible.
 */
export default function CheckoutFlow({ prefill = true, expressPay = true }: CheckoutFlowProps) {
  const [open, setOpen] = useState<Section>('contact')
  const [done, setDone] = useState<Set<Section>>(new Set())
  const [placed, setPlaced] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [form, setForm] = useState({
    email: prefill ? 'amara@lumen.studio' : '',
    address: prefill ? '14 Redchurch Street, London E2 7DJ' : '',
    method: 'express',
    card: prefill ? '4242 4242 4242 4242' : '',
    expiry: prefill ? '09 / 29' : '',
    cvc: prefill ? '123' : '',
  })

  const valid: Record<Section, boolean> = {
    contact: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email),
    delivery: form.address.trim().length > 8,
    payment: form.card.replace(/\s/g, '').length === 16 && form.expiry.length === 7 && form.cvc.length >= 3,
  }

  const complete = (section: Section, next?: Section) => (event: FormEvent) => {
    event.preventDefault()
    if (!valid[section]) return
    setDone((set) => new Set(set).add(section))
    if (next) setOpen(next)
    else setPlaced(true)
  }

  const delivery = form.method === 'express' ? 6.95 : 0
  const total = 153 + delivery
  const input = 'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-accent focus:ring-3 focus:ring-accent/20'

  const header = (section: Section, title: string, summary: string, n: number) => (
    <div className="flex items-center gap-3">
      <span className={cn('grid size-6 place-items-center rounded-full text-xs font-semibold', done.has(section) ? 'bg-success text-success-fg' : open === section ? 'bg-fg text-inverse' : 'bg-surface-3 text-muted')}>
        {done.has(section) ? <Check className="size-3.5" aria-hidden /> : n}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        {done.has(section) && open !== section && <p className="truncate text-xs text-muted">{summary}</p>}
      </div>
      {done.has(section) && open !== section && (
        <button type="button" onClick={() => setOpen(section)} className="inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline" aria-label={`Edit ${title}`}>
          <Pencil className="size-3" aria-hidden /> Edit
        </button>
      )}
    </div>
  )

  if (placed) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center" role="status">
        <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }} className="mx-auto grid size-14 place-items-center rounded-full bg-success text-success-fg">
          <Check className="size-7" aria-hidden />
        </motion.span>
        <h3 className="mt-4 text-lg font-semibold">Order confirmed</h3>
        <p className="mt-1 text-sm text-muted">Order #AT-20841 · arriving Tuesday. A receipt is on its way to {form.email}.</p>
        <button type="button" onClick={() => { setPlaced(false); setDone(new Set()); setOpen('contact') }} className="mt-5 text-sm text-accent-text hover:underline">Restart demo</button>
      </div>
    )
  }

  return (
    <div className="grid w-full max-w-3xl gap-4 @2xl:grid-cols-[1fr_260px]">
      <aside className="rounded-xl border border-border bg-surface @2xl:order-last @2xl:self-start">
        <button type="button" onClick={() => setSummaryOpen((o) => !o)} aria-expanded={summaryOpen} className="flex w-full items-center justify-between p-4 text-sm font-medium @2xl:pointer-events-none">
          <span>Order summary</span>
          <span className="flex items-center gap-1.5 tabular-nums">£{total.toFixed(2)} <ChevronDown className={cn('size-4 transition-transform @2xl:hidden', summaryOpen && 'rotate-180')} aria-hidden /></span>
        </button>
        <div className={cn('border-t border-border p-4 text-sm', !summaryOpen && 'hidden @2xl:block')}>
          <ul className="space-y-2 text-muted">
            <li className="flex justify-between"><span>Arc Mug × 2</span><span className="tabular-nums">£64.00</span></li>
            <li className="flex justify-between"><span>Wool Throw</span><span className="tabular-nums">£89.00</span></li>
            <li className="flex justify-between"><span>Delivery</span><span>{delivery ? `£${delivery.toFixed(2)}` : 'Free'}</span></li>
          </ul>
          <p className="mt-3 flex justify-between border-t border-border pt-3 font-semibold"><span>Total</span><span className="tabular-nums">£{total.toFixed(2)}</span></p>
        </div>
      </aside>

      <div className="flex flex-col gap-3">
        {expressPay && !done.size && (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="h-11 rounded-lg bg-fg text-sm font-semibold text-inverse">Wallet pay</button>
            <button type="button" className="h-11 rounded-lg border border-border bg-surface text-sm font-semibold">Pay later</button>
            <p className="col-span-2 text-center text-xs text-subtle">or pay with card</p>
          </div>
        )}
        {([
          ['contact', 'Contact', form.email, 1],
          ['delivery', 'Delivery', `${form.address} · ${form.method === 'express' ? 'Express' : 'Standard'}`, 2],
          ['payment', 'Payment', `Card ending ${form.card.slice(-4)}`, 3],
        ] as const).map(([section, title, summary, n]) => (
          <section key={section} className={cn('rounded-xl border bg-surface p-4', open === section ? 'border-border-strong' : 'border-border')}>
            {header(section, title, summary, n)}
            <AnimatePresence initial={false}>
              {open === section && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                  {section === 'contact' && (
                    <form onSubmit={complete('contact', 'delivery')} className="pt-4">
                      <label className="block text-sm font-medium">Email<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} /></label>
                      <button type="submit" disabled={!valid.contact} className="mt-4 h-10 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg disabled:opacity-50">Continue to delivery</button>
                    </form>
                  )}
                  {section === 'delivery' && (
                    <form onSubmit={complete('delivery', 'payment')} className="pt-4">
                      <label className="block text-sm font-medium">Address<input autoComplete="street-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={input} /></label>
                      <fieldset className="mt-3 grid grid-cols-2 gap-2">
                        <legend className="sr-only">Delivery speed</legend>
                        {[['standard', 'Standard', 'Free · Fri'], ['express', 'Express', '£6.95 · Tomorrow']].map(([value, label, note]) => (
                          <label key={value} className="cursor-pointer">
                            <input type="radio" name="method" value={value} checked={form.method === value} onChange={() => setForm({ ...form, method: value! })} className="peer sr-only" />
                            <span className="block rounded-lg border border-border p-2.5 text-sm peer-checked:border-accent peer-checked:bg-accent-soft/60 peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                              <span className="block font-medium">{label}</span>
                              <span className="block text-xs text-muted">{note}</span>
                            </span>
                          </label>
                        ))}
                      </fieldset>
                      <button type="submit" disabled={!valid.delivery} className="mt-4 h-10 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg disabled:opacity-50">Continue to payment</button>
                    </form>
                  )}
                  {section === 'payment' && (
                    <form onSubmit={complete('payment')} className="pt-4">
                      <label className="block text-sm font-medium">
                        Card number
                        <span className="relative block">
                          <input inputMode="numeric" autoComplete="cc-number" value={form.card} onChange={(e) => setForm({ ...form, card: formatCard(e.target.value) })} placeholder="1234 1234 1234 1234" className={cn(input, 'pr-10 font-mono tabular-nums')} />
                          <CreditCard className="absolute top-1/2 right-3 mt-0.75 size-4 -translate-y-1/2 text-subtle" aria-hidden />
                        </span>
                      </label>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <label className="block text-sm font-medium">Expiry<input inputMode="numeric" autoComplete="cc-exp" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: formatExpiry(e.target.value) })} placeholder="MM / YY" className={cn(input, 'font-mono')} /></label>
                        <label className="block text-sm font-medium">CVC<input inputMode="numeric" autoComplete="cc-csc" value={form.cvc} onChange={(e) => setForm({ ...form, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })} className={cn(input, 'font-mono')} /></label>
                      </div>
                      <button type="submit" disabled={!valid.payment} className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-medium text-accent-fg disabled:opacity-50">
                        <Lock className="size-4" aria-hidden /> Pay £{total.toFixed(2)}
                      </button>
                      <p className="mt-2 text-center text-xs text-subtle">Demo only. No payment is taken.</p>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        ))}
      </div>
    </div>
  )
}
