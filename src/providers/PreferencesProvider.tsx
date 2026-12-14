import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { defaultPreferences, type Preferences } from '@/config/preferences'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { flushSync } from 'react-dom'

interface PreferencesContextValue {
  preferences: Preferences
  setPreference: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void
  resetPreferences: () => void
  /** The theme actually applied after resolving "system". */
  resolvedTheme: 'light' | 'dark'
  /** True when motion should be minimised (system setting or in-app override). */
  reducedMotion: boolean
  /** Toggle light/dark with a circular reveal from the given point (View Transitions API). */
  toggleTheme: (origin?: { x: number; y: number }) => void
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useLocalStorage<Preferences>('preferences', defaultPreferences)
  // Merge so newly added preference keys get defaults for returning visitors.
  const preferences = useMemo(() => ({ ...defaultPreferences, ...stored }), [stored])

  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const resolvedTheme = preferences.theme === 'system' ? (systemDark ? 'dark' : 'light') : preferences.theme
  const reducedMotion = preferences.motion === 'reduced' || (preferences.motion === 'system' && systemReduced)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.dataset.accent = preferences.accent
    if (preferences.motion === 'system') delete root.dataset.motion
    else root.dataset.motion = preferences.motion
  }, [resolvedTheme, preferences.accent, preferences.motion])

  const setPreference = useCallback(
    <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
      setStored((previous) => ({ ...defaultPreferences, ...previous, [key]: value }))
    },
    [setStored],
  )

  const resetPreferences = useCallback(() => setStored(defaultPreferences), [setStored])

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next = resolvedTheme === 'dark' ? 'light' : 'dark'
      const apply = () => {
        flushSync(() => setPreference('theme', next))
        document.documentElement.dataset.theme = next
      }
      if (reducedMotion || !document.startViewTransition || !origin) {
        apply()
        return
      }
      const radius = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y),
      )
      const transition = document.startViewTransition(apply)
      void transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${origin.x}px ${origin.y}px)`,
              `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
            ],
          },
          { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
    },
    [resolvedTheme, reducedMotion, setPreference],
  )

  const value = useMemo(
    () => ({ preferences, setPreference, resetPreferences, resolvedTheme, reducedMotion, toggleTheme }),
    [preferences, setPreference, resetPreferences, resolvedTheme, reducedMotion, toggleTheme],
  )

  return (
    <PreferencesContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>{children}</MotionConfig>
    </PreferencesContext.Provider>
  )
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside <PreferencesProvider>')
  return context
}
