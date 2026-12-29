<script lang="ts">
  import GradientPage from '../lib/components/GradientPage.svelte'
  import { loadJson, saveJson } from '../lib/storage'

  interface ClockSettings {
    hour12: boolean
    showSeconds: boolean
    showDate: boolean
  }

  const STORAGE_KEY = 'axer:clock'

  const options = $state<ClockSettings>(
    { hour12: false, showSeconds: true, showDate: true, ...loadJson<Partial<ClockSettings>>(localStorage, STORAGE_KEY, {}) },
  )

  $effect(() => saveJson(localStorage, STORAGE_KEY, options))

  let now = $state(new Date())

  $effect(() => {
    const timer = setInterval(() => (now = new Date()), 250)
    return () => clearInterval(timer)
  })

  const timeParts = $derived.by(() => {
    const parts = new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: options.showSeconds ? '2-digit' : undefined,
      hour12: options.hour12,
    }).formatToParts(now)

    let time = ''
    let dayPeriod = ''
    for (const part of parts) {
      if (part.type === 'dayPeriod') dayPeriod = part.value.trim()
      else time += part.value
    }
    return { time: time.trim(), dayPeriod }
  })

  const dateText = $derived(
    now.toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  )
</script>

<GradientPage>
  {#snippet settings()}
    <section class="settings-group">
      <h3>Clock</h3>
      <label class="option">
        <span>12-hour format</span>
        <input class="switch" type="checkbox" bind:checked={options.hour12} />
      </label>
      <label class="option">
        <span>Show seconds</span>
        <input class="switch" type="checkbox" bind:checked={options.showSeconds} />
      </label>
      <label class="option">
        <span>Show date</span>
        <input class="switch" type="checkbox" bind:checked={options.showDate} />
      </label>
    </section>
  {/snippet}

  <div class="clock" class:with-seconds={options.showSeconds}>
    <h1 class="time">
      {timeParts.time}{#if timeParts.dayPeriod}<span class="period">{timeParts.dayPeriod}</span>{/if}
    </h1>
    {#if options.showDate}
      <p class="date">{dateText}</p>
    {/if}
  </div>
</GradientPage>

<style>
  .clock {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: clamp(4px, 1.5vh, 16px);
    user-select: none;
  }

  .time {
    margin: 0;
    font-size: clamp(2.6rem, min(15vw, 38vh), 13rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    text-shadow: var(--hero-shadow);
  }

  .clock.with-seconds .time {
    font-size: clamp(2.2rem, min(12.5vw, 34vh), 11rem);
  }

  .period {
    margin-left: 0.18em;
    font-size: 0.32em;
    font-weight: 600;
    color: var(--text-2);
  }

  .date {
    margin: 0;
    font-size: clamp(1.17rem, min(2.6vw, 7vh), 1.8rem);
    text-align: center;
    font-weight: 700;
    color: var(--text-1);
  }

  .date::first-letter {
    text-transform: uppercase;
  }
</style>
