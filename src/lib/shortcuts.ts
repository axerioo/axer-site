import { modalOpen } from './overlays'

// Returns null while typing, with a modifier held, or when an open window should get the key
export const shortcutKey = (event: KeyboardEvent): string | null => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || modalOpen()) return null
  if ((event.target as HTMLElement).closest('input:not([type="checkbox"]), select, textarea')) return null
  return event.key.toLowerCase()
}
