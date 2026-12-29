import { cubicOut } from 'svelte/easing'
import type { TransitionConfig } from 'svelte/transition'

const reduced = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const fade = (_node: Element): TransitionConfig => ({
  duration: reduced() ? 0 : 200,
  css: (t) => `opacity: ${t}`,
})

export const materialize = (
  _node: Element,
  { x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number } = {},
): TransitionConfig => ({
  duration: reduced() ? 0 : 260,
  easing: cubicOut,
  css: (t, u) =>
    `opacity: ${Math.min(1, t * 1.6)}; transform: translate(${x * u}px, ${y * u}px) scale(${scale + (1 - scale) * t})`,
})
