<script lang="ts">
  import { tick } from 'svelte'
  import { background, CUSTOM_ID, gradientImage, GRADIENTS, MAX_COLORS } from '../background.svelte'
  import { isHex } from '../color'

  let tab = $derived<'presets' | 'custom'>(background.id === CUSTOM_ID ? 'custom' : 'presets')

  const colors = $derived(background.custom?.colors ?? background.gradient.stops.map(([color]) => color))
  const angle = $derived(background.custom?.angle ?? background.gradient.angle)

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
    input.value = colors[index] ?? ''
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

<div class="picker">
  <div class="segmented" role="group" aria-label="Background type">
    <button class:active={tab === 'presets'} aria-pressed={tab === 'presets'} onclick={() => (tab = 'presets')}>Presets</button>
    <button class:active={tab === 'custom'} aria-pressed={tab === 'custom'} onclick={openCustom}>Custom</button>
  </div>

  <!-- Both views stay rendered in one grid cell, so switching never resizes the window -->
  <div class="views">
    <div class="swatches" class:hidden={tab !== 'presets'} role="group" aria-label="Background presets">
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

    <div class="custom" class:hidden={tab !== 'custom'}>
      <div class="colors">
        {#each { length: MAX_COLORS } as _, index (index)}
          {@const color = colors[index]}
          {#if color}
            <div class="color">
              <label class="well" style:background={color}>
                <span class="visually-hidden">Color {index + 1}</span>
                <input type="color" value={color} oninput={(e) => setColor(index, e.currentTarget.value)} />
              </label>
              <input
                class="hex"
                value={color}
                maxlength="7"
                spellcheck="false"
                autocomplete="off"
                autocapitalize="off"
                aria-label="Color {index + 1} hex value"
                onchange={(e) => onHexChange(index, e.currentTarget)}
              />
              <button
                class="icon-btn"
                aria-label="Remove color {index + 1}"
                title="Remove color"
                disabled={colors.length === 1}
                onclick={() => removeColor(index)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
          {:else}
            <button class="add" onclick={addColor}>Add color</button>
          {/if}
        {/each}
      </div>

      <div class="controls">
        <label class="angle">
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
        <button class="btn" bind:this={shuffleButton} onclick={() => background.shuffle()}>Shuffle</button>
      </div>
    </div>
  </div>

  <label class="option">
    <span>Animate background</span>
    <input class="switch" type="checkbox" bind:checked={background.motion} />
  </label>
</div>

<style>
  .picker {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 8px;
    container-type: inline-size;
  }

  .views {
    display: grid;
  }

  .views > * {
    grid-area: 1 / 1;
  }

  .hidden {
    visibility: hidden;
  }

  .swatches,
  .colors {
    display: grid;
    gap: 8px;
  }

  .swatches {
    grid-template-columns: repeat(2, 1fr);
    grid-auto-rows: minmax(48px, 1fr);
  }

  .swatch {
    border: none;
    border-radius: 14px;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
    color: #fff;
    font-size: 12.5px;
    font-weight: 650;
    text-shadow: 0 0 4px rgba(0, 0, 0, 0.6), 0 1px 2px rgba(0, 0, 0, 0.6);
    transition: transform 0.35s var(--ease-spring);
  }

  .swatch:active {
    transform: scale(0.95);
  }

  .swatch.active {
    box-shadow: inset 0 0 0 2px #fff, 0 0 0 1px rgba(0, 0, 0, 0.35);
  }

  .custom {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
  }

  .color,
  .add {
    height: calc(var(--control) + 4px);
    border-radius: var(--radius-full);
  }

  .color {
    display: flex;
    align-items: center;
    min-width: 0;
    padding: 2px;
    background: var(--fill-1);
  }

  .add {
    border: 1px dashed var(--line-strong);
    background: transparent;
    color: var(--text-2);
    font-size: 13px;
    font-weight: 550;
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

  .hex {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0 4px 0 10px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--text-1);
    font-family: var(--mono);
    font-size: 14px;
  }

  .controls {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .angle {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 14px;
    min-width: 0;
    font-size: 14px;
    white-space: nowrap;
  }

  .angle strong {
    display: inline-block;
    min-width: 2.6em;
    font-variant-numeric: tabular-nums;
  }

  .angle .range {
    flex: 1;
    min-width: 0;
  }

  @container (min-width: 380px) {
    .swatches {
      grid-template-columns: repeat(4, 1fr);
    }

    .colors {
      grid-template-columns: repeat(2, 1fr);
    }

    .controls {
      flex-direction: row;
      align-items: center;
      gap: 14px;
    }
  }

  @media (hover: hover) {
    .add:hover {
      background: var(--fill-1);
      color: var(--text-1);
    }
  }

  @media (pointer: coarse) {
    .hex {
      font-size: 16px;
    }
  }

  @media (forced-colors: active) {
    .well,
    .swatch {
      forced-color-adjust: none;
    }
  }
</style>
