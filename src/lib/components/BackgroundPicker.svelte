<script lang="ts">
  import { tick } from 'svelte'
  import { background, CUSTOM_ID, gradientImage, GRADIENTS, MAX_COLORS } from '../background.svelte'
  import { isHex } from '../color'
  import Popover from './Popover.svelte'

  const isCustom = $derived(background.id === CUSTOM_ID)
  let tab = $state<'presets' | 'custom'>(background.id === CUSTOM_ID ? 'custom' : 'presets')

  const colors = $derived(background.custom?.colors ?? [])
  const angle = $derived(background.custom?.angle ?? 90)

  const openCustom = () => {
    tab = 'custom'
    background.useCustom()
  }

  const setColor = (index: number, color: string) => {
    background.setCustom({ colors: colors.map((old, i) => (i === index ? color : old)), angle })
  }

  const onHexChange = (index: number, input: HTMLInputElement) => {
    let value = input.value.trim().replace(/^#?/, '#')
    if (/^#[0-9a-f]{3}$/i.test(value)) value = `#${[...value.slice(1)].map((char) => char + char).join('')}`
    if (isHex(value)) setColor(index, value.toLowerCase())
    input.value = background.custom?.colors[index] ?? ''
  }

  let shuffleButton: HTMLButtonElement | undefined = $state()

  // The pressed button may be gone or disabled afterwards; keep keyboard focus in the panel
  const setColors = async (next: string[]) => {
    background.setCustom({ colors: next, angle })
    await tick()
    const active = document.activeElement
    if (!active || active === document.body || active.matches(':disabled')) shuffleButton?.focus()
  }

  const addColor = () => setColors([...colors, colors[colors.length - 1] ?? '#ffffff'])
  const removeColor = (index: number) => setColors(colors.filter((_, i) => i !== index))
</script>

<Popover label="Change background" width={300}>
  {#snippet icon()}
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/>
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/>
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/>
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
    </svg>
  {/snippet}

  <div class="picker">
    <div class="segmented" role="group" aria-label="Background type">
      <button class:active={tab === 'presets'} aria-pressed={tab === 'presets'} onclick={() => (tab = 'presets')}>Presets</button>
      <button class:active={tab === 'custom'} aria-pressed={tab === 'custom'} onclick={openCustom}>Custom</button>
    </div>

    {#if tab === 'presets'}
      <div class="swatches" role="group" aria-label="Background presets">
        {#each GRADIENTS as gradient (gradient.id)}
          <button
            class="swatch"
            class:active={gradient.id === background.id}
            aria-pressed={gradient.id === background.id}
            style:background-image={gradientImage(gradient)}
            onclick={() => background.set(gradient.id)}
          >
            {gradient.name}
          </button>
        {/each}
      </div>
    {:else if isCustom}
      <div class="colors">
        {#each colors as color, index (index)}
          <div class="color">
            <label class="well" style:background={color}>
              <span class="visually-hidden">Color {index + 1}</span>
              <input type="color" value={color} oninput={(e) => setColor(index, e.currentTarget.value)} />
            </label>
            <input
              class="field hex"
              value={color}
              maxlength="7"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
              aria-label="Color {index + 1} hex value"
              onchange={(e) => onHexChange(index, e.currentTarget)}
            />
            <button
              class="icon-btn sm"
              aria-label="Remove color {index + 1}"
              title="Remove color"
              disabled={colors.length === 1}
              onclick={() => removeColor(index)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>
            </button>
          </div>
        {/each}
      </div>

      <div class="row">
        <button class="btn" disabled={colors.length >= MAX_COLORS} onclick={addColor}>Add color</button>
        <button class="btn" bind:this={shuffleButton} onclick={() => background.shuffle()}>Shuffle</button>
      </div>

      <label class="angle" class:disabled={colors.length === 1}>
        <span>Angle <strong>{angle}°</strong></span>
        <input
          class="range"
          type="range"
          min="0"
          max="360"
          step="5"
          value={angle}
          disabled={colors.length === 1}
          oninput={(e) => background.setCustom({ colors: [...colors], angle: Number(e.currentTarget.value) })}
        />
      </label>
    {/if}

    <label class="option">
      <span>Animate background</span>
      <input class="switch" type="checkbox" bind:checked={background.motion} />
    </label>
  </div>
</Popover>

<style>
  .picker {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .swatches {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .swatch {
    height: 48px;
    border: none;
    border-radius: 14px;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
    color: #fff;
    font-size: 12.5px;
    font-weight: 650;
    text-shadow: 0 0 4px rgba(0, 0, 0, 0.6), 0 1px 2px rgba(0, 0, 0, 0.6);
    transition: transform 0.35s var(--ease-spring), box-shadow 0.2s;
  }

  .swatch:active {
    transform: scale(0.95);
  }

  .swatch.active {
    box-shadow: inset 0 0 0 2px #fff, 0 0 0 1px rgba(0, 0, 0, 0.35);
  }

  .colors {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .color {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .well {
    position: relative;
    flex-shrink: 0;
    width: var(--control);
    height: var(--control);
    border-radius: 50%;
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.75), 0 0 0 1px rgba(0, 0, 0, 0.25);
    cursor: pointer;
  }

  .well:focus-within {
    outline: 2px solid var(--text-1);
    outline-offset: 2px;
  }

  .well input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    padding: 0;
    border: none;
    opacity: 0;
    cursor: pointer;
  }

  @media (forced-colors: active) {
    .well,
    .swatch {
      forced-color-adjust: none;
    }
  }

  .hex {
    flex: 1;
    font-family: var(--mono);
  }

  .row {
    display: flex;
    gap: 8px;
  }

  .row .btn {
    flex: 1;
  }

  .angle {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 14px;
  }

  .angle.disabled {
    opacity: 0.5;
  }

  .angle span {
    display: flex;
    justify-content: space-between;
  }

  .angle strong {
    font-variant-numeric: tabular-nums;
  }
</style>
