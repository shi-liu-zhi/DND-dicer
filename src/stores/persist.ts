import type { PiniaPluginContext } from 'pinia'

const STORAGE_PREFIX = 'dnd-dicer'

/**
 * Persist the roll store to localStorage. Restores on creation and writes on
 * every mutation. Storage failures (private mode, quota) are non-fatal.
 */
export function localStoragePersist({ store }: PiniaPluginContext): void {
  if (store.$id !== 'rolls') return

  const key = `${STORAGE_PREFIX}:${store.$id}`

  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const saved: unknown = JSON.parse(raw)
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        store.$patch(saved as Record<string, any>)
      }
    }
  } catch {
    // Corrupt or unavailable storage: start fresh.
  }

  store.$subscribe(
    (_mutation, state) => {
      try {
        localStorage.setItem(key, JSON.stringify(state))
      } catch {
        // Ignore write failures; the app keeps working in memory.
      }
    },
    { detached: true },
  )
}
