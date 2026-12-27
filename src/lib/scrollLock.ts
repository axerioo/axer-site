let count = 0

export const lockScroll = (): void => {
  count += 1
  const root = document.documentElement
  // Keep the space of a visible scrollbar, so the page does not jump when it disappears
  if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable'
  root.style.overflow = 'hidden'
}

export const unlockScroll = (): void => {
  count = Math.max(0, count - 1)
  if (count > 0) return
  document.documentElement.style.overflow = ''
  document.documentElement.style.scrollbarGutter = ''
}
