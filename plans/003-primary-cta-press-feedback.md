# 003 — Add press feedback to primary CTA buttons in the mobile flow

- **Status**: DONE
- **Commit**: f6c1bb8
- **Severity**: MEDIUM
- **Category**: Physicality & origin
- **Estimated scope**: 12 files, one class-string edit each

## Problem

A repo-wide search for `:active` found zero press-feedback rules anywhere in the codebase. Every primary call-to-action button — the ones that trigger a real state change (login, register, confirm transfer, mine a block, reserve credits) — only has a `hover:` color change and no `:active` press feedback, so the button gives no physical acknowledgment at the exact moment it's pressed.

All 12 primary CTAs in the mobile flow (`src/routes/(mobile)/**`) already share one of two near-identical class strings — a brass variant and a purple-accent variant — both `rounded-full`, `px-6 py-3` or `py-3.5`, with a bare `transition` class and a `hover:bg-[...]` swap:

```svelte
<!-- src/routes/(mobile)/transfer/[slug]/+page.svelte:179 — current -->
class="mt-5 w-full rounded-full bg-[var(--color-brass)] px-6 py-3.5 text-sm font-semibold text-[var(--color-cover-deep)]
transition hover:bg-[var(--color-brass-bright)] disabled:opacity-60"

<!-- src/routes/(mobile)/profile-mobile/+page.svelte:142 — current -->
class="mt-4 w-full rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-semibold text-[var(--color-cover-deep)]
transition hover:bg-[var(--color-brass-bright)]"

<!-- src/routes/(mobile)/transaction-success/+page.svelte:43 — current -->
class="w-full rounded-full bg-[var(--color-brass)] px-6 py-3.5 text-sm font-semibold text-[var(--color-cover-deep)]
transition hover:bg-[var(--color-brass-bright)]"

<!-- src/routes/(mobile)/transaction-success/+page.svelte:60 — current -->
class="mt-5 rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-semibold text-[var(--color-cover-deep)]
transition hover:bg-[var(--color-brass-bright)]"

<!-- src/routes/(mobile)/ledger-mobile/+page.svelte:88 — current -->
class="mt-4 w-full rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-semibold text-[var(--color-cover-deep)]
transition hover:bg-[var(--color-brass-bright)]"

<!-- src/routes/(mobile)/+page.svelte:19 — current -->
class="mt-16 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white
transition hover:bg-[var(--color-purple-accent-light)]"

<!-- src/routes/(mobile)/ai-matching/+page.svelte:133 — current -->
class="mt-5 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white
transition hover:bg-[var(--color-purple-accent-light)] disabled:opacity-50"

<!-- src/routes/(mobile)/onboarding/+page.svelte:112 — current -->
class="mt-8 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white
transition hover:bg-[var(--color-purple-accent-light)]"

<!-- src/routes/(mobile)/login/+page.svelte:110 — current -->
class="w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white
transition hover:bg-[var(--color-purple-accent-light)]"

<!-- src/routes/(mobile)/generate/+page.svelte:101 — current -->
class="mt-5 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white
transition hover:bg-[var(--color-purple-accent-light)]"

<!-- src/routes/(mobile)/register/+page.svelte:152 — current -->
class="w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white
transition hover:bg-[var(--color-purple-accent-light)]"

<!-- src/routes/(mobile)/forecast-mobile/+page.svelte:185 — current -->
class="mt-3 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3 text-sm font-semibold text-white
transition hover:bg-[var(--color-purple-accent-light)]"
```

## Target

Append `active:scale-[0.98]` to each of the 12 class strings above. No other change is needed: Tailwind's bare `transition` utility (already present on every one of these buttons) has `transform` in its default `transition-property` list, so it already animates the scale change at Tailwind's default 150ms/`ease` — which sits inside this repo's own audit target of 100-160ms for button press feedback, and the AUDIT's recommended scale range (0.95-0.98). No new class, no new duration, no new easing needed.

```svelte
<!-- target — src/routes/(mobile)/transfer/[slug]/+page.svelte:179 -->
class="mt-5 w-full rounded-full bg-[var(--color-brass)] px-6 py-3.5 text-sm font-semibold text-[var(--color-cover-deep)]
transition hover:bg-[var(--color-brass-bright)] active:scale-[0.98] disabled:opacity-60"
```

(Note the ordering above: `active:scale-[0.98]` placed before `disabled:opacity-60` purely for readability — Tailwind class order doesn't affect output. Every other file has no `disabled:` variant, so just append `active:scale-[0.98]` at the end of the string.)

## Repo conventions to follow

- These 12 buttons are already visually identical in shape/weight (`rounded-full`, `px-6 py-3` or `py-3.5`, `text-sm font-semibold`) across the whole mobile flow — this plan preserves that consistency by applying the exact same one-utility addition to all of them, rather than introducing per-button variation.
- Tailwind's default `transition` utility already includes `transform` (confirmed: no site in this repo overrides `transition-property`), so no `transition-transform` or `duration-*` addition is needed alongside `active:scale-[0.98]` — adding one would be redundant with what `transition` already does.

## Steps

1. `src/routes/(mobile)/transfer/[slug]/+page.svelte:179` — append `active:scale-[0.98]` before `disabled:opacity-60`.
2. `src/routes/(mobile)/profile-mobile/+page.svelte:142` — append `active:scale-[0.98]` at the end.
3. `src/routes/(mobile)/transaction-success/+page.svelte:43` — append `active:scale-[0.98]` at the end.
4. `src/routes/(mobile)/transaction-success/+page.svelte:60` — append `active:scale-[0.98]` at the end.
5. `src/routes/(mobile)/ledger-mobile/+page.svelte:88` — append `active:scale-[0.98]` at the end.
6. `src/routes/(mobile)/+page.svelte:19` — append `active:scale-[0.98]` at the end.
7. `src/routes/(mobile)/ai-matching/+page.svelte:133` — append `active:scale-[0.98]` before `disabled:opacity-50`.
8. `src/routes/(mobile)/onboarding/+page.svelte:112` — append `active:scale-[0.98]` at the end.
9. `src/routes/(mobile)/login/+page.svelte:110` — append `active:scale-[0.98]` at the end.
10. `src/routes/(mobile)/generate/+page.svelte:101` — append `active:scale-[0.98]` at the end.
11. `src/routes/(mobile)/register/+page.svelte:152` — append `active:scale-[0.98]` at the end.
12. `src/routes/(mobile)/forecast-mobile/+page.svelte:185` — append `active:scale-[0.98]` at the end.

## Boundaries

- Do NOT touch secondary/ghost/outline buttons (e.g. "Return Home" on `transaction-success/+page.svelte:60` is IN scope since it's brass-filled — but bordered/outline buttons like `profile-mobile`'s "Log In" fallback or filter-chip pills are NOT — only edit the 12 exact locations listed).
- Do NOT touch desktop routes (`src/routes/contracts`, `src/routes/simulation`, `src/routes/profile`, etc.) — this plan is scoped to the mobile flow only. A follow-up plan can extend the same one-utility pattern to desktop CTAs if desired.
- Do NOT touch nav links/tabs, icon-only buttons, or filter/segment pills.
- Do NOT add `transition-transform` or any `duration-*`/`ease-*` utility — the existing bare `transition` class already covers it (see Target section).
- If a step doesn't match the code you find (drift since commit `f6c1bb8`), STOP and report instead of improvising.

## Verification

- **Mechanical**: `bun run check` (expect `0 ERRORS 0 WARNINGS`), `bun run format`.
- **Feel check**:
  - On each of the 12 screens, press-and-hold each listed button with a mouse (or long-press on a touch emulator) — the button should visibly shrink to 98% scale while held and spring back to 100% on release, with no layout shift of surrounding content (this is a `transform`, not a `width`/`padding` change, so nothing else should move).
  - In DevTools → Elements, select one button, toggle `:active` state in the "Force element state" panel, and confirm `transform: scale(0.98)` applies via the Computed panel.
  - Confirm `disabled` buttons (`transfer/[slug]` while `status === 'executing'`, `ai-matching`'s Approve button while its own disabled condition is true) do NOT show the press-scale when clicked — Tailwind's `active:` variant still fires on a disabled `<button>` in some browsers, so specifically click-and-hold a disabled instance of each and confirm either no visible scale change or that it's imperceptible (this is expected browser behavior, not a regression — just confirm it doesn't look broken).
  - **Done when**: all 12 listed class strings contain `active:scale-[0.98]`, `bun run check` is clean, and the press/release feel-check above holds on all 12 screens.
