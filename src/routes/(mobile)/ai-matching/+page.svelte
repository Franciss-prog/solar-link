<script>
	// @ts-nocheck
	import ChevronLeft from 'lucide-svelte/icons/chevron-left';
	import Bot from 'lucide-svelte/icons/bot';
	import Zap from 'lucide-svelte/icons/zap';
	import Gauge from 'lucide-svelte/icons/gauge';
	import Wallet from 'lucide-svelte/icons/wallet';
	import CircleCheckBig from 'lucide-svelte/icons/circle-check-big';
	import { goto } from '$app/navigation';
	import { computeSmartMatches } from '$data/mockMatching';
	import { communityMembers, walletCredits, shareCredits } from '$stores/simulation';
	import { generateHourlyForecast, classifyDemandLevel } from '$data/mockForecast';
	import { logActivity } from '$stores/mobile';

	const hourlyForecast = generateHourlyForecast();
	const demand = classifyDemandLevel(hourlyForecast);

	const TYPE_REASON = {
		household: 'High household demand',
		school: 'Peak occupancy',
		business: 'Critical business hours',
		barangay: 'Community hall demand',
		boarding_house: 'Peak occupancy'
	};

	const matches = $derived(computeSmartMatches($communityMembers, 3));

	let feedback = $state('');

	// Demand fills the hero's gauge track; gold for Peak/High, light for the rest.
	const demandIsHigh = $derived(demand.label === 'Peak' || demand.label === 'High');
	const demandRatio = $derived(Math.round(demand.ratio * 100));

	function initialsOf(name) {
		const parts = name.trim().split(/\s+/).filter(Boolean);
		const first = parts[0]?.[0] ?? '?';
		const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
		return (first + last).toUpperCase();
	}

	function approveAllocation() {
		const active = matches;
		if (active.length === 0) return;

		for (const match of active) {
			shareCredits(match.giver.slug, match.receiver.slug, match.suggestedAmount);
		}

		logActivity(
			`AI allocation approved for ${active.length} recipient${active.length > 1 ? 's' : ''}.`,
			'ai'
		);
		feedback = 'AI allocation approved — credits transferred.';
		setTimeout(() => (feedback = ''), 3000);
	}
</script>

<!-- iOS-style page, same canvas as the home and generate screens -->
<div class="ios-page">
	<!-- ── Compact nav — back chevron + title, no profile ── -->
	<header class="ios-nav-bar-compact">
		<button
			type="button"
			aria-label="Back to home"
			class="ios-back-btn"
			onclick={() => goto('/home')}
		>
			<ChevronLeft size={22} strokeWidth={2.2} />
		</button>
		<h1 class="ios-nav-title">AI Smart Matching</h1>
		<span class="ios-nav-spacer" aria-hidden="true"></span>
	</header>

	<!-- ── AI recommendation hero card ── -->
	<section class="ios-section ios-section-first">
		<div class="ios-hero-card">
			<span class="ios-hero-watermark"><Bot size={130} strokeWidth={1.3} aria-hidden="true" /></span
			>
			<div class="ios-hero-label">
				<Bot size={15} strokeWidth={2} />
				<span>AI recommendation</span>
			</div>
			<p class="ios-hero-text">
				{matches.length > 0
					? `${matches.length} neighbor${matches.length > 1 ? 's' : ''} could use credits right now — matched by demand and area.`
					: 'The community is balanced — no urgent matches right now.'}
			</p>

			<div class="ios-gauge">
				<div class="ios-gauge-head">
					<span class="ios-gauge-label">
						<Gauge size={14} strokeWidth={2} />
						Demand level
					</span>
					<span class="ios-gauge-value">{demand.label}</span>
				</div>
				<div
					class="ios-gauge-track"
					role="progressbar"
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow={demandRatio}
				>
					<div
						class="ios-gauge-fill"
						class:ios-gauge-fill-high={demandIsHigh}
						style="width: {demandRatio}%"
					></div>
				</div>
			</div>

			<div class="ios-wallet-row">
				<span class="ios-wallet-label">
					<Wallet size={15} strokeWidth={2} />
					Available credits
				</span>
				<span class="ios-wallet-value">{$walletCredits.toFixed(1)}</span>
			</div>
		</div>
	</section>

	<!-- ── Recommended allocation — inset grouped list ── -->
	<section class="ios-section">
		<h2 class="ios-section-header">Recommended Allocation</h2>
		<div class="ios-group">
			{#if matches.length === 0}
				<div class="ios-empty-row">
					<span class="ios-empty-tile" aria-hidden="true">
						<Zap size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label"
						>No urgent recommendations right now — the community is balanced.</span
					>
				</div>
			{:else}
				{#each matches as match, i (match.receiver.slug)}
					{#if i > 0}<div class="ios-separator"></div>{/if}
					<div class="ios-row">
						<span class="ios-avatar-tile" aria-hidden="true">{initialsOf(match.receiver.name)}</span
						>
						<span class="ios-row-label">
							<span class="ios-name">{match.receiver.name}</span>
							<span class="ios-reason">{TYPE_REASON[match.receiver.type] ?? 'Elevated demand'}</span
							>
						</span>
						<span class="ios-credit-chip">
							<Zap size={13} strokeWidth={2.2} />
							{match.suggestedAmount}
						</span>
					</div>
				{/each}
			{/if}
		</div>
	</section>

	<!-- ── Approve CTA + feedback ── -->
	<section class="ios-section ios-section-last">
		<button
			type="button"
			onclick={approveAllocation}
			disabled={matches.length === 0}
			class="ios-approve-btn"
		>
			Approve AI Allocation
		</button>
		{#if feedback}
			<!-- Below the button so the tap target never jumps when it appears -->
			<p class="ios-feedback" role="status">
				<CircleCheckBig size={16} strokeWidth={2.2} aria-hidden="true" />
				{feedback}
			</p>
		{/if}
	</section>
</div>

<style>
	/* ─── iOS Cupertino Design Tokens — identical to the home screen ────────── */
	.ios-page {
		/* systemGroupedBackground — soft cool gray canvas, white inset cards */
		background: #f8f9fc;
		min-height: 100dvh;
		padding-bottom: 0;
		/* System font — SF Pro on Apple, Inter elsewhere */
		font-family: -apple-system, 'SF Pro Text', 'Inter', system-ui, sans-serif;
		-webkit-font-smoothing: antialiased;

		/* Cupertino palette — purple tint + yellow accent */
		--ios-purple: #7951d8;
		--ios-purple-light: #916de1;
		--ios-purple-tint: rgba(121, 81, 216, 0.12);
		--ios-yellow: #fca921;
		--ios-yellow-tint: rgba(252, 169, 33, 0.12);
		--ios-gold-ink: #9a6800;

		/* iOS system semantic colours (light) */
		--ios-label: #000000;
		--ios-label-secondary: rgba(60, 60, 67, 0.6);
		--ios-label-tertiary: rgba(60, 60, 67, 0.3);
		--ios-separator: rgba(60, 60, 67, 0.12);
		--ios-fill: rgba(120, 120, 128, 0.12);

		/* Concentric radius: card 12px, icon inside 8px */
		--ios-card-radius: 12px;
		--ios-icon-radius: 8px;
		--ios-pill-radius: 20px;
	}

	/* ─── Compact nav bar — back chevron + centered title ───────────────────── */
	.ios-nav-bar-compact {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: max(10px, env(safe-area-inset-top, 0px)) 16px 4px;
	}

	.ios-nav-title {
		margin: 0;
		flex: 1;
		min-width: 0;
		font-size: 17px;
		font-weight: 600;
		color: var(--ios-label);
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Balances the back button so the title stays truly centered */
	.ios-nav-spacer {
		width: 34px;
		flex-shrink: 0;
	}

	/* Back button — white circle, purple chevron */
	.ios-back-btn {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: #ffffff;
		border: none;
		color: var(--ios-purple);
		cursor: pointer;
		transition: opacity 100ms ease-out;
		-webkit-tap-highlight-color: transparent;
		flex-shrink: 0;
		position: relative;
	}

	/* Invisible hit area extends the 34px visual to the 44pt iOS minimum */
	.ios-back-btn::after {
		content: '';
		position: absolute;
		inset: -5px;
		border-radius: 50%;
	}

	.ios-back-btn:active {
		opacity: 0.5;
		transition: none;
	}

	/* ─── Section scaffolding ────────────────────────────────────────────────── */
	.ios-section {
		padding: 0 16px;
		margin-top: 24px;
	}

	.ios-section-first {
		margin-top: 20px;
	}

	/* CTA section — stacked feedback banner + button with a consistent gap */
	.ios-section-last {
		display: flex;
		flex-direction: column;
		gap: 14px;
		margin-bottom: 8px;
	}

	/* iOS section header — UITableView section title style */
	.ios-section-header {
		font-size: 13px;
		font-weight: 400;
		letter-spacing: 0.005em;
		text-transform: uppercase;
		color: var(--ios-label-secondary);
		margin: 0 0 6px 4px;
		line-height: 1.4;
		font-family: inherit; /* stay in the iOS system face, not the display face */
	}

	/* ─── AI recommendation hero card ────────────────────────────────────────── */
	/* Same flat purple #534AB7 card as the home screen, with a bot watermark. */
	.ios-hero-card {
		position: relative;
		overflow: hidden;
		background: #534ab7;
		border-radius: 20px;
		padding: 20px;
	}

	.ios-hero-watermark {
		position: absolute;
		top: 26px;
		right: -12px;
		color: #ffffff;
		opacity: 0.07;
		transform: rotate(12deg);
		pointer-events: none;
		line-height: 0;
	}

	.ios-hero-label {
		position: relative;
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		font-weight: 400;
		color: #cecbf6;
	}

	.ios-hero-label :global(svg) {
		color: #ffffff;
		flex-shrink: 0;
	}

	.ios-hero-text {
		position: relative;
		margin: 10px 0 0;
		max-width: 26ch;
		font-size: 22px;
		font-weight: 600;
		line-height: 1.25;
		letter-spacing: -0.01em;
		color: #ffffff;
	}

	/* Demand gauge — light track, gold fill at high demand */
	.ios-gauge {
		position: relative;
		margin-top: 18px;
	}

	.ios-gauge-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin-bottom: 8px;
	}

	.ios-gauge-label {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		font-weight: 400;
		color: #cecbf6;
	}

	.ios-gauge-label :global(svg) {
		color: #ffffff;
		flex-shrink: 0;
	}

	.ios-gauge-value {
		font-size: 13px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.02em;
		color: #ffffff;
	}

	.ios-gauge-track {
		height: 6px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.18);
		overflow: hidden;
	}

	.ios-gauge-fill {
		height: 100%;
		border-radius: 999px;
		background: #cecbf6;
		transition: width 700ms var(--ease-in-out, cubic-bezier(0.32, 0.72, 0, 1));
	}

	.ios-gauge-fill-high {
		background: var(--ios-yellow);
	}

	.ios-wallet-row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		/* The hero's hairline divider was removed, so the wallet row carries
		   its own breathing room below the gauge. */
		margin-top: 18px;
	}

	.ios-wallet-label {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		font-weight: 400;
		color: #cecbf6;
	}

	.ios-wallet-label :global(svg) {
		color: #ffffff;
		flex-shrink: 0;
	}

	.ios-wallet-value {
		font-size: 22px;
		font-weight: 600;
		line-height: 1;
		color: #ffffff;
		font-variant-numeric: tabular-nums;
	}

	/* ─── Inset grouped list (UITableView .insetGrouped) ────────────────────── */
	.ios-group {
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		overflow: hidden;
		/* Explicit dark text — the page's inherited body color is cream/white,
		   which would make uncolored rows (e.g. the empty state) invisible. */
		color: var(--ios-label);
	}

	/* Hairline separator — iOS uses 0.5px at display scale. Indented past the
	   leading 36px avatar (14px row padding + 36px avatar + 12px gap). */
	.ios-separator {
		height: 0.5px;
		background: var(--ios-separator);
		margin-left: 62px;
	}

	/* Row: avatar + label stack + chip */
	.ios-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 14px;
		min-height: 56px; /* roomy enough for a two-line label */
	}

	/* Receiver avatar — filled purple circle with initials, like the profile */
	.ios-avatar-tile {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: #7951d8;
		color: #ffffff;
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.01em;
		flex-shrink: 0;
	}

	/* Two-line label: name + reason (also used by the empty-state row, so it
	   needs an explicit dark color — the page inherits cream/white from body). */
	.ios-row-label {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
		color: var(--ios-label);
	}

	.ios-name {
		font-size: 17px;
		font-weight: 500;
		color: var(--ios-label);
		line-height: 1.2;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ios-reason {
		font-size: 13px;
		font-weight: 400;
		color: var(--ios-label-secondary);
		line-height: 1.3;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Gold credit chip — amount + bolt */
	.ios-credit-chip {
		display: flex;
		align-items: center;
		gap: 4px;
		flex-shrink: 0;
		border-radius: 999px;
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
		padding: 5px 10px;
		font-size: 14px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	/* Empty state — one row with a gold zap tile */
	.ios-empty-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px;
		min-height: 44px;
	}

	.ios-empty-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
		flex-shrink: 0;
	}

	/* ─── Feedback banner — gold (credits moved, not an error) ──────────────── */
	.ios-feedback {
		display: flex;
		align-items: center;
		gap: 8px;
		border-radius: 12px;
		background: var(--ios-yellow);
		color: #170a38;
		padding: 11px 14px;
		font-size: 14px;
		font-weight: 500;
	}

	.ios-feedback :global(svg) {
		flex-shrink: 0;
	}

	/* ─── Approve CTA — full-width brand purple pill ────────────────────────── */
	.ios-approve-btn {
		width: 100%;
		border: none;
		border-radius: 999px;
		background: #534ab7;
		color: #ffffff;
		padding: 16px;
		font-size: 17px;
		font-weight: 600;
		font-family: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			opacity 100ms ease-out,
			transform 100ms ease-out;
	}

	.ios-approve-btn:active {
		opacity: 0.8;
		transform: scale(0.98);
		transition: none;
	}

	.ios-approve-btn:disabled {
		opacity: 0.45;
		cursor: default;
		transform: none;
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-back-btn,
		.ios-gauge-fill,
		.ios-approve-btn {
			transition: none;
		}
	}

	/* ─── Mobile overscroll ─────────────────────────────────────────────────── */
	@media (max-width: 767px) {
		:global(html),
		:global(body) {
			background: #f8f9fc;
		}
	}

	/* ─── Desktop passthrough — map iOS styles onto app tokens ──────────────── */
	@media (min-width: 768px) {
		.ios-page {
			background: var(--color-page-muted);
			font-family: var(--font-ui);
		}

		.ios-nav-title {
			color: var(--color-ink);
		}

		.ios-back-btn {
			background: transparent;
			border: 1px solid var(--color-rule);
			color: var(--color-ink-soft);
		}

		.ios-group {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
			color: var(--color-ink);
		}

		.ios-hero-card {
			background: var(--color-purple-accent);
		}

		.ios-avatar-tile {
			background: var(--color-purple-accent);
		}

		.ios-credit-chip {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-empty-tile {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-name,
		.ios-reason {
			color: var(--color-ink);
		}

		.ios-feedback {
			background: var(--color-brass);
			color: var(--color-cover-deep);
		}

		.ios-approve-btn {
			background: var(--color-purple-accent);
		}
	}

	/* Desktop — centered column, wider hero + two-column match list. */
	@media (min-width: 1024px) {
		.ios-page {
			max-width: 640px;
			margin: 0 auto;
		}

		.ios-hero-card {
			padding: 28px;
		}

		.ios-hero-text {
			max-width: 36ch;
			font-size: 26px;
		}

		.ios-approve-btn {
			width: auto;
			min-width: 280px;
			margin: 0 auto;
			display: block;
		}
	}
</style>
