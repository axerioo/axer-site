import { dimToLuminance, hexToRgb, hslToHex, isHex, luminance, mix, type Rgb } from './color'
import { loadJson, saveJson } from './storage'

export interface Gradient {
  id: string
  name: string
  angle: number
  stops: [string, number][]
}

export interface CustomGradient {
  colors: string[]
  angle: number
}

export const GRADIENTS: Gradient[] = [
  { id: 'default', name: 'Default', angle: 90, stops: [['#00dbde', 0], ['#fc00ff', 100]] },
  { id: 'aurora', name: 'Aurora', angle: 115, stops: [['#0f2027', 0], ['#2c5364', 40], ['#24fe41', 100]] },
  { id: 'sunrise', name: 'Sunrise', angle: 115, stops: [['#ff512f', 0], ['#f09819', 100]] },
  { id: 'cherry', name: 'Cherry', angle: 115, stops: [['#5e0a1e', 0], ['#c9184a', 55], ['#ff5c72', 100]] },
  { id: 'ocean', name: 'Ocean', angle: 115, stops: [['#1a2980', 0], ['#26d0ce', 100]] },
  { id: 'forest', name: 'Forest', angle: 115, stops: [['#134e5e', 0], ['#71b280', 100]] },
  { id: 'midnight', name: 'Midnight', angle: 115, stops: [['#0f0c29', 0], ['#302b63', 55], ['#24243e', 100]] },
  { id: 'graphite', name: 'Graphite', angle: 115, stops: [['#16181d', 0], ['#2f3439', 100]] },
]

export const CUSTOM_ID = 'custom'
export const MAX_COLORS = 4

const STORAGE_KEY = 'axer:background'
const CUSTOM_KEY = 'axer:background:custom'
const MOTION_KEY = 'axer:background:motion'
const DEFAULT_ID = 'default'

export const gradientImage = (gradient: Gradient): string => {
  const stops = gradient.stops.map(([color, at]) => `${color} ${at}%`)
  if (stops.length === 1) stops.push(`${gradient.stops[0][0]} 100%`)
  return `linear-gradient(${gradient.angle}deg, ${stops.join(', ')})`
}

const fromCustom = ({ colors, angle }: CustomGradient): Gradient => ({
  id: CUSTOM_ID,
  name: 'Custom',
  angle,
  stops: colors.map((color, index) => [color, colors.length === 1 ? 0 : Math.round((index / (colors.length - 1)) * 100)]),
})

const loadCustom = (): CustomGradient | null => {
  const saved = loadJson<Partial<CustomGradient> | null>(localStorage, CUSTOM_KEY, null)
  if (!saved || !Array.isArray(saved.colors)) return null
  const colors = saved.colors.filter(isHex).slice(0, MAX_COLORS)
  if (colors.length === 0) return null
  const angle = Number(saved.angle)
  return { colors, angle: Number.isFinite(angle) ? Math.min(360, Math.max(0, Math.round(angle))) : 90 }
}

const findPreset = (id: string): Gradient | undefined => GRADIENTS.find((gradient) => gradient.id === id)

const initialCustom = loadCustom()

const initialId = (): string => {
  const saved = loadJson<string>(localStorage, STORAGE_KEY, DEFAULT_ID)
  if (saved === CUSTOM_ID) return initialCustom ? CUSTOM_ID : DEFAULT_ID
  return findPreset(saved) ? saved : DEFAULT_ID
}

const state = $state<{ id: string; custom: CustomGradient | null; motion: boolean }>({
  id: initialId(),
  custom: initialCustom,
  motion: loadJson<unknown>(localStorage, MOTION_KEY, true) !== false,
})

const current = (): Gradient =>
  state.id === CUSTOM_ID && state.custom ? fromCustom(state.custom) : (findPreset(state.id) ?? GRADIENTS[0])

const select = (id: string): void => {
  state.id = id
  saveJson(localStorage, STORAGE_KEY, id)
}

export const background = {
  get id(): string {
    return state.id
  },
  get gradient(): Gradient {
    return current()
  },
  get custom(): CustomGradient | null {
    return state.custom
  },
  get motion(): boolean {
    return state.motion
  },
  set motion(enabled: boolean) {
    state.motion = enabled
    saveJson(localStorage, MOTION_KEY, enabled)
  },
  set(id: string): void {
    if (findPreset(id)) select(id)
  },
  useCustom(): void {
    if (!state.custom) {
      const { stops, angle } = current()
      this.setCustom({ colors: stops.map(([color]) => color), angle })
    } else {
      select(CUSTOM_ID)
    }
  },
  setCustom(custom: CustomGradient): void {
    state.custom = custom
    saveJson(localStorage, CUSTOM_KEY, custom)
    select(CUSTOM_ID)
  },
  shuffle(): void {
    const hue = Math.floor(Math.random() * 360)
    const spread = 40 + Math.floor(Math.random() * 100)
    this.setCustom({
      colors: [hslToHex(hue, 80, 45), hslToHex((hue + spread) % 360, 85, 55)],
      angle: Math.floor(Math.random() * 24) * 15,
    })
  },
}

export interface Adaptation {
  tone: 'dark' | 'light'
  dim: number
  tint: number
  color: string
}

const INK: Rgb = [8, 11, 16]

// Works out how much help the gradient needs for text to stay readable.
// `dense` pages (the dashboard) put small colored text straight on the backdrop,
// so they always stay dark; other pages flip to dark text on bright custom colors.
export const adaptTo = (gradient: Gradient, dense: boolean): Adaptation => {
  const colors = gradient.stops.map(([color]) => hexToRgb(color))
  const samples = [...colors]
  for (let i = 1; i < colors.length; i++) {
    for (const amount of [0.25, 0.5, 0.75]) samples.push(mix(colors[i - 1], colors[i], amount))
  }
  const levels = samples.map(luminance)
  const brightest = samples[levels.indexOf(Math.max(...levels))]
  const isCustom = gradient.id === CUSTOM_ID
  const average = samples.reduce<Rgb>((sum, rgb) => [sum[0] + rgb[0], sum[1] + rgb[1], sum[2] + rgb[2]], [0, 0, 0])
  const colorAt = (dim: number): string => {
    const rgb = mix([average[0] / samples.length, average[1] / samples.length, average[2] / samples.length], INK, dim)
    return `rgb(${rgb.map(Math.round).join(', ')})`
  }

  if (!dense && isCustom && Math.min(...levels) > 0.3) return { tone: 'light', dim: 0, tint: 0, color: colorAt(0) }

  const target = dense ? 0.14 : 0.3
  const dim = dimToLuminance(brightest, INK, target)
  const tint = dimToLuminance(mix(brightest, INK, dim), INK, 0.1)
  return { tone: 'dark', dim, tint: Math.min(0.62, Math.max(0.14, tint)), color: colorAt(dim) }
}
