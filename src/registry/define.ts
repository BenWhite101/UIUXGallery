import type { AnyComponentEntry, ComponentEntry } from '@/types/registry'

/**
 * Define a registry entry with full type-checking against the demo's props:
 * control keys, presets and defaults must all match `P`. The entry is then
 * stored type-erased so the gallery can treat every component uniformly.
 */
export function defineComponent<P extends object>(entry: ComponentEntry<P>): AnyComponentEntry {
  return entry as unknown as AnyComponentEntry
}
