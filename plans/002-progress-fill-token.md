# 002 — Consolidate progress/bar-fill animations onto shared tokens

- **Status**: DONE
- **Commit**: f6c1bb8
- **Severity**: MEDIUM
- **Category**: Performance / Cohesion & tokens
- **Estimated scope**: 2 files edited for tokens (`app.css` + none, tokens only added), 9 call sites edited across 8 files

## Problem

Nine near-identical "fill" elements (progress bars and bar-chart columns) animate `width` or `height` — layout-triggering properties — via a bare `transition-all` with four different hand-typed durations (700ms, 500ms, 300ms, and one with no duration at all, silently defaulting to Tailwind's 150ms). `transition-all` also transitions any other property that happens to change alongside the width (e.g. a `background` class swap on contract status), which is broader than intended.

```svelte
<!-- src/lib/components/EnergyCard.svelte:39-42 — current -->
<div
	class="h-full rounded-full transition-all duration-700"
	style={`width: ${Math.min(progress, 100)}%; background: ${accent};`}
></div>

<!-- src/lib/components/MiniBarChart.svelte:11-15 — current -->
<div
	class={`flex-1 rounded-t transition-all duration-500 ${peakSet.has(index) ? 'bg-[var(--color-brass)]' : 'bg-[var(--color-purple-accent)]/35'}`}
	style={`height: ${Math.max(4, (entry.value / maxValue) * 100)}%`}
	title={`${entry.label}: ${entry.value}`}
></div>

<!-- src/routes/contracts/+page.svelte:96-99 — current -->
<div
	class={`h-full rounded-full transition-all duration-500 ${progressBarClasses(contract.status)}`}
	style={`width: ${contract.progress}%`}
></div>

<!-- src/routes/contracts/+page.svelte:150-153 — current -->
<div
	class="h-full rounded-full bg-[var(--color-brass)] transition-all duration-500"
	style={`width: ${activeContract.progress}%`}
></div>

<!-- src/routes/(mobile)/contracts-mobile/+page.svelte:122-125 — current -->
<div
	class="h-full rounded-full bg-[var(--color-brass)] transition-all duration-500"
	style={`width: ${activeContract.progress}%`}
></div>

<!-- src/routes/(mobile)/contracts-mobile/+page.svelte:151-154 — current -->
<div
	class={`h-full rounded-full transition-all duration-500 ${isSealed(contract.status) ? 'bg-[var(--color-brass)]' : 'bg-[var(--color-purple-accent)]'}`}
	style={`width: ${contract.progress}%`}
></div>

<!-- src/routes/(mobile)/ai-matching/+page.svelte:112-116 — current -->
<div
	class="h-full rounded-full transition-all duration-500"
	style={`width:${Math.round(demand.ratio * 100)}%; background:${demandTone}`}
></div>

<!-- src/routes/simulation/+page.svelte:517-520 — current -->
<div
	class="h-full rounded-full bg-[var(--color-purple-accent)] transition-all duration-500"
	style={`width:${walletCoverage.toFixed(1)}%`}
></div>

<!-- src/routes/forecast/+page.svelte:99-103 — current -->
<div
	class={`flex-1 rounded-t transition-all duration-300 ${peakHours.has(entry.hour) ? 'bg-[var(--color-brass)]' : 'bg-[var(--color-purple-accent)]/35'}`}
	style={`height: ${Math.max(4, (entry.projectedKwh / maxHourlyKwh) * 100)}%`}
	title={`${entry.label}: ${entry.projectedKwh} kWh projected`}
></div>

<!-- src/routes/(mobile)/forecast-mobile/+page.svelte:98-103 — current (no duration set at all) -->
<div
	class={`flex-1 rounded-t transition-all ${
		weeklyOutlook.peakDay?.day === day.day
			? 'bg-[var(--color-brass)]'
			: 'bg-[var(--color-purple-accent)]/35'
	}`}
	style={`height:${Math.max(6, (day.projectedKwh / maxWeeklyKwh) * 100)}%`}
	title={`${day.day}: ${day.projectedKwh} kWh`}
></div>
```

## Target

Two new tokens in `src/app.css`, and every occurrence above narrowed from `transition-all` to an explicit `transition-[width]` or `transition-[height]` (whichever dimension that element actually animates) using the shared duration:

```css
/* target — src/app.css, inside :root (near the existing --paper-shadow/--hero-shadow tokens) */
--duration-fill: 400ms;
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
```

```svelte
<!-- target — src/lib/components/EnergyCard.svelte:39-42 -->
<div
	class="h-full rounded-full"
	style={`width: ${Math.min(progress, 100)}%; background: ${accent}; transition: width var(--duration-fill) var(--ease-in-out);`}
></div>
```

Apply the same pattern (drop `transition-all duration-{N}` from the Tailwind `class`, add `transition: {width|height} var(--duration-fill) var(--ease-in-out);` to the inline `style` string since these elements already build `style` dynamically) to all 9 call sites listed in Problem. Use `width` for the 7 progress-bar elements (EnergyCard, both contracts pages ×2 each, ai-matching, simulation) and `height` for the 2 bar-chart elements (MiniBarChart, forecast, forecast-mobile — 3 files, all animate `height`).

## Repo conventions to follow

- Tokens live at the top of `src/app.css` inside `:root { ... }`, grouped with a one-line comment like the existing ones (see `--paper-shadow`/`--hero-shadow` at `src/app.css:61-63`) — add the two new tokens in that same block, not a new `:root` section.
- This repo already builds `style` attributes as template strings for dynamic inline values (every one of the 9 call sites already does this for `width`/`height`) — appending `; transition: ...` to that same template string is the least invasive change; do not switch these to CSS custom properties or a `<style>` block.
- Do not add per-element `duration-*`/`transition-*` Tailwind utility classes back in — the whole point is one shared token instead of four hand-typed durations.

## Steps

1. In `src/app.css`, inside the `:root { ... }` block near `--paper-shadow`/`--hero-shadow` (around line 61-63), add:
   ```css
   /* Shared timing for progress/bar-fill elements (progress bars, bar-chart columns) */
   --duration-fill: 400ms;
   --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
   ```
2. `src/lib/components/EnergyCard.svelte:39-42` — remove `transition-all duration-700` from `class`, append `transition: width var(--duration-fill) var(--ease-in-out);` to the `style` template string.
3. `src/lib/components/MiniBarChart.svelte:11-15` — remove `transition-all duration-500` from `class`, append `transition: height var(--duration-fill) var(--ease-in-out);` to the `style` template string.
4. `src/routes/contracts/+page.svelte:96-99` — remove `transition-all duration-500` from `class`, append `; transition: width var(--duration-fill) var(--ease-in-out);` to the `style` string.
5. `src/routes/contracts/+page.svelte:150-153` — remove `transition-all duration-500` from `class`, append `; transition: width var(--duration-fill) var(--ease-in-out);` to the `style` string.
6. `src/routes/(mobile)/contracts-mobile/+page.svelte:122-125` — same edit as step 5 (identical current code).
7. `src/routes/(mobile)/contracts-mobile/+page.svelte:151-154` — same edit as step 4 (identical current code).
8. `src/routes/(mobile)/ai-matching/+page.svelte:112-116` — remove `transition-all duration-500` from `class`, append `; transition: width var(--duration-fill) var(--ease-in-out);` to the `style` string.
9. `src/routes/simulation/+page.svelte:517-520` — remove `transition-all duration-500` from `class`, append `; transition: width var(--duration-fill) var(--ease-in-out);` to the `style` string.
10. `src/routes/forecast/+page.svelte:99-103` — remove `transition-all duration-300` from `class`, append `; transition: height var(--duration-fill) var(--ease-in-out);` to the `style` string.
11. `src/routes/(mobile)/forecast-mobile/+page.svelte:98-103` — remove bare `transition-all` (no duration) from `class`, append `; transition: height var(--duration-fill) var(--ease-in-out);` to the `style` string.

## Boundaries

- Do NOT change any of the `width`/`height` _value_ calculations (the `Math.min`/`Math.max`/`Math.round` percentage math) — only the transition mechanism.
- Do NOT touch the `role="progressbar"`/`aria-valuenow` attributes on any of these elements.
- Do NOT touch `src/routes/(mobile)/onboarding/+page.svelte:100`'s progress-dot bar (bare `transition-all` with no duration on an onboarding step indicator) — it's a different, much simpler indicator (dots, not a data-driven fill) and out of scope for this plan.
- Do NOT introduce a `transform: scaleX()` rewrite — that would require restructuring these elements (fixed transform-origin, absolute positioning) which is a larger change than this plan's scope; narrowing `transition-all` to the specific property is the intended fix here.
- If a step doesn't match the code you find (drift since commit `f6c1bb8`), STOP and report instead of improvising.

## Verification

- **Mechanical**: `bun run check` (expect `0 ERRORS 0 WARNINGS`), `bun run format`.
- **Feel check**:
  - Visit `/contracts` and `/contracts-mobile` and watch the "Executing Smart Contract" panel's progress bar over one 5-second `setInterval` tick (see `onMount` in that file) — the bar should still visibly animate to its new width, now over 400ms with a smooth ease-in-out (no longer instant or linear-feeling).
  - Visit `/forecast` and `/forecast-mobile`, confirm the hourly/weekly bar columns still animate in on load and the peak-day/peak-hour highlight color swap still reads correctly (verifying the narrowed `transition: height` didn't accidentally also need to cover `background-color` — if the color swap now looks like it "pops" instead of blending, that's expected and correct per this plan, since only the layout-affecting property should transition).
  - In DevTools Performance panel, record while triggering a contract progress update — confirm no `background-color`/`border` recalculation is listed as part of the same transition (i.e. `transition-all` is truly gone).
  - **Done when**: all 9 call sites use the explicit `width`/`height` transition with `var(--duration-fill)`/`var(--ease-in-out)`, no `transition-all` remains on any of them, and `bun run check` is clean.
