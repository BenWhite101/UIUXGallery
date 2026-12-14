const PREFIX = 'benjo:'
/** Prefix used before the rename to Benjo UI; saved data is moved across once. */
const LEGACY_PREFIX = 'atlas:'

function migrateLegacyKeys(): void {
  try {
    const storage = window.localStorage
    for (const key of Object.keys(storage)) {
      if (!key.startsWith(LEGACY_PREFIX)) continue
      const next = PREFIX + key.slice(LEGACY_PREFIX.length)
      const value = storage.getItem(key)
      if (storage.getItem(next) === null && value !== null) storage.setItem(next, value)
      storage.removeItem(key)
    }
  } catch {
    // Storage unavailable: nothing to migrate.
  }
}

migrateLegacyKeys()

/** Full localStorage key for an app key, e.g. `preferences` → `benjo:preferences`. */
export const storageKey = (key: string) => PREFIX + key

/** Read a JSON value from localStorage, falling back safely when unavailable or corrupt. */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage can be full or disabled (private mode). Preferences then live for the session only.
  }
}

export function clearStorage(): void {
  try {
    Object.keys(window.localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => window.localStorage.removeItem(key))
  } catch {
    // ignore
  }
}
