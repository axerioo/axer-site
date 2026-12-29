// Fullscreen with the prefixed API older iPads need. iPhones have neither.

interface WebkitDocument extends Document {
  webkitFullscreenEnabled?: boolean
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => void
}

interface WebkitElement extends HTMLElement {
  webkitRequestFullscreen?: () => void
}

const doc = document as WebkitDocument
const root = document.documentElement as WebkitElement

const isActive = (): boolean => Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement)

const state = $state({ active: isActive() })

const sync = (): void => {
  state.active = isActive()
}
document.addEventListener('fullscreenchange', sync)
document.addEventListener('webkitfullscreenchange', sync)

export const fullscreen = {
  supported: Boolean(doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled),
  get active(): boolean {
    return state.active
  },
  async toggle(): Promise<void> {
    try {
      if (isActive()) await (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.())
      else await (root.requestFullscreen ? root.requestFullscreen() : root.webkitRequestFullscreen?.())
    } catch {}
  },
}

const needsHomeScreen =
  !fullscreen.supported && /iPhone|iPod/.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches

export const showFullscreenButton = fullscreen.supported || needsHomeScreen
