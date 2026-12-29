<script lang="ts">
  import type { Snippet } from 'svelte'
  import { fade, materialize } from '../motion'
  import { openOverlay, portal } from '../overlays'
  import { lockScroll, unlockScroll } from '../scrollLock'

  let {
    open,
    onclose,
    label,
    kind = 'sheet',
    children,
    footer,
  }: {
    open: boolean
    onclose: () => void
    label: string
    kind?: 'sheet' | 'alert' | 'drawer'
    children: Snippet
    footer?: Snippet
  } = $props()

  let root: HTMLElement | undefined = $state()
  let panel: HTMLElement | undefined = $state()

  $effect(() => {
    if (!open || !root || !panel) return
    lockScroll()
    const release = openOverlay({ node: root, modal: true, close: () => onclose() })
    const target = panel.querySelector<HTMLElement>('[data-autofocus]') ?? panel
    target.focus({ preventScroll: true })
    return () => {
      release()
      unlockScroll()
    }
  })

  const motion = $derived(
    kind === 'drawer' ? { x: -48 } : kind === 'alert' ? { scale: 0.92 } : { y: 28, scale: 0.97 },
  )
</script>

{#if open}
  <div class="root {kind}" use:portal bind:this={root}>
    <div class="scrim" onclick={() => onclose()} role="presentation" transition:fade></div>
    <div
      class="panel glass-lg"
      role={kind === 'alert' ? 'alertdialog' : 'dialog'}
      aria-modal="true"
      aria-label={label}
      tabindex="-1"
      bind:this={panel}
      transition:materialize={motion}
    >
      {#if kind !== 'alert'}
        <header>
          <h2>{label}</h2>
          <button class="icon-btn sm close" aria-label="Close {label.toLowerCase()}" onclick={() => onclose()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </header>
      {/if}
      <div class="body">
        {@render children()}
      </div>
      {#if footer}
        <footer>{@render footer()}</footer>
      {/if}
    </div>
  </div>
{/if}

<style>
  .root {
    position: fixed;
    inset: 0;
    z-index: 80;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: calc(16px + var(--safe-top)) calc(16px + var(--safe-right)) calc(16px + var(--safe-bottom))
      calc(16px + var(--safe-left));
  }

  .root.alert {
    z-index: 90;
  }

  .root.drawer {
    align-items: stretch;
    justify-content: flex-start;
    padding: calc(10px + var(--safe-top)) calc(10px + var(--safe-right)) calc(10px + var(--safe-bottom))
      calc(10px + var(--safe-left));
  }

  .scrim {
    position: absolute;
    inset: 0;
    background: rgba(4, 6, 10, 0.42);
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: min(480px, 100%);
    max-height: min(100%, 760px);
    border-radius: 30px;
  }

  .panel:focus {
    outline: none;
  }

  .alert .panel {
    width: min(380px, 100%);
  }

  .drawer .panel {
    width: min(400px, 100%);
    max-height: none;
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    gap: 12px;
    padding: 14px 14px 10px 22px;
  }

  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 650;
  }

  .close {
    background: var(--fill-1);
  }

  .body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px 22px 18px;
  }

  .alert .body {
    padding: 22px;
  }

  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    flex-shrink: 0;
    gap: 8px;
    padding: 12px 16px 16px;
    border-top: 1px solid var(--line);
  }

  @media (max-width: 560px) {
    .root.sheet {
      align-items: flex-end;
      padding: calc(24px + var(--safe-top)) 10px calc(10px + var(--safe-bottom));
    }

    .sheet .panel {
      border-radius: 34px;
    }

    footer > :global(.btn) {
      flex: 1;
    }
  }
</style>
