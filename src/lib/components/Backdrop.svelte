<script lang="ts">
  import { adaptTo, background, gradientImage } from '../background.svelte'

  let { dense = false, clear = false }: { dense?: boolean; clear?: boolean } = $props()

  const image = $derived(gradientImage(background.gradient))
  const adaptation = $derived(adaptTo(background.gradient, dense))

  $effect(() => {
    const root = document.documentElement
    root.dataset.tone = adaptation.tone
    root.style.setProperty('--tint', String(adaptation.tint))
    root.style.setProperty('--page-color', adaptation.color)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', adaptation.color)
  })
</script>

<div class="backdrop" class:still={!background.motion} aria-hidden="true">
  <div class="gradient" style:background-image={image}></div>
  <div class="dim" style:opacity={adaptation.dim}></div>
  {#if adaptation.tone === 'dark'}
    <div class="vignette" class:clear></div>
  {/if}
</div>

<style>
  .backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 100lvh;
    z-index: -1;
    overflow: hidden;
    pointer-events: none;
  }

  .backdrop > * {
    position: absolute;
    inset: 0;
  }

  .gradient {
    right: auto;
    width: 200%;
    /* Stepped, because redrawing the glass blur on every frame is heavy on the GPU */
    animation: drift 30s steps(300) infinite alternate;
    will-change: transform;
  }

  .still .gradient {
    width: 100%;
    animation: none;
    will-change: auto;
  }

  /* Without the drift, the off-screen half would never be seen */
  @media (prefers-reduced-motion: reduce) {
    .gradient {
      width: 100%;
      animation: none;
      will-change: auto;
    }
  }

  .dim {
    background: #080b10;
    transition: opacity 0.4s var(--ease-out);
  }

  .vignette {
    background: radial-gradient(120% 100% at 50% 50%, transparent 45%, rgba(8, 11, 16, 0.3) 100%);
    transition: opacity 0.45s var(--ease-out);
  }

  .vignette.clear {
    opacity: 0;
  }

  @keyframes drift {
    to {
      transform: translateX(-50%);
    }
  }
</style>
