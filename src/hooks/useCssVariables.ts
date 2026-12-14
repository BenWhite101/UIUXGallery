import { useEffect, useState } from 'react'
import { usePreferences } from '@/providers/PreferencesProvider'

/** Read the computed values of CSS custom properties, refreshing when theme or accent changes. */
export function useCssVariables(names: readonly string[]): Record<string, string> {
  const { resolvedTheme, preferences } = usePreferences()
  const [values, setValues] = useState<Record<string, string>>({})
  const key = names.join('|')

  useEffect(() => {
    // Wait a frame so the new data-theme / data-accent attributes have applied.
    const frame = requestAnimationFrame(() => {
      const styles = getComputedStyle(document.documentElement)
      setValues(Object.fromEntries(key.split('|').map((name) => [name, styles.getPropertyValue(name).trim()])))
    })
    return () => cancelAnimationFrame(frame)
  }, [key, resolvedTheme, preferences.accent])

  return values
}
