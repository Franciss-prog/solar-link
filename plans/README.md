# Animation improvement plans

Produced by `/improve-animations` at commit `f6c1bb8`. All three executed and approved against the review-animations bar.

| #                                        | Title                                                        | Severity | Status |
| ---------------------------------------- | ------------------------------------------------------------ | -------- | ------ |
| [001](001-reduced-motion-transitions.md) | Make Svelte transitions respect prefers-reduced-motion       | HIGH     | DONE   |
| [002](002-progress-fill-token.md)        | Consolidate progress/bar-fill animations onto shared tokens  | MEDIUM   | DONE   |
| [003](003-primary-cta-press-feedback.md) | Add press feedback to primary CTA buttons in the mobile flow | MEDIUM   | DONE   |

## Recommended execution order

1. **001 first** — highest severity, and it's the only plan that touches `svelte/transition` imports; doing it first avoids any (unlikely) merge friction with 002/003, which only touch Tailwind `class` strings and inline `style` templates.
2. **002 and 003 are independent of each other and of 001** — different files, different property types (`002` edits `class`/`style` on data-driven fills, `003` edits `class` on static buttons). Safe to run in either order or in parallel.

## Not planned (LOW severity, deferred)

Two LOW findings from the audit were not turned into plans, per the "short list of high-leverage plans" bar — request a plan for either if you want them:

- Hand-typed `cubic-bezier(0.22, 1, 0.36, 1)` repeated 4× (`theme.js:118`, `+layout.svelte:107`, `Sidebar.svelte:186,484`) with no shared `--ease-out` token.
- `+layout.svelte:72`'s page-transition `fade` has no explicit `easing`, defaulting to Svelte's `linear` instead of matching the `cubicOut`-default `fly` used elsewhere.

## Missed opportunities (additive, not corrective — no plans written)

- Feedback toast banners (`marketplace`, `generate`, `ai-matching`, `forecast-mobile`) appear/disappear with zero transition.
- Wallet/credit numbers (Home, Profile, Transfer Confirmation) teleport to their new value with no highlight or count-up.
- `DonutChart.svelte`'s arcs render fully-drawn on mount with no stroke-dasharray reveal.
