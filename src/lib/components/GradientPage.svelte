<script lang="ts">
  import type { Snippet } from 'svelte'
  import { fullscreen, showFullscreenButton } from '../fullscreen.svelte'
  import { closeOverlays } from '../overlays'
  import { shortcutKey } from '../shortcuts'
  import { zen } from '../zen.svelte'
  import Backdrop from './Backdrop.svelte'
  import BackgroundSettings from './BackgroundSettings.svelte'
  import FullscreenButton from './FullscreenButton.svelte'
  import GitHubButton from './GitHubButton.svelte'
  import HelpPopover from './HelpPopover.svelte'
  import Modal from './Modal.svelte'
  import SiteFooter from './SiteFooter.svelte'

  let {
    children,
    settings,
  }: {
    children: Snippet
    settings?: Snippet
  } = $props()

  let settingsOpen = $state(false)

  const HINT_MS = 3200
  const IDLE_MS = 2500

  let hintVisible = $state(false)

  let cursorIdle = $state(false)
  let idleTimeout: ReturnType<typeof setTimeout> | undefined

  let touch = $state(window.matchMedia('(pointer: coarse)').matches)
  let zenAtPointerDown = false

  const toggleZen = () => {
    closeOverlays()
    // Keyboard clicks have no pointerdown, so the flag may still be set from an earlier tap
    zenAtPointerDown = false
    zen.toggle()
  }

  $effect(() => {
    if (!zen.active) return
    hintVisible = true
    const hintTimeout = setTimeout(() => (hintVisible = false), HINT_MS)
    return () => {
      clearTimeout(hintTimeout)
      clearTimeout(idleTimeout)
      hintVisible = false
      cursorIdle = false
    }
  })

  const onKeyDown = (event: KeyboardEvent) => {
    const key = shortcutKey(event)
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

  // Not on pointerup: the click that follows could land on a control that just reappeared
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

<Modal open={settingsOpen} onclose={() => (settingsOpen = false)} label="Settings">
  {@render settings?.()}
  <section class="settings-group">
    <h3>Background</h3>
    <BackgroundSettings />
  </section>
</Modal>

<div class="page" class:zen={zen.active} class:cursor-hidden={zen.active && cursorIdle}>
  <div class="chrome top-bar" inert={zen.active}>
    <div class="toolbar glass">
      <HelpPopover>
        <div class="help">
          <div class="keys">
            <div class="option"><span>Hide interface</span><kbd>I</kbd></div>
            {#if fullscreen.supported}
              <div class="option"><span>Fullscreen</span><kbd>F</kbd></div>
            {/if}
          </div>
          <p class="touch">Tap the crossed-out eye to hide the interface, then tap anywhere to bring it back.</p>
        </div>
      </HelpPopover>
      <button class="icon-btn" title="Settings" aria-label="Settings" onclick={() => (settingsOpen = true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      </button>
      <span class="toolbar-divider" aria-hidden="true"></span>
      <button class="icon-btn" title="Hide interface (I)" aria-label="Hide interface" onclick={toggleZen}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>
        </svg>
      </button>
      {#if showFullscreenButton}<FullscreenButton />{/if}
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

  .help .touch {
    display: none;
  }

  @media (pointer: coarse) {
    .help .keys {
      display: none;
    }

    .help .touch {
      display: block;
    }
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
