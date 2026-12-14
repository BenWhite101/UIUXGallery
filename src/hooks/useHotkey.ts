import { useEffect, useLayoutEffect, useRef } from 'react'

export interface HotkeyOptions {
  /** Require Cmd on macOS / Ctrl elsewhere. */
  mod?: boolean
  shift?: boolean
  /** Fire even when focus is inside a text field. Defaults to `mod`. */
  allowInInputs?: boolean
  enabled?: boolean
}

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
export const modKeyLabel = isMac ? '⌘' : 'Ctrl'

/** Register a global keyboard shortcut. `key` is compared case-insensitively against `event.key`. */
export function useHotkey(key: string, handler: (event: KeyboardEvent) => void, options: HotkeyOptions = {}): void {
  const { mod = false, shift = false, allowInInputs = mod, enabled = true } = options
  const handlerRef = useRef(handler)
  useLayoutEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key.toLowerCase()) return
      const modPressed = isMac ? event.metaKey : event.ctrlKey
      if (mod !== modPressed) return
      if (shift !== event.shiftKey) return
      if (!mod && (event.metaKey || event.ctrlKey || event.altKey)) return
      if (!allowInInputs && isEditable(event.target)) return
      event.preventDefault()
      handlerRef.current(event)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [key, mod, shift, allowInInputs, enabled])
}
