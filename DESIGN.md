---
name: SolarLink
description: A cooperative passbook for community solar credits — deep purple cloth-cover chrome, plain ledger pages, gold-foil and stamp-seal accents drawn from the SolarLink logo.
colors:
  cover-deep: '#170A38'
  cover: '#2A0C6D'
  cover-raised: '#4C2A9E'
  page: '#FDFBFF'
  page-muted: '#F1ECFB'
  ink: '#211342'
  ink-soft: '#6B6290'
  rule: '#E2DBF3'
  cream-text: '#F4F0FF'
  cream-muted: '#B7A9DE'
  brass: '#FCA921'
  brass-bright: '#FBC832'
  purple-accent: '#7951D8'
  purple-accent-light: '#916DE1'
  danger: '#B3261E'
typography:
  display:
    fontFamily: 'Space Grotesk, Public Sans, system-ui, sans-serif'
    fontWeight: 700
  ui:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontWeight: 400
  ledger:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontFeature: 'tnum'
    fontWeight: 600
  mono:
    fontFamily: 'Fragment Mono, ui-monospace, monospace'
rounded:
  sm: '6px'
  md: '10px'
  seal: '9999px'
spacing:
  sm: '8px'
  md: '16px'
  lg: '24px'
components:
  button-primary:
    backgroundColor: '{colors.brass}'
    textColor: '{colors.cover-deep}'
    rounded: '{rounded.sm}'
    padding: '10px 18px'
  button-primary-hover:
    backgroundColor: '{colors.brass-bright}'
    textColor: '{colors.cover-deep}'
    rounded: '{rounded.sm}'
    padding: '10px 18px'
---

# Design System: SolarLink

## Overview

**Creative North Star: "The Cooperative Passbook"**

SolarLink is not a trading floor and not a crypto dashboard — it's a physical object every co-op member already trusts: the passbook. A deep, cloth-bound cover holds the chrome (navigation, page headers, the wallet chip); opening it reveals plain ledger pages where every credit earned, sent, and confirmed is entered in ink and closed with a stamp. Every color in the system is sampled directly from the SolarLink logo itself — the sun's gold-to-yellow gradient and the swoosh's deep purple — so the product's own mark is the palette's source of truth, not an invented mood. The system's structural language (cover/page split, ledger typography, the seal motif) is built from three objects a Filipino barangay/cooperative audience reads fluently without translation: the cooperative passbook, the household electric bill, and the engraved security print of the peso banknote. It deliberately refuses the ruts a community-energy dashboard falls into by default — the dark neon "crypto trading floor" (glowing glass cards, saturated fills everywhere), the pastel-green "solar startup" SaaS landing look, and the tiled hairline-grid texture that generated UI reaches for by reflex.

Density is real but calm: this is a ledger, not a feed. Numbers are precise and tabular. Confirmation is dramatized once, with a stamp, not scattered across every hover state.

**Key Characteristics:**

- Cloth-cover chrome (the logo's deep purple) wrapping plain, near-white ledger pages — the cover/page split is structural, not decorative.
- Every accent hue is lifted straight from the SolarLink mark: gold/yellow from the sun, purple from the swoosh. Nothing is invented off-palette.
- Three-family type system, each with a distinct role: Space Grotesk for display headings, Inter for all UI/body and tabular value numbers, Fragment Mono (typewriter-mono) for hashes and IDs.
- One authored motion signature — the ink-stamp impress — used at every real confirmation moment (buy, mine block, contract confirms).
- Surfaces stay flat and textureless by design — no tiled hairline-gradient patterns (grid, ruled-line, or otherwise); depth comes from a soft paper shadow and a real border, not a repeating decorative background.

## Colors

A two-register palette: the logo's deep purple for structural chrome, a near-white ledger surface for anything the visitor must read closely, gold as the one accent that always means "value."

### Primary

- **Brass Foil** (`#FCA921`): the logo sun's gold. Primary CTAs, credit/currency emphasis, active nav state, seal motif. Used deliberately, not as a wash — this is foil-stamping, not a background tint.
- **Brass Bright** (`#FBC832`): the logo sun's yellow — hover/pressed state for brass elements only. Never used at rest.

### Secondary

- **Swoosh Purple** (`#7951D8`, light variant `#916DE1`): the logo's purple, used for secondary/positive data — utilization rates, "growth" indicators, coverage bars, the BUY side of transaction rows. Used sparingly relative to brass; brass is the identity color, purple is its support.

### Neutral

- **Cover Deep** (`#170A38`): page background bleed, outermost frame.
- **Cover** (`#2A0C6D`): the cloth-cover chrome surface — nav bar, page hero bands, footer. Identical to the logo swoosh's darkest purple.
- **Cover Raised** (`#4C2A9E`): raised surfaces on chrome (chips, the wallet balance card, nav hover state).
- **Page** (`#FDFBFF`): the near-white ledger-page surface — every content card, table, and form sits here, matching the logo's clean white ground.
- **Page Muted** (`#F1ECFB`): secondary surface — table row stripes, nested panels, faint lavender tint.
- **Ink** (`#211342`): primary text on page surfaces. Deep indigo-black, not pure black — ties back to the wordmark's "Solar" color.
- **Ink Soft** (`#6B6290`): secondary/muted text on page surfaces.
- **Rule** (`#E2DBF3`): hairline rules on page surfaces — passbook ruling lines, table dividers, card borders.
- **Cream Text** (`#F4F0FF`): primary text on the dark cover surfaces.
- **Cream Muted** (`#B7A9DE`): secondary/muted text on the dark cover surfaces.
- **Danger** (`#B3261E`): errors and alerts only — the one hue not drawn from the logo, reserved purely for real failure states. Never reused for "confirmed" states — confirmation is brass + a seal mark, not red.

### Named Rules

**The Logo-Sourced Rule.** Every non-neutral color in this system traces back to a pixel in the SolarLink logo — gold/yellow from the sun, purple from the swoosh. No accent is invented independently of the mark.

**The Two-Register Rule.** Every surface is either cover (deep purple cloth, chrome only: nav, hero bands, footer, the wallet chip) or page (near-white, all readable content: cards, tables, forms, lists). Nothing renders as a third, in-between tone.

**The Foil Rarity Rule.** Brass appears on primary actions, the active nav item, credit amounts, and seal marks — never as a full-surface wash, never as a glow. If more than roughly 15% of a viewport is brass, pull it back.

**No Red Confirmation Rule.** Danger red is reserved exclusively for real errors (failed purchase, form validation). "Confirmed," "Verified," and "Executed" states always use brass + the seal motif, never red or green traffic-light coding.

## Typography

**Display Font:** Space Grotesk (with Public Sans, system-ui, sans-serif fallback)
**UI / Body Font:** Inter (with system-ui, sans-serif fallback)
**Mono Font:** Fragment Mono (with ui-monospace, monospace fallback)

**Character:** Space Grotesk carries the headings — hero titles, section headings, and card titles — a geometric grotesque with a slightly technical cut that reads modern and precise without tipping into "crypto." Inter carries everything else: every label, nav item, button, paragraph, and — with tabular figures — every value number (credit totals, peso amounts, block indices), so a column of digits always aligns. Fragment Mono renders anything that reads as a typewritten ledger entry: transaction IDs, block hashes, contract IDs, timestamps in the raw ledger view. Family tokens live in `app.css` as `--font-display`, `--font-ui`, and `--font-mono`.

### Hierarchy (type scale)

- **Hero Title** (`.text-hero`, Space Grotesk, 700, clamp(3.25rem→4.5rem / 52–72px), 1.02, -0.03em): page H1s inside the cover-colored hero band.
- **Section Heading** (`.text-section`, Space Grotesk, 700, clamp(2rem→3rem / 32–48px), 1.08, -0.02em): major standalone section dividers.
- **Card Title** (`.text-card-title`, Space Grotesk, 600, 1.375rem / 22px, 1.25, -0.01em): section/card headings on page surfaces.
- **Value Number** (`.ledger-font`, Inter, 600–700, size varies, tabular-nums): credit/peso totals, the standout number in any stat.
- **Body** (Inter, 400, 1rem / 16px, 1.5): all paragraph and label text; measure capped near 70ch where prose appears.
- **Small / Label** (Inter, 400–600, 0.875rem / 14px): small metadata and form labels — never uppercase-tracked as a blanket eyebrow.
- **Button** (Inter, 600, 1rem / 16px): primary and secondary control labels.
- **Ledger Mono** (`.mono-font`, Fragment Mono, 400, 0.75rem): hashes, transaction/contract IDs, raw timestamps.

### Named Rules

**The One Eyebrow Rule.** A tracked uppercase kicker ("AI Simulated", "SDG 7") is reserved for exactly one badge role — the simulated-data disclosure tag — and never used as generic section decoration, including page sub-headers ("User POV Hub", "Community Cooperative Overview" render as plain small text, not tracked/uppercase).

## Layout

Container stays centered, `max-w-6xl`, with consistent `px-4 sm:px-6 lg:px-8` gutters carried over from the existing shell. Every page opens with a cover-colored hero band (the passbook's "cover page") containing the H1 and any live status chip, marked with a solid 2px gold border along its bottom edge (the binding seam), then drops onto the page canvas for all content below.

Stat rows (dashboard energy summary, community totals) render as one ruled ledger strip — a single page-surface container with rule dividers between entries — rather than three separate bordered cards of equal size. Contributor/seller listings and household cards remain individual cards where the content is genuinely discrete (each is a different real entity), styled as ledger cards with a rule border, never as glass or gradient tiles.

Spacing rhythm: `space-y-6` between major sections, `p-5`/`p-6` internal card padding, more space above a heading than below it, consistent with the existing shell's scale.

## Elevation & Depth

Flat by default. Every page surface (`.card-surface`, `.ledger-strip`) is a plain `page`-colored fill with a 1px `rule` border and a soft warm-toned shadow (`0 6px 16px rgba(23,10,56,0.16)` with a 1px inner highlight) — never a colored glow and never a repeating decorative background pattern (no tiled grid or line-field texture; that reads as generated-UI chrome, not as this product's structure). Depth on the cover surfaces (nav, hero) comes from a 1px rule in low-opacity gold, not a shadow. The one elevation exception is the stamp-impress motion itself, which very briefly lifts and presses a seal mark onto a card at a real confirmation moment.

### Named Rules

**The Paper Shadow Rule.** Any shadow used is warm and soft (never a saturated color glow). Its job is to say "this page sits slightly above the cover," nothing more.

**The No Tiled Texture Rule.** Surfaces never carry a repeating hairline-gradient background (grid, ruled-line, dot-field, or otherwise) — depth and character come from the border, the shadow, and real content, not a decorative tiled pattern.

## Shapes

Corners are gently rounded on page content (`rounded-lg`, ~10px) — passbook pages have soft-worn corners, not sharp document edges. Gold buttons and the seal motif use a fully round radius (`rounded-full`) — coins and stamps are round. Chrome elements (nav bar, hero band) stay rectangular. Rule lines are always 1px, never thick borders. The nav's active-item indicator is a flat 2px underline (a bookmark-ribbon tab), never a filled pill — pills read as generic SaaS chrome.

**Exception — network diagram markers.** The Simulation page's live pool/member map (`src/routes/simulation/+page.svelte`) is a bespoke data-visualization annotation, not a card or button: the pool-node badge (1rem radius) and member/contributor label pills (0.8rem radius) intentionally sit outside the sm/md/seal scale to read as map callouts rather than page content. The diagram also carries two faint dashed concentric guide-rings (gold and purple) behind the nodes, giving the layout a "route map" structure instead of dots floating in empty space.

## Components

### Buttons

- **Shape:** `rounded-md` (~6–8px), except the seal-styled confirm buttons which may use `rounded-full`.
- **Primary:** background `brass` (#FCA921), text `cover-deep` (#170A38), `10px 18px` padding, 600 weight Inter, 16px.
- **Hover/Focus:** background shifts to `brass-bright` (#FBC832); focus ring is a 2px brass ring with cover-deep offset, never a glow.
- **Secondary/Ghost:** transparent background, `rule`-colored 1px border, `ink` text on page / `cream-muted` text on cover.
- **Disabled ("Sold Out" etc.):** background `page-muted`, text `ink-soft`, no border emphasis — reads as a closed ledger line, not a greyed-out button.

### Cards / Containers ("Ledger Page")

- **Corner Style:** `rounded-lg` (~10px).
- **Background:** plain `page` (#FDFBFF) fill, no decorative texture.
- **Border:** 1px solid `rule` (#E2DBF3).
- **Shadow:** the Paper Shadow (see Elevation) — soft, warm, with a subtle inner top highlight.
- **Internal Padding:** `p-5` to `p-6`.

### Icon Badges

Small icon containers (e.g. the icon in each `EnergyCard`) are a bordered square/rounded-md tile in `page-muted` with the accent color as border + icon color — read as an ink-stamped glyph, not a soft color-tinted circle. Avoid the generic "icon in a translucent colored circle" pattern.

### Ledger Rows (transaction rows, ledger table rows)

Ruled rows inside a ledger card: 1px `rule` divider between rows, no per-row background or border-radius. Amount right-aligned in Inter tabular numerals; sender→receiver in Inter; timestamp in Fragment Mono, small and muted.

### The Seal (signature component)

A circular mark with a radial gold gradient (`brass-bright` at the highlight, `brass` at the edge, `rounded-full`, `cover-deep` glyph or checkmark) that impresses onto a card — scale from 0.6→1.05→1 with a short rotate, ~420ms, ease-out — at the exact moment a purchase confirms, a block is mined, or a contract reaches "Confirmed"/"Executed." This is the system's one authored motion signature; it never appears decoratively.

### Inputs / Fields

- **Style:** `page-muted` background, 1px `rule` border, `rounded-sm`, `ink` text.
- **Focus:** border shifts to `brass`, no glow.
- **Range sliders:** track in `rule`, filled portion and thumb in `brass`.

### Navigation

Cover-colored (deep purple) sticky bar. Inactive items: `cream-muted` text, transparent 2px bottom border. Active item: `brass` text with a solid 2px brass bottom border — a bookmark-ribbon tab, not a filled pill. Hover: border tints to low-opacity brass. Mobile: same bar wraps to a second row; no hamburger collapse (nav is short enough to stay flat).

### Progress / Coverage Bars

Track in `page-muted` (on page) or `cover-raised` (on cover), fill in `brass` for primary metrics and `purple-accent` for the wallet-coverage/positive-only metric. Always carries `role="progressbar"` with `aria-valuenow/min/max`.

## Do's and Don'ts

### Do:

- **Do** derive every accent color from the SolarLink logo (gold/yellow sun, purple swoosh) — never invent an off-palette hue.
- **Do** keep every page's hero band on `cover` and every content surface on `page` — the two-register split is the whole thesis.
- **Do** render credit/peso amounts in Inter with tabular figures (`.ledger-font`), everywhere they appear.
- **Do** keep page surfaces flat and textureless — plain fill, real border, soft shadow; no repeating decorative background pattern.
- **Do** reuse the Seal motion only at genuine confirmation moments (purchase success, block mined, contract confirmed/executed) — one signature, not decoration.
- **Do** keep the "AI Simulated" tracked-uppercase badge as the single reserved eyebrow use.

### Don't:

- **Don't** invent a color that isn't traceable to the logo's gold or purple (danger red is the sole documented exception).
- **Don't** default to a full-page white/cream background as the _only_ register — the cover (deep purple chrome) must always frame it; a page with no dark chrome at all breaks the passbook thesis.
- **Don't** color-code "Confirmed"/"Executed" as red or green traffic-light style — confirmation is brass + seal, always.
- **Don't** add a tracked-uppercase eyebrow above every card section or page sub-header; section titles are plain text with a brass rule.
- **Don't** render the three energy/community stat cards as three identical bordered boxes — they share one ruled ledger strip.
- **Don't** use a filled pill for the active nav state or a soft color-tinted circle for icon badges — both read as generic dashboard chrome; use the ribbon-tab underline and the bordered icon tile instead.
- **Don't** add a tiled hairline-gradient background (grid, ruled-line, or dot-field) to a page/card surface — that's a known generated-UI signature, not this system's structure. The exception is the Simulation page's network diagram, a genuine map/canvas surface where guide-rings are drawn as real SVG strokes, not a tiled CSS background.
