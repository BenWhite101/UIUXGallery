import { useId, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import type { AnyComponentEntry, ControlValue } from '@/types/registry'
import { cn } from '@/lib/cn'
import { Switch } from '@/components/ui/Switch'
import { Slider } from '@/components/ui/Slider'
import { Select } from '@/components/ui/Select'

type Values = Record<string, ControlValue | undefined>

interface PropsPanelProps {
  entry: AnyComponentEntry
  values: Values
  onChange: (key: string, value: ControlValue) => void
  onReset: () => void
  className?: string
}

const inputClass =
  'h-8 w-full rounded-md border border-border bg-surface px-2.5 text-sm text-fg shadow-xs transition-colors hover:border-border-strong'

export function ControlRow({ label, htmlFor, children, inline, value }: { label: string; htmlFor: string; children: ReactNode; inline?: boolean; value?: string }) {
  return (
    <div className={cn('flex gap-2', inline ? 'items-center justify-between' : 'flex-col')}>
      <div className="flex items-center justify-between">
        <label htmlFor={htmlFor} className="text-xs font-medium text-muted">
          {label}
        </label>
        {value !== undefined && <span className="font-mono text-2xs text-subtle tabular">{value}</span>}
      </div>
      {children}
    </div>
  )
}

/** Renders the declarative `controls` of a registry entry as a live props editor. */
export function PropsPanel({ entry, values, onChange, onReset, className }: PropsPanelProps) {
  const baseId = useId()
  const controls = entry.controls ?? []
  const groups = [...new Set(controls.map((control) => control.group ?? 'Properties'))]
  const dirty = controls.some((control) => values[control.key] !== entry.defaultProps[control.key])

  if (controls.length === 0) {
    return (
      <div className={cn('p-4 text-sm text-muted', className)}>
        This component has no adjustable properties. Interact with the preview directly.
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex h-11 items-center justify-between border-b border-border pr-2 pl-4">
        <h2 className="text-xs font-semibold tracking-wide text-subtle uppercase">Properties</h2>
        <button
          type="button"
          onClick={onReset}
          disabled={!dirty}
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:opacity-40"
        >
          <RotateCcw className="size-3" aria-hidden /> Reset
        </button>
      </div>
      <div className="scrollbar-thin flex flex-col gap-5 overflow-y-auto p-4">
        {groups.map((group) => (
          <fieldset key={group} className="flex flex-col gap-3.5">
            {groups.length > 1 && <legend className="mb-1 text-2xs font-medium tracking-wide text-subtle uppercase">{group}</legend>}
            {controls
              .filter((control) => (control.group ?? 'Properties') === group)
              .map((control) => {
                const id = `${baseId}-${control.key}`
                const value = values[control.key]
                switch (control.type) {
                  case 'boolean':
                    return (
                      <ControlRow key={control.key} label={control.label} htmlFor={id} inline>
                        <Switch id={id} checked={Boolean(value)} onCheckedChange={(next) => onChange(control.key, next)} />
                      </ControlRow>
                    )
                  case 'select':
                    return control.options.length <= 3 ? (
                      <ControlRow key={control.key} label={control.label} htmlFor={id}>
                        <div id={id} role="group" aria-label={control.label} className="grid auto-cols-fr grid-flow-col gap-0.5 rounded-md bg-surface-2 p-0.5">
                          {control.options.map((option) => (
                            <button
                              key={option}
                              type="button"
                              aria-pressed={value === option}
                              onClick={() => onChange(control.key, option)}
                              className={cn(
                                'h-7 truncate rounded-[5px] px-2 text-xs font-medium capitalize transition-colors',
                                value === option ? 'bg-surface text-fg shadow-sm ring-1 ring-border' : 'text-muted hover:text-fg',
                              )}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </ControlRow>
                    ) : (
                      <ControlRow key={control.key} label={control.label} htmlFor={id}>
                        <Select id={id} size="sm" value={String(value)} onChange={(event) => onChange(control.key, event.target.value)} options={control.options} />
                      </ControlRow>
                    )
                  case 'range':
                    return (
                      <ControlRow key={control.key} label={control.label} htmlFor={id} value={`${String(value)}${control.unit ?? ''}`}>
                        <Slider
                          label={control.label}
                          value={Number(value)}
                          min={control.min}
                          max={control.max}
                          step={control.step}
                          onChange={(next) => onChange(control.key, next)}
                        />
                      </ControlRow>
                    )
                  case 'text':
                    return (
                      <ControlRow key={control.key} label={control.label} htmlFor={id}>
                        {control.multiline ? (
                          <textarea id={id} rows={3} className={cn(inputClass, 'h-auto py-1.5')} value={String(value ?? '')} onChange={(event) => onChange(control.key, event.target.value)} />
                        ) : (
                          <input id={id} className={inputClass} value={String(value ?? '')} onChange={(event) => onChange(control.key, event.target.value)} />
                        )}
                      </ControlRow>
                    )
                  case 'color':
                    return (
                      <ControlRow key={control.key} label={control.label} htmlFor={id} value={String(value)}>
                        <div className="flex items-center gap-2">
                          <input
                            id={id}
                            type="color"
                            value={String(value)}
                            onChange={(event) => onChange(control.key, event.target.value)}
                            className="h-8 w-10 cursor-pointer rounded-md border border-border bg-surface p-0.5"
                          />
                          {control.swatches?.map((swatch) => (
                            <button
                              key={swatch}
                              type="button"
                              aria-label={`Use ${swatch}`}
                              onClick={() => onChange(control.key, swatch)}
                              className={cn('size-6 rounded-full ring-offset-2 ring-offset-surface', value === swatch && 'ring-2 ring-fg')}
                              style={{ background: swatch }}
                            />
                          ))}
                        </div>
                      </ControlRow>
                    )
                  default:
                    return null
                }
              })}
          </fieldset>
        ))}
      </div>
    </div>
  )
}
