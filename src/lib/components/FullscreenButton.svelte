<script lang="ts">
  import { fullscreen } from '../fullscreen.svelte'
  import Modal from './Modal.svelte'

  let guideOpen = $state(false)

  const label = $derived(fullscreen.active ? 'Exit fullscreen' : 'Fullscreen')

  const onclick = () => {
    if (fullscreen.supported) void fullscreen.toggle()
    else guideOpen = true
  }
</script>

<button class="icon-btn" title="{label} (F)" aria-label={label} {onclick}>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {#if fullscreen.active}
      <path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>
    {:else}
      <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>
    {/if}
  </svg>
</button>

<Modal open={guideOpen} onclose={() => (guideOpen = false)} label="Fullscreen on iPhone">
  <p>iPhone browsers cannot go fullscreen, but a page opened from the Home Screen has no browser bars.</p>
  <ol>
    <li>
      <span class="icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.5 12 2.5l4 4"/><path d="M8 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/></svg>
      </span>
      <div>
        <strong>Tap Share</strong>
        <span>If you do not see it, open the ••• menu first.</span>
      </div>
    </li>
    <li>
      <span class="icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>
      </span>
      <div>
        <strong>Choose Add to Home Screen</strong>
        <span>You may need to scroll the list down.</span>
      </div>
    </li>
    <li>
      <span class="icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
      </span>
      <div>
        <strong>Open it from the new icon</strong>
        <span>The page now fills the whole screen.</span>
      </div>
    </li>
  </ol>
</Modal>

<style>
  p {
    margin: 0 0 14px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--text-2);
  }

  ol {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 14px;
    border-radius: var(--radius-md);
    background: var(--fill-1);
  }

  .icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--fill-2);
  }

  li div {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 13px;
    line-height: 1.4;
    color: var(--text-2);
  }

  strong {
    font-size: 14.5px;
    font-weight: 650;
    color: var(--text-1);
  }
</style>
