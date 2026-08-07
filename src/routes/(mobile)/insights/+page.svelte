<script>
	// @ts-nocheck
	import Leaf from 'lucide-svelte/icons/leaf';
	import Zap from 'lucide-svelte/icons/zap';
	import CloudSun from 'lucide-svelte/icons/cloud-sun';
	import Sparkles from 'lucide-svelte/icons/sparkles';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { generateEnergyInsights } from '$data/mockInsights';
	import { transactions, walletCredits } from '$stores/simulation';

	const INSIGHT_HUB = [
		{ label: 'Forecast', href: '/forecast' },
		{ label: 'Community', href: '/community' },
		{ label: 'Insights', href: '/insights' }
	];

	// Household baseline, matching screen 6's numbers (Today's Production 48
	// kWh, Household Usage 30 kWh).
	const solarGenerated = 48;
	const householdConsumed = 30;

	const excessCredits = $derived(+$walletCredits.toFixed(1));

	const contributionCredits = $derived(
		$transactions.filter((tx) => tx.receiver === 'You').reduce((sum, tx) => sum + tx.credits, 0)
	);

	const savedPct = $derived(
		Math.min(99, Math.round(((solarGenerated - householdConsumed) / solarGenerated) * 100))
	);

	const carbonOffsetKg = $derived(Math.round((solarGenerated + contributionCredits) * 2.1));

	const insights = $derived(
		generateEnergyInsights({ solarGenerated, householdConsumed, excessCredits })
	);

	// Recommendation insights are credit-positive → gold tile; the rest purple.
	const INSIGHT_TILE = {
		recommendation: 'ios-tile-gold',
		utilization: 'ios-tile-purple',
		savings: 'ios-tile-purple'
	};
</script>

<!-- iOS-style page, same canvas as the home and hub screens -->
<div class="ios-page">
	<!-- ── Large Title navigation bar — no profile, no bell ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Renewable Energy Insights</span>
					<h1 class="ios-large-title">Insights</h1>
				</div>
			</div>
		</div>
	</header>

	<!-- ── Hub segmented control (Forecast / Community / Insights) ── -->
	<SegmentedTabs items={INSIGHT_HUB} />

	<!-- ── AI badge ── -->
	<section class="ios-section ios-section-badge">
		<span class="ios-ai-chip">
			<Sparkles size={12} strokeWidth={2.2} aria-hidden="true" />
			AI Simulated
		</span>
	</section>

	<!-- ── Headline stats — 2×2 white overview cards ── -->
	<section class="ios-section">
		<div class="ios-overview-grid">
			<div class="ios-overview-card">
				<span class="ios-overview-icon ios-overview-icon-purple" aria-hidden="true">
					<Leaf size={18} strokeWidth={1.9} />
				</span>
				<p class="ios-card-label">More Energy Saved</p>
				<p class="ios-card-value">
					{savedPct}<span class="ios-card-unit">%</span>
				</p>
			</div>
			<div class="ios-overview-card">
				<span class="ios-overview-icon ios-overview-icon-gold" aria-hidden="true">
					<Zap size={18} strokeWidth={1.9} />
				</span>
				<p class="ios-card-label">Community Contribution</p>
				<p class="ios-card-value">
					{contributionCredits.toFixed(0)}<span class="ios-card-unit"> Credits</span>
				</p>
			</div>
			<div class="ios-overview-card ios-overview-span2">
				<span class="ios-overview-icon ios-overview-icon-purple" aria-hidden="true">
					<CloudSun size={18} strokeWidth={1.9} />
				</span>
				<p class="ios-card-label">Carbon Offset This Month</p>
				<p class="ios-card-value">
					{carbonOffsetKg}<span class="ios-card-unit"> kg CO₂</span>
				</p>
			</div>
		</div>
	</section>

	<!-- ── AI Suggestions — inset grouped list ── -->
	<section class="ios-section ios-section-last">
		<h2 class="ios-section-header">AI Suggestions</h2>
		<div class="ios-group">
			{#each insights as insight, i (insight.id)}
				{@const Icon = insight.icon}
				{@const tileCls = INSIGHT_TILE[insight.id] ?? 'ios-tile-purple'}
				{#if i > 0}<div class="ios-separator"></div>{/if}
				<div class="ios-row">
					<span class="ios-tile {tileCls}" aria-hidden="true">
						<Icon size={16} strokeWidth={1.9} />
					</span>
					<div class="ios-insight-info">
						<p class="ios-insight-title">{insight.title}</p>
						<p class="ios-insight-text">{insight.text}</p>
					</div>
				</div>
			{/each}
		</div>
	</section>
</div>

<style>
	/* ─── iOS Cupertino Design Tokens — identical to the hub screens ────────── */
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

	/* ─── Navigation Bar — iOS Large Title style ─────────────────────────────── */
	.ios-nav-bar {
		background: transparent;
		border-bottom: none;
		padding: max(16px, env(safe-area-inset-top, 0px)) 20px 4px;
	}

	.ios-nav-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.ios-nav-identity {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
		flex: 1;
	}

	.ios-nav-titles {
		display: flex;
		flex-direction: column;
		gap: 1px;
		min-width: 0;
	}

	.ios-nav-subtitle {
		font-size: 13px;
		font-weight: 400;
		color: var(--ios-label-secondary);
		letter-spacing: 0;
		line-height: 1.3;
	}

	.ios-large-title {
		font-size: 30px;
		font-weight: 700;
		letter-spacing: -0.025em;
		line-height: 1.1;
		color: var(--ios-label);
		margin: 0;
		font-optical-sizing: auto;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* ─── Section scaffolding ────────────────────────────────────────────────── */
	.ios-section {
		padding: 0 16px;
		margin-top: 24px;
	}

	.ios-section-badge {
		margin-top: 16px;
	}

	.ios-section-last {
		margin-bottom: 8px;
	}

	.ios-section-header {
		font-size: 13px;
		font-weight: 400;
		letter-spacing: 0.005em;
		text-transform: uppercase;
		color: var(--ios-label-secondary);
		margin: 0 0 6px 4px;
		line-height: 1.4;
	}

	/* ─── AI badge ──────────────────────────────────────────────────────────── */
	.ios-ai-chip {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		border-radius: 999px;
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
		padding: 5px 11px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.ios-ai-chip :global(svg) {
		flex-shrink: 0;
	}

	/* ─── Headline stats — 2×2 overview grid ────────────────────────────────── */
	.ios-overview-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 12px;
	}

	.ios-overview-span2 {
		grid-column: span 2;
	}

	.ios-overview-card {
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		padding: 16px;
	}

	.ios-overview-icon {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
	}

	.ios-overview-icon-gold {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	.ios-overview-icon-purple {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-card-label {
		margin-top: 12px;
		font-size: 13px;
		color: var(--ios-label-secondary);
		line-height: 1.3;
	}

	.ios-card-value {
		margin-top: 2px;
		font-size: 26px;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.15;
		color: var(--ios-label);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ios-card-unit {
		font-size: 13px;
		font-weight: 500;
		color: var(--ios-label-secondary);
	}

	/* ─── AI Suggestions — inset grouped list ───────────────────────────────── */
	.ios-group {
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		overflow: hidden;
	}

	.ios-separator {
		height: 0.5px;
		background: var(--ios-separator);
		margin-left: 58px;
	}

	.ios-row {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 14px;
		min-height: 44px; /* iOS minimum touch target */
	}

	.ios-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		flex-shrink: 0;
		margin-top: 1px;
	}

	.ios-tile-purple {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-tile-gold {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	.ios-insight-info {
		flex: 1;
		min-width: 0;
	}

	.ios-insight-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-insight-text {
		margin: 3px 0 0;
		font-size: 14px;
		line-height: 1.4;
		color: var(--ios-label-secondary);
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-ai-chip {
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

		.ios-nav-bar {
			background: transparent;
			border-bottom: none;
			padding: 24px 20px 0;
		}

		.ios-nav-subtitle {
			color: var(--color-ink-soft);
		}

		.ios-large-title {
			color: var(--color-ink);
		}

		.ios-ai-chip {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-overview-card,
		.ios-group {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-overview-icon-gold {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-overview-icon-purple {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-card-label,
		.ios-insight-text {
			color: var(--color-ink-soft);
		}

		.ios-card-value,
		.ios-insight-title {
			color: var(--color-ink);
		}
	}

	/* Desktop — three even columns (the carbon-offset card no longer needs
	   to span two), and the AI suggestions list becomes a two-column grid. */
	@media (min-width: 1024px) {
		.ios-overview-grid {
			grid-template-columns: repeat(3, 1fr);
		}

		.ios-overview-span2 {
			grid-column: auto;
		}

		.ios-group {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 10px;
			background: transparent;
			border: none;
		}

		.ios-row {
			border-radius: 12px;
			border: 1px solid var(--color-rule);
			background: var(--color-page);
		}

		.ios-separator {
			display: none;
		}
	}
</style>
