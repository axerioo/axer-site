<script lang="ts">
  import type { Snippet } from 'svelte'
  import { materialize } from '../motion'
  import { openOverlay, portal } from '../overlays'

  let { children, width = 280 }: { children: Snippet; width?: number } = $props()

  const MARGIN = 12
  const SHEET_BREAKPOINT = 560

  let open = $state(false)
  let trigger: HTMLButtonElement | undefined = $state()
  let panel: HTMLElement | undefined = $state()
  let sheet = $state(false)
  let position = $state('')

  const place = () => {
    if (!open || !trigger) return
    sheet = window.innerWidth <= SHEET_BREAKPOINT
    if (sheet) {
      position = ''
      return
    }
    const anchor = trigger.getBoundingClientRect()
    const viewport = document.documentElement.clientWidth
    const top = anchor.bottom + MARGIN
    const right = Math.min(Math.max(MARGIN, viewport - anchor.right), Math.max(MARGIN, viewport - width - MARGIN))
    position = `top: ${top}px; right: ${right}px; width: ${width}px; max-height: ${window.innerHeight - top - MARGIN}px`
  }

  const toggle = () => {
    open = !open
    place()
  }

  $effect(() => {
    if (!open || !panel) return
    const release = openOverlay({ node: panel, modal: false, close: () => (open = false) })
    panel.focus({ preventScroll: true })
    return release
  })

  const onWindowPointerDown = (event: PointerEvent) => {
    const target = event.target as Node
    if (open && !panel?.contains(target) && !trigger?.contains(target)) open = false
  }
</script>

<svelte:window onpointerdown={onWindowPointerDown} onresize={place} />

<button
  class="icon-btn"
  title="Help"
  aria-label="Help"
  aria-haspopup="dialog"
  aria-expanded={open}
  bind:this={trigger}
  onclick={toggle}
>
  <span class="mark" aria-hidden="true">?</span>
</button>

{#if open}
  <div
    class="panel glass-lg"
    class:sheet
    style={position}
    role="dialog"
    aria-label="Help"
    tabindex="-1"
    use:portal
    bind:this={panel}
    transition:materialize={sheet ? { y: 40 } : { y: -8, scale: 0.92 }}
  >
    <div class="scroll">
      {@render children()}
    </div>
  </div>
{/if}

<style>
  .mark {
    font-size: 17px;
    font-weight: 700;
    line-height: 1;
  }

  .panel {
    position: fixed;
    z-index: 60;
    display: flex;
    flex-direction: column;
    transform-origin: top right;
  }

  .panel:focus {
    outline: none;
  }

  .panel.sheet {
    left: calc(10px + var(--safe-left));
    right: calc(10px + var(--safe-right));
    bottom: calc(10px + var(--safe-bottom));
    max-height: 72dvh;
    border-radius: 32px;
    transform-origin: bottom;
  }

  .scroll {
    min-height: 0;
    padding: 14px;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-radius: inherit;
  }

  .sheet .scroll {
    padding: 18px;
  }
</style>
