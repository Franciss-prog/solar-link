# 001 — Make Svelte transitions respect prefers-reduced-motion

- **Status**: DONE
- **Commit**: f6c1bb8
- **Severity**: HIGH
- **Category**: Accessibility
- **Estimated scope**: 1 new file, 9 files edited (import + attribute swap only)

## Problem

Every entrance animation built with Svelte's `fly`/`fade` transition directives ignores `prefers-reduced-motion` entirely — the media query only gates the CSS-keyframe-based `.soft-entrance`/`.seal`/`.live-dot` animations (`src/app.css:335-345`) and the two hand-rolled CSS `transition`s in `src/routes/+layout.svelte:111` and `src/lib/components/Sidebar.svelte:507`. `fly`/`fade` apply inline styles from JS on every mount regardless of that setting, so a user with reduced-motion turned on still gets every list item and page flying/fading in.

Current occurrences (`in:fly` / `in:fade` / `out:fade`, all from `import { fly } from 'svelte/transition'` or `import { fade } from 'svelte/transition'`):

```svelte
<!-- src/routes/+layout.svelte:80 — current -->
<div in:fade={{ duration: 240 }} out:fade={{ duration: 180 }} class="soft-entrance">

<!-- src/routes/ledger/+page.svelte:90 — current -->
<div in:fly={{ y: 12, duration: 320 }}>

<!-- src/routes/(mobile)/ledger-mobile/+page.svelte:104 — current -->
<div in:fly={{ y: 12, duration: 320 }}>

<!-- src/routes/(mobile)/community-mobile/+page.svelte:88,96,105,113 — current -->
<div in:fly={{ y: 10, duration: 260, delay: 0 }}>
<div in:fly={{ y: 10, duration: 260, delay: 40 }}>
<div in:fly={{ y: 10, duration: 260, delay: 80 }}>
<div in:fly={{ y: 10, duration: 260, delay: 120 }}>

<!-- src/routes/(mobile)/insights-mobile/+page.svelte:65,75,84,104 — current -->
<div in:fly={{ y: 10, duration: 260 }}>
<div in:fly={{ y: 10, duration: 260, delay: 40 }}>
<div class="col-span-2" in:fly={{ y: 10, duration: 260, delay: 80 }}>
	in:fly={{ y: 8, duration: 240, delay: i * 60 }}

<!-- src/routes/(mobile)/contracts-mobile/+page.svelte:81,135 — current -->
<div class="card-surface mt-4 p-4" in:fly={{ y: 10, duration: 240 }}>
<article class="card-surface p-4" in:fly={{ y: 10, duration: 240, delay: i * 50 }}>

<!-- src/routes/(mobile)/transactions-mobile/+page.svelte:91 — current -->
<div class="card-surface p-4" in:fly={{ y: 10, duration: 240, delay: i * 40 }}>

<!-- src/routes/(mobile)/transfer/[slug]/+page.svelte:139 — current -->
<div class="card-surface mt-4 p-4" in:fly={{ y: 10, duration: 220 }}>
```

## Target

A new `src/lib/utils/motion.js` exposing drop-in replacements for `fly`/`fade` that check the same reduced-motion signal the repo already uses in `src/lib/stores/theme.js:43-49`, and degrade to a short opacity-only fade instead of removing feedback entirely (per the repo's own accessibility stance: reduced motion means fewer/gentler animations, not zero).

```js
// target — src/lib/utils/motion.js
import { fly as svelteFly, fade as svelteFade } from 'svelte/transition';

/**
 * Mirrors the reduced-motion check already used for the theme-toggle
 * view transition in src/lib/stores/theme.js — kept here too so motion
 * utilities don't need to import from the theme store.
 */
export function prefersReducedMotion() {
	return (
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

/**
 * Drop-in replacement for svelte/transition's fly. Under reduced motion,
 * drops the position change and falls back to a short opacity-only fade
 * (150ms) so the element still announces itself without moving.
 */
export function motionFly(node, params = {}) {
	if (prefersReducedMotion()) {
		return svelteFade(node, { delay: params.delay ?? 0, duration: 150 });
	}
	return svelteFly(node, params);
}

/**
 * Drop-in replacement for svelte/transition's fade. Under reduced motion,
 * caps duration at 150ms instead of removing the fade outright.
 */
export function motionFade(node, params = {}) {
	if (prefersReducedMotion()) {
		return svelteFade(node, { delay: params.delay ?? 0, duration: 150 });
	}
	return svelteFade(node, params);
}
```

Every call site keeps its exact same params object — only the import and the directive name change:

```svelte
<!-- target — src/routes/ledger/+page.svelte:90 -->
<div in:motionFly={{ y: 12, duration: 320 }}>
```

## Repo conventions to follow

- The reduced-motion check itself must match `src/lib/stores/theme.js:43-49`'s `prefersReducedMotion()` exactly (same three-condition guard: `typeof window !== 'undefined'`, `typeof window.matchMedia === 'function'`, `.matches`) — that function is the repo's one existing, correct implementation of this check. Do not invent a different guard.
- Aliases: this project uses `$lib`, `$components`, `$data`, `$stores` (see `svelte.config.js`). `src/lib/utils/` already holds `currency.js`, so `motion.js` belongs there, imported as `$lib/utils/motion` (there is no `$utils` alias — follow how `currency.js` is imported elsewhere, e.g. `import { formatPhp } from '$lib/utils/currency';`).
- Don't touch the CSS-keyframe animations (`.soft-entrance`, `.seal`, `.live-dot`) or their existing `@media (prefers-reduced-motion: reduce)` block in `src/app.css:335-345` — those are already correctly guarded. This plan only covers the JS-driven `fly`/`fade` directives.

## Steps

1. Create `src/lib/utils/motion.js` with the exact contents in the Target section above.
2. In `src/routes/+layout.svelte`: replace `import { fade } from 'svelte/transition';` with `import { motionFade } from '$lib/utils/motion';`, then change line 80 from `in:fade={{ duration: 240 }} out:fade={{ duration: 180 }}` to `in:motionFade={{ duration: 240 }} out:motionFade={{ duration: 180 }}` (keep `class="soft-entrance"` unchanged).
3. In `src/routes/ledger/+page.svelte`: replace `import { fly } from 'svelte/transition';` with `import { motionFly } from '$lib/utils/motion';`, then change line 90's `in:fly={{ y: 12, duration: 320 }}` to `in:motionFly={{ y: 12, duration: 320 }}`.
4. Repeat the same import swap + `fly` → `motionFly` rename (params unchanged) in:
   - `src/routes/(mobile)/ledger-mobile/+page.svelte:104`
   - `src/routes/(mobile)/community-mobile/+page.svelte:88,96,105,113`
   - `src/routes/(mobile)/insights-mobile/+page.svelte:65,75,84,104`
   - `src/routes/(mobile)/contracts-mobile/+page.svelte:81,135`
   - `src/routes/(mobile)/transactions-mobile/+page.svelte:91`
   - `src/routes/(mobile)/transfer/[slug]/+page.svelte:139`
5. In every file touched, if `fly`/`fade` from `svelte/transition` is no longer used for anything else in that file, remove the now-unused `svelte/transition` import entirely; if the file still needs the other one (e.g. a file using both `fly` and `fade` where only one was replaced), keep only the still-used import.

## Boundaries

- Do NOT touch `.soft-entrance`, `.seal`, `.live-dot`, or `src/app.css`'s existing `@media (prefers-reduced-motion: reduce)` block.
- Do NOT touch `src/lib/stores/theme.js` — it already has a correct, separate reduced-motion implementation for the view-transition theme toggle; do not refactor it to import from the new `motion.js` (out of scope, would touch unrelated theme logic).
- Do NOT change any `y`, `duration`, or `delay` param values on the existing `fly`/`fade` calls — only the function/import identity changes.
- Do NOT add a new dependency (this is plain `svelte/transition`, already in the project).
- If a step doesn't match the code you find (drift since commit `f6c1bb8`), STOP and report instead of improvising.

## Verification

- **Mechanical**: `bun run check` (expect `0 ERRORS 0 WARNINGS`), `bun run format` (expect no unexpected diffs beyond the edited lines).
- **Feel check**:
  - With no OS/browser reduced-motion setting active, navigate to `/ledger`, `/ledger-mobile`, `/community-mobile`, `/insights-mobile`, `/contracts-mobile`, `/transactions-mobile`, and `/transfer/<any-slug>` — every list item/card should still fly/fade in exactly as before (same y-offset, duration, stagger delay).
  - In Chrome DevTools → Rendering panel → "Emulate CSS media feature prefers-reduced-motion: reduce", reload each of those pages: cards/list items should now appear via a plain ~150ms opacity fade with no vertical movement, and the root layout's page-transition (`+layout.svelte`) should do the same.
  - Confirm nothing regresses on `/` (the mobile splash) since its page-transition wrapper lives in the untouched root layout markup, only the transition function changed.
  - **Done when**: every `in:fly`/`in:fade`/`out:fade` in the 9 listed files is `in:motionFly`/`in:motionFade`/`out:motionFade`, `bun run check` is clean, and the reduced-motion emulation test above shows movement dropped but opacity feedback retained on all 9 screens.
