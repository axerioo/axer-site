<script lang="ts">
  import type { Snippet } from 'svelte'
  import { fullscreen, suggestHomeScreen } from '../fullscreen.svelte'
  import { closeOverlays, modalOpen } from '../overlays'
  import { zen } from '../zen.svelte'
  import Backdrop from './Backdrop.svelte'
  import BackgroundPicker from './BackgroundPicker.svelte'
  import GitHubButton from './GitHubButton.svelte'
  import Popover from './Popover.svelte'
  import SiteFooter from './SiteFooter.svelte'

  let {
    children,
    controls,
  }: {
    children: Snippet
    controls?: Snippet
  } = $props()

  const HINT_MS = 3200
  const IDLE_MS = 2500

  let hintVisible = $state(false)
  let hintTimeout: ReturnType<typeof setTimeout> | undefined

  let cursorIdle = $state(false)
  let idleTimeout: ReturnType<typeof setTimeout> | undefined

  let touch = $state(window.matchMedia('(pointer: coarse)').matches)
  let zenAtPointerDown = false

  const toggleZen = () => {
    closeOverlays()
    // The click that hides the interface must not bring it back
    zenAtPointerDown = false
    zen.toggle()
  }

  $effect(() => {
    if (!zen.active) return
    hintVisible = true
    hintTimeout = setTimeout(() => (hintVisible = false), HINT_MS)
    return () => {
      clearTimeout(hintTimeout)
      clearTimeout(idleTimeout)
      hintVisible = false
      cursorIdle = false
    }
  })

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || modalOpen()) return
    if ((event.target as HTMLElement).closest('input:not([type="checkbox"]), select, textarea')) return
    const key = event.key.toLowerCase()
    if (key === 'i') toggleZen()
    else if (key === 'f') void fullscreen.toggle()
    else if (key === 'escape') zen.exit()
  }

  const onPointerMove = () => {
    cursorIdle = false
    clearTimeout(idleTimeout)
    if (zen.active) idleTimeout = setTimeout(() => (cursorIdle = true), IDLE_MS)
  }

  const onPointerDown = (event: PointerEvent) => {
    touch = event.pointerType !== 'mouse'
    zenAtPointerDown = zen.active
  }

  // A tap anywhere brings the interface back. Uses click rather than pointerup so the
  // tap cannot land on a control that just reappeared, and skips the tap that hid it.
  const onClick = () => {
    if (touch && zenAtPointerDown) zen.exit()
  }
</script>

<svelte:window
  onkeydown={onKeyDown}
  onpointermove={onPointerMove}
  onpointerdown={onPointerDown}
  onclick={onClick}
/>

<Backdrop clear={zen.active} />

<div class="page" class:zen={zen.active} class:cursor-hidden={zen.active && cursorIdle}>
  <div class="chrome top-bar" inert={zen.active}>
    <div class="toolbar glass">
      {@render controls?.()}
      <button class="icon-btn" title="Hide interface (I)" aria-label="Hide interface" onclick={toggleZen}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>
        </svg>
      </button>
      {#if fullscreen.supported}
        <button
          class="icon-btn"
          title="{fullscreen.active ? 'Exit fullscreen' : 'Fullscreen'} (F)"
          aria-label={fullscreen.active ? 'Exit fullscreen' : 'Fullscreen'}
          onclick={() => fullscreen.toggle()}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            {#if fullscreen.active}
              <path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>
            {:else}
              <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>
            {/if}
          </svg>
        </button>
      {/if}
      <BackgroundPicker />
      <Popover label="Help" width={280}>
        {#snippet icon()}<span class="help-icon" aria-hidden="true">?</span>{/snippet}
        <div class="help">
          <div class="option"><span>Hide interface</span><kbd>I</kbd></div>
          {#if fullscreen.supported}
            <div class="option"><span>Fullscreen</span><kbd>F</kbd></div>
          {/if}
          <p>On a touchscreen, use the buttons in the toolbar and tap anywhere to bring the interface back.</p>
          {#if suggestHomeScreen}
            <p>iPhone browsers have no fullscreen. Use Share → Add to Home Screen to open this page without the browser bars.</p>
          {/if}
        </div>
      </Popover>
    </div>
  </div>

  <main>
    {@render children()}
  </main>

  <div class="chrome bottom-bar" inert={zen.active}>
    <SiteFooter />
    <div class="github-slot">
      <GitHubButton />
    </div>
  </div>

  {#if zen.active}
    <!-- Way out for keyboards and screen readers -->
    <button class="btn glass show visually-hidden" onclick={() => zen.exit()}>Show interface</button>
  {/if}

  <div class="hint glass" class:visible={hintVisible} aria-hidden="true">
    {touch ? 'Tap anywhere to bring the interface back' : 'Press I to bring the interface back'}
  </div>
</div>

<style>
  .page {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    overflow: hidden;
  }

  .page.cursor-hidden,
  .page.cursor-hidden :global(*) {
    cursor: none !important;
  }

  .chrome {
    display: flex;
    padding: var(--edge) calc(var(--edge) + var(--safe-right)) var(--edge) calc(var(--edge) + var(--safe-left));
    transition: transform 0.45s var(--ease-out);
  }

  /* Fades the glass itself: opacity on a parent would switch its blur off mid-fade */
  .chrome :global(.glass) {
    transition: opacity 0.45s var(--ease-out);
  }

  .page.zen .chrome :global(.glass) {
    opacity: 0;
  }

  .top-bar {
    justify-content: flex-end;
    padding-top: calc(var(--edge) + var(--safe-top));
  }

  .page.zen .top-bar {
    transform: translateY(-8px);
  }

  main {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 0;
    padding: 0 calc(24px + var(--safe-right)) 0 calc(24px + var(--safe-left));
  }

  .bottom-bar {
    position: relative;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding-bottom: calc(var(--edge) + var(--safe-bottom));
  }

  .page.zen .bottom-bar {
    transform: translateY(8px);
  }

  .github-slot {
    position: absolute;
    right: calc(var(--edge) + var(--safe-right));
  }

  .help-icon {
    font-size: 17px;
    font-weight: 700;
    line-height: 1;
  }

  .help p {
    margin: 6px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--text-2);
  }

  .show:focus {
    position: fixed;
    top: calc(var(--edge) + var(--safe-top));
    left: 0;
    right: 0;
    width: max-content;
    margin: 0 auto;
  }

  .hint {
    position: fixed;
    bottom: calc(28px + var(--safe-bottom));
    left: 50%;
    width: max-content;
    max-width: calc(100vw - 32px);
    transform: translateX(-50%);
    padding: 11px 18px;
    border-radius: var(--radius-full);
    font-size: 13.5px;
    font-weight: 550;
    text-align: center;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.4s var(--ease-out);
  }

  .hint.visible {
    opacity: 1;
  }

  @media (max-width: 560px) {
    .github-slot {
      position: static;
    }
  }
</style>
