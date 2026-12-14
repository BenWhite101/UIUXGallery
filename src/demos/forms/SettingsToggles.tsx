import { useId, useState } from 'react'
import { Switch, RadioGroup, Checkbox } from 'radix-ui'
import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface SettingsTogglesProps {
  size?: 'sm' | 'md'
  showDescriptions?: boolean
}

/**
 * Switches, checkboxes (with an indeterminate parent) and radio cards: the full
 * family of binary and single-choice inputs, each with a proper label.
 */
export default function SettingsToggles({ size = 'md', showDescriptions = true }: SettingsTogglesProps) {
  const id = useId()
  const [switches, setSwitches] = useState({ digest: true, mentions: true, marketing: false })
  const [channels, setChannels] = useState({ email: true, push: false, sms: false })
  const [frequency, setFrequency] = useState('daily')
  const allChecked = Object.values(channels).every(Boolean)
  const someChecked = Object.values(channels).some(Boolean)
  const track = size === 'sm' ? 'h-4 w-7' : 'h-5 w-9'
  const thumb = size === 'sm' ? 'size-3 data-[state=checked]:translate-x-[13px]' : 'size-4 data-[state=checked]:translate-x-[17px]'

  return (
    <div className="grid w-full max-w-2xl gap-6 @lg:grid-cols-2">
      <section className="rounded-xl border border-border bg-surface p-4">
        <h3 className="text-sm font-semibold">Notifications</h3>
        <ul className="mt-3 divide-y divide-border">
          {[
            { key: 'digest', label: 'Weekly digest', description: 'A summary every Monday' },
            { key: 'mentions', label: 'Mentions', description: 'When someone @mentions you' },
            { key: 'marketing', label: 'Product news', description: 'Occasional updates' },
          ].map((item) => (
            <li key={item.key} className="flex items-center justify-between gap-4 py-2.5">
              <label htmlFor={`${id}-${item.key}`} className="cursor-pointer">
                <span className="block text-sm">{item.label}</span>
                {showDescriptions && <span className="block text-xs text-muted">{item.description}</span>}
              </label>
              <Switch.Root
                id={`${id}-${item.key}`}
                checked={switches[item.key as keyof typeof switches]}
                onCheckedChange={(checked) => setSwitches((s) => ({ ...s, [item.key]: checked }))}
                className={cn('relative inline-flex shrink-0 items-center rounded-full bg-border-strong transition-colors duration-200 data-[state=checked]:bg-accent', track)}
              >
                <Switch.Thumb className={cn('block translate-x-0.5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out', thumb)} />
              </Switch.Root>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4">
        <fieldset>
          <legend className="text-sm font-semibold">Channels</legend>
          <div className="mt-3 flex flex-col gap-2">
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <Checkbox.Root
                checked={allChecked ? true : someChecked ? 'indeterminate' : false}
                onCheckedChange={() => {
                  const next = !allChecked
                  setChannels({ email: next, push: next, sms: next })
                }}
                className="grid size-4.5 place-items-center rounded-[5px] border border-border-strong bg-surface data-[state=checked]:border-accent data-[state=checked]:bg-accent data-[state=indeterminate]:border-accent data-[state=indeterminate]:bg-accent"
              >
                <Checkbox.Indicator className="text-accent-fg">{allChecked ? <Check className="size-3" strokeWidth={3} /> : <Minus className="size-3" strokeWidth={3} />}</Checkbox.Indicator>
              </Checkbox.Root>
              All channels
            </label>
            <div className="ml-6 flex flex-col gap-2">
              {(['email', 'push', 'sms'] as const).map((channel) => (
                <label key={channel} className="flex items-center gap-2.5 text-sm">
                  <Checkbox.Root
                    checked={channels[channel]}
                    onCheckedChange={(checked) => setChannels((c) => ({ ...c, [channel]: checked === true }))}
                    className="grid size-4.5 place-items-center rounded-[5px] border border-border-strong bg-surface data-[state=checked]:border-accent data-[state=checked]:bg-accent"
                  >
                    <Checkbox.Indicator className="text-accent-fg">
                      <Check className="size-3" strokeWidth={3} />
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  {channel === 'sms' ? 'SMS' : channel[0]!.toUpperCase() + channel.slice(1)}
                </label>
              ))}
            </div>
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-semibold">Frequency</legend>
          <RadioGroup.Root value={frequency} onValueChange={setFrequency} className="mt-3 grid grid-cols-3 gap-2">
            {['instant', 'daily', 'weekly'].map((option) => (
              <RadioGroup.Item
                key={option}
                value={option}
                className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border text-sm capitalize transition-colors hover:border-border-strong data-[state=checked]:border-accent data-[state=checked]:bg-accent-soft data-[state=checked]:font-medium data-[state=checked]:text-accent-text"
              >
                <RadioGroup.Indicator>
                  <Check className="size-3.5" aria-hidden />
                </RadioGroup.Indicator>
                {option}
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </fieldset>
      </section>
    </div>
  )
}
