import { useCallback, useEffect, useState } from 'react'
import { readStorage, storageKey, writeStorage } from '@/lib/storage'

type SetValue<T> = (value: T | ((previous: T) => T)) => void

/**
 * State persisted to localStorage and kept in sync across tabs.
 * Keys are namespaced automatically (see lib/storage).
 */
export function useLocalStorage<T>(key: string, initial: T): [T, SetValue<T>] {
  const [value, setValue] = useState<T>(() => readStorage(key, initial))

  useEffect(() => {
    writeStorage(key, value)
  }, [key, value])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey(key) && event.newValue !== null) {
        try {
          setValue(JSON.parse(event.newValue) as T)
        } catch {
          // ignore malformed values from other tabs
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key])

  const set = useCallback<SetValue<T>>((next) => setValue(next), [])
  return [value, set]
}
