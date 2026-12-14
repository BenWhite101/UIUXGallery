import type { ReactNode } from 'react'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { accents, type MotionPreference, type ThemePreference } from '@/config/preferences'
import { usePreferences } from '@/providers/PreferencesProvider'
import { useLibrary } from '@/providers/LibraryProvider'
import { useToast } from '@/providers/ToastProvider'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { clearStorage } from '@/lib/storage'
import { pluralise } from '@/lib/format'
import { cn } from '@/lib/cn'
import { Page } from '@/components/layout/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Switch } from '@/components/ui/Switch'
import { Button } from '@/components/ui/Button'
import { Kbd } from '@/components/ui/Kbd'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { shortcuts } from '@/components/layout/ShortcutsDialog'

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-b border-border py-8 first:pt-0 md:grid-cols-[260px_1fr] md:gap-10">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  )
}

function Row({ label, description, htmlFor, children }: { label: string; description?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  useDocumentTitle('Settings')
  const { preferences, setPreference, resetPreferences } = usePreferences()
  const { favourites, recent, clearFavourites, clearRecent, restoreFavourites } = useLibrary()
  const { notify } = useToast()

  return (
    <Page className="max-w-5xl">
      <PageHeader title="Settings" description="Preferences are saved in this browser and apply instantly." />

      <Section title="Appearance" description="How Benjo UI looks. Previews can still be switched independently.">
        <Row label="Theme" description="System follows your operating system setting.">
          <SegmentedControl<ThemePreference>
            label="Theme"
            value={preferences.theme}
            onChange={(value) => setPreference('theme', value)}
            options={[
              { value: 'light', label: <><Sun aria-hidden /> Light</> },
              { value: 'dark', label: <><Moon aria-hidden /> Dark</> },
              { value: 'system', label: <><Monitor aria-hidden /> System</> },
            ]}
          />
        </Row>
        <Row label="Accent colour" description="Used for primary actions, focus rings and highlights.">
          <div role="radiogroup" aria-label="Accent colour" className="flex gap-2">
            {accents.map((accent) => {
              const active = preferences.accent === accent.id
              return (
                <button
                  key={accent.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={accent.name}
                  title={accent.name}
                  onClick={() => setPreference('accent', accent.id)}
                  className={cn(
                    'grid size-8 place-items-center rounded-full ring-offset-2 ring-offset-bg transition-shadow',
                    active && 'ring-2 ring-fg',
                  )}
                  style={{ background: accent.swatch }}
                >
                  {active && <Check className="size-4 text-white" aria-hidden />}
                </button>
              )
            })}
          </div>
        </Row>
      </Section>

      <Section title="Motion & previews" description="Tune animation and how much runs at once.">
        <Row label="Motion" description="Reduced keeps transitions instant. System follows your OS setting.">
          <SegmentedControl<MotionPreference>
            label="Motion"
            value={preferences.motion}
            onChange={(value) => setPreference('motion', value)}
            options={[
              { value: 'system', label: 'System' },
              { value: 'full', label: 'Full' },
              { value: 'reduced', label: 'Reduced' },
            ]}
          />
        </Row>
        <Row label="Interactive gallery cards" description="Turn off to show static thumbnails, which is lighter on older devices." htmlFor="live-previews">
          <Switch id="live-previews" checked={preferences.livePreviews} onCheckedChange={(value) => setPreference('livePreviews', value)} />
        </Row>
        <Row label="Wrap long lines in code" htmlFor="code-wrap">
          <Switch id="code-wrap" checked={preferences.codeWrap === 'wrap'} onCheckedChange={(value) => setPreference('codeWrap', value ? 'wrap' : 'scroll')} />
        </Row>
        <Row label="Collapse sidebar" description="Shortcut: [" htmlFor="sidebar">
          <Switch id="sidebar" checked={preferences.sidebarCollapsed} onCheckedChange={(value) => setPreference('sidebarCollapsed', value)} />
        </Row>
      </Section>

      <Section title="Keyboard shortcuts" description="Available everywhere except while typing in a field.">
        <dl className="divide-y divide-border rounded-lg border border-border bg-surface">
          {shortcuts.map((shortcut) => (
            <div key={shortcut.action} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <dt className="text-muted">{shortcut.action}</dt>
              <dd className="flex gap-1">
                {shortcut.keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Your data" description="Everything stays in this browser’s local storage. Nothing is sent anywhere.">
        <Row label="Favourites" description={pluralise(favourites.length, 'saved component')}>
          <Button
            size="sm"
            disabled={favourites.length === 0}
            onClick={() => {
              const saved = [...favourites]
              clearFavourites()
              notify('Favourites cleared', {
                action: { label: 'Undo', onClick: () => restoreFavourites(saved) },
              })
            }}
          >
            Clear favourites
          </Button>
        </Row>
        <Row label="Recently viewed" description={pluralise(recent.length, 'item')}>
          <Button size="sm" disabled={recent.length === 0} onClick={() => { clearRecent(); notify('History cleared') }}>
            Clear history
          </Button>
        </Row>
        <Row label="Reset everything" description="Restores default preferences and removes all saved data.">
          <ConfirmDialog
            title="Reset Benjo UI?"
            description="This restores default preferences and removes your favourites and history from this browser. It can’t be undone."
            confirmLabel="Reset everything"
            onConfirm={() => {
              clearStorage()
              resetPreferences()
              clearFavourites()
              clearRecent()
              notify('Benjo UI has been reset')
            }}
            trigger={
              <Button size="sm" variant="danger">
                Reset Benjo UI
              </Button>
            }
          />
        </Row>
      </Section>
    </Page>
  )
}
