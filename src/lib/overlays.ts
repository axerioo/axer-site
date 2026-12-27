// Stack of open overlays (dialogs, drawers, popovers). Escape closes only the
// top one, and everything under a modal is inert, which also traps focus.

interface Overlay {
  node: HTMLElement
  modal: boolean
  close: () => void
}

const stack: Overlay[] = []

const syncInert = (): void => {
  const topModal = stack.map((overlay) => overlay.modal).lastIndexOf(true)
  const app = document.getElementById('app')
  if (app) app.inert = topModal !== -1
  stack.forEach((overlay, index) => (overlay.node.inert = index < topModal))
}

window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || stack.length === 0) return
  // Marks the key as handled for page-level shortcuts
  event.preventDefault()
  stack[stack.length - 1].close()
})

export const openOverlay = (overlay: Overlay): (() => void) => {
  const previous = document.activeElement
  if (!overlay.modal) stack.forEach((other) => !other.modal && other.close())
  stack.push(overlay)
  syncInert()

  return () => {
    const hadFocus = overlay.node.contains(document.activeElement) || document.activeElement === document.body
    const index = stack.indexOf(overlay)
    if (index !== -1) stack.splice(index, 1)
    syncInert()
    if (hadFocus && previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
  }
}

export const modalOpen = (): boolean => stack.some((overlay) => overlay.modal)

export const closeOverlays = (): void => {
  for (const overlay of [...stack].reverse()) overlay.close()
}

// Moves an element to <body> so no ancestor's filter or overflow affects it
export const portal = (node: HTMLElement): { destroy: () => void } => {
  document.body.append(node)
  return { destroy: () => node.remove() }
}
