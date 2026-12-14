import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Bell, Mail, Smartphone } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface NotificationPreferencesProps {
  showQuietHours?: boolean
}

type Channel = 'email' | 'push' | 'sms'
const channels: { id: Channel; label: string; icon: typeof Mail }[] = [
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'push', label: 'Push', icon: Bell },
  { id: 'sms', label: 'SMS', icon: Smartphone },
]
const topics = [
  { id: 'mentions', label: 'Mentions & replies', description: 'When someone talks to you directly' },
  { id: 'assigned', label: 'Assigned to you', description: 'Tasks and reviews you own' },
  { id: 'digest', label: 'Weekly digest', description: 'A Monday summary of activity' },
  { id: 'billing', label: 'Billing', description: 'Invoices and payment issues', locked: true },
]

type Matrix = Record<string, Record<Channel, boolean>>
const initial: Matrix = {
  mentions: { email: true, push: true, sms: false },
  assigned: { email: true, push: false, sms: false },
  digest: { email: true, push: false, sms: false },
  billing: { email: true, push: false, sms: false },
}

/**
 * A notification matrix (topic × channel) with column toggles, a required row,
 * quiet hours and a sticky save bar that only appears when something changed.
 */
export default function NotificationPreferences({ showQuietHours = true }: NotificationPreferencesProps) {
  const [saved, setSaved] = useState(initial)
  const [matrix, setMatrix] = useState(initial)
  const [quiet, setQuiet] = useState(true)
  const [savedQuiet, setSavedQuiet] = useState(true)
  const [toast, setToast] = useState(false)
  const dirty = useMemo(() => JSON.stringify(matrix) !== JSON.stringify(saved) || quiet !== savedQuiet, [matrix, saved, quiet, savedQuiet])

  const toggle = (topic: string, channel: Channel) => setMatrix((m) => ({ ...m, [topic]: { ...m[topic]!, [channel]: !m[topic]![channel] } }))
  const column = (channel: Channel) => {
    const editable = topics.filter((t) => !t.locked)
    const allOn = editable.every((t) => matrix[t.id]![channel])
    setMatrix((m) => Object.fromEntries(Object.entries(m).map(([id, row]) => [id, topics.find((t) => t.id === id)?.locked ? row : { ...row, [channel]: !allOn }])) as Matrix)
  }

  return (
    <div className="relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface">
      <table className="w-full text-sm">
        <caption className="px-4 pt-4 pb-2 text-left">
          <span className="block text-sm font-semibold">Notifications</span>
          <span className="block text-xs font-normal text-muted">Choose where each kind of update reaches you.</span>
        </caption>
        <thead>
          <tr className="border-b border-border text-xs text-muted">
            <th scope="col" className="px-4 py-2 text-left font-medium">Topic</th>
            {channels.map((channel) => (
              <th key={channel.id} scope="col" className="w-20 px-2 py-2 font-medium">
                <button type="button" onClick={() => column(channel.id)} className="inline-flex flex-col items-center gap-1 rounded-md px-2 py-1 hover:bg-surface-2 hover:text-fg" aria-label={`Toggle ${channel.label} for all topics`}>
                  <channel.icon className="size-4" aria-hidden />
                  {channel.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {topics.map((topic) => (
            <tr key={topic.id}>
              <th scope="row" className="px-4 py-3 text-left font-normal">
                <span className="block font-medium">{topic.label}</span>
                <span className="block text-xs text-muted">{topic.locked ? 'Required for account security' : topic.description}</span>
              </th>
              {channels.map((channel) => {
                const on = matrix[topic.id]![channel.id]
                const locked = topic.locked && channel.id === 'email'
                return (
                  <td key={channel.id} className="px-2 text-center">
                    <input type="checkbox" checked={on} disabled={locked} onChange={() => toggle(topic.id, channel.id)} aria-label={`${topic.label} by ${channel.label}`} className="size-4 accent-[var(--accent)] disabled:opacity-50" />
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {showQuietHours && (
        <label className="flex items-center justify-between gap-4 border-t border-border px-4 py-3">
          <span>
            <span className="block text-sm font-medium">Quiet hours</span>
            <span className="block text-xs text-muted">Pause push and SMS from 22:00 to 07:00</span>
          </span>
          <input type="checkbox" role="switch" checked={quiet} onChange={() => setQuiet((q) => !q)} className="peer sr-only" />
          <span aria-hidden className={cn('relative h-5 w-9 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring', quiet ? 'bg-accent' : 'bg-border-strong')}>
            <span className={cn('absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform', quiet && 'translate-x-4')} />
          </span>
        </label>
      )}
      <AnimatePresence>
        {(dirty || toast) && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', bounce: 0.1, duration: 0.35 }} className="flex items-center gap-3 border-t border-border bg-surface-2 px-4 py-2.5" role="status">
            <span className="text-xs text-muted">{toast ? 'Preferences saved' : 'You have unsaved changes'}</span>
            {!toast && (
              <>
                <button type="button" onClick={() => { setMatrix(saved); setQuiet(savedQuiet) }} className="ml-auto h-8 rounded-md px-3 text-xs font-medium text-muted hover:text-fg">Discard</button>
                <button type="button" onClick={() => { setSaved(matrix); setSavedQuiet(quiet); setToast(true); window.setTimeout(() => setToast(false), 1800) }} className="h-8 rounded-md bg-accent px-3 text-xs font-medium text-accent-fg">Save changes</button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
