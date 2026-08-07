<script>
	// @ts-nocheck
	import Share2 from 'lucide-svelte/icons/share-2';
	import Sun from 'lucide-svelte/icons/sun';
	import Home from 'lucide-svelte/icons/home';
	import Leaf from 'lucide-svelte/icons/leaf';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { communityMembers, sellers, transactions } from '$stores/simulation';

	const INSIGHT_HUB = [
		{ label: 'Forecast', href: '/forecast' },
		{ label: 'Community', href: '/community' },
		{ label: 'Insights', href: '/insights' }
	];

	const creditToKwh = 0.85;

	const typeColors = {
		household: '#fca921',
		school: '#7951d8',
		barangay: '#916de1',
		business: '#534ab7',
		boarding_house: '#fbc832'
	};

	const typeLabels = {
		household: 'Households',
		school: 'Schools',
		barangay: 'Barangays',
		business: 'Businesses',
		boarding_house: 'Boarding Houses'
	};

	// Same aggregation as the desktop /community page — headline mockup
	// screen 10 "Community Statistics" numbers, kept in sync with live state.
	const totalUserCredits = $derived(
		$communityMembers.reduce((sum, user) => sum + user.walletCredits, 0)
	);
	const totalSellerCredits = $derived($sellers.reduce((sum, seller) => sum + seller.credits, 0));
	const totalCommunityCredits = $derived(totalUserCredits + totalSellerCredits);
	const totalTradedCredits = $derived($transactions.reduce((sum, tx) => sum + tx.credits, 0));
	const renewableKwhProduced = $derived(+(totalCommunityCredits * creditToKwh).toFixed(1));
	const householdsSupported = $derived($communityMembers.length);
	const carbonReductionTons = $derived(+((renewableKwhProduced * 0.71) / 1000).toFixed(2));

	const distribution = $derived(
		$sellers.map((seller) => ({
			label: seller.name.split(' ')[0],
			value: +seller.credits.toFixed(0)
		}))
	);
	const maxDistribution = $derived(Math.max(...distribution.map((d) => d.value), 1));

	const consumerTypes = $derived.by(() => {
		const counts = new Map();
		for (const user of $communityMembers) {
			counts.set(user.type, (counts.get(user.type) ?? 0) + 1);
		}
		return [...counts.entries()].map(([type, value]) => ({
			label: typeLabels[type] ?? 'Household',
			value,
			color: typeColors[type] ?? '#fca921'
		}));
	});
	const consumerTotal = $derived(consumerTypes.reduce((sum, c) => sum + c.value, 0) || 1);

	// Conic-gradient stops for the donut chart.
	const donutStops = $derived.by(() => {
		let cursor = 0;
		return consumerTypes.map((segment) => {
			const start = cursor;
			cursor += (segment.value / consumerTotal) * 100;
			return { ...segment, start, end: cursor };
		});
	});
</script>

<!-- iOS-style page, same canvas as the home and hub screens -->
<div class="ios-page">
	<!-- ── Large Title navigation bar — no profile, no bell ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Community Statistics</span>
					<h1 class="ios-large-title">Community</h1>
				</div>
			</div>
		</div>
	</header>

	<!-- ── Hub segmented control (Forecast / Community / Insights) ── -->
	<SegmentedTabs items={INSIGHT_HUB} />

	<!-- ── Headline stats — 2×2 white overview cards ── -->
	<section class="ios-section">
		<div class="ios-overview-grid">
			<div class="ios-overview-card">
				<span class="ios-overview-icon ios-overview-icon-gold" aria-hidden="true">
					<Share2 size={18} strokeWidth={1.9} />
				</span>
				<p class="ios-card-label">Credits Shared</p>
				<p class="ios-card-value">{totalTradedCredits.toFixed(0)}</p>
			</div>
			<div class="ios-overview-card">
				<span class="ios-overview-icon ios-overview-icon-purple" aria-hidden="true">
					<Sun size={18} strokeWidth={1.9} />
				</span>
				<p class="ios-card-label">Renewable Produced</p>
				<p class="ios-card-value">
					{renewableKwhProduced}<span class="ios-card-unit"> kWh</span>
				</p>
			</div>
			<div class="ios-overview-card">
				<span class="ios-overview-icon ios-overview-icon-purple" aria-hidden="true">
					<Home size={18} strokeWidth={1.9} />
				</span>
				<p class="ios-card-label">Households Supported</p>
				<p class="ios-card-value">{householdsSupported}</p>
			</div>
			<div class="ios-overview-card">
				<span class="ios-overview-icon ios-overview-icon-gold" aria-hidden="true">
					<Leaf size={18} strokeWidth={1.9} />
				</span>
				<p class="ios-card-label">Carbon Reduction</p>
				<p class="ios-card-value">
					{carbonReductionTons}<span class="ios-card-unit"> Tons</span>
				</p>
			</div>
		</div>
	</section>

	<div class="ios-charts-row">
		<!-- ── Credit Distribution — inset grouped card with bars ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Credit Distribution</h2>
			<div class="ios-chart-card">
				<p class="ios-chart-caption">Credits available per pool contributor</p>
				<div class="ios-dist-bars">
					{#each distribution as d, i (d.label + i)}
						<div class="ios-dist-col" title={`${d.label}: ${d.value} credits`}>
							<div
								class="ios-bar"
								style={`height:${Math.max(8, (d.value / maxDistribution) * 100)}%`}
							></div>
							<span class="ios-chart-label">{d.label}</span>
						</div>
					{/each}
				</div>
			</div>
		</section>

		<!-- ── Consumer Types — inset grouped card with donut ── -->
		<section class="ios-section ios-section-last">
			<h2 class="ios-section-header">Consumer Types</h2>
			<div class="ios-chart-card">
				<div class="ios-donut-wrap">
					<div
						class="ios-donut"
						style={`background: conic-gradient(${donutStops
							.map((s) => `${s.color} ${s.start}% ${s.end}%`)
							.join(', ')});`}
						role="img"
						aria-label="Community members by consumer type"
					>
						<div class="ios-donut-hole">
							<span class="ios-donut-total">{consumerTotal}</span>
							<span class="ios-donut-caption">members</span>
						</div>
					</div>
				</div>
				<div class="ios-legend">
					{#each consumerTypes as segment (segment.label)}
						<div class="ios-legend-row">
							<span class="ios-legend-dot" style={`background:${segment.color};`}></span>
							<span class="ios-legend-label">{segment.label}</span>
							<span class="ios-legend-value">{segment.value}</span>
						</div>
					{/each}
				</div>
			</div>
		</section>
	</div>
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

	/* ─── Headline stats — 2×2 overview grid ────────────────────────────────── */
	.ios-overview-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 12px;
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

	/* ─── Chart cards — inset grouped white cards ───────────────────────────── */
	.ios-chart-card {
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		padding: 14px;
	}

	.ios-chart-caption {
		margin: 0 0 12px;
		font-size: 13px;
		color: var(--ios-label-secondary);
	}

	.ios-dist-bars {
		display: flex;
		align-items: flex-end;
		gap: 6px;
		height: 96px;
	}

	.ios-dist-col {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		height: 100%;
	}

	.ios-bar {
		width: 100%;
		border-radius: 4px 4px 2px 2px;
		background: rgba(121, 81, 216, 0.3);
		transition: height var(--duration-fill, 400ms) ease-out;
	}

	.ios-chart-label {
		font-size: 10px;
		color: var(--ios-label-tertiary);
		white-space: nowrap;
	}

	/* ─── Consumer types donut ──────────────────────────────────────────────── */
	.ios-donut-wrap {
		display: flex;
		justify-content: center;
		padding: 6px 0 4px;
	}

	.ios-donut {
		width: 148px;
		height: 148px;
		border-radius: 50%;
		display: grid;
		place-items: center;
	}

	.ios-donut-hole {
		width: 96px;
		height: 96px;
		border-radius: 50%;
		background: #f8f9fc;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.ios-donut-total {
		font-size: 24px;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--ios-label);
		line-height: 1.1;
		font-variant-numeric: tabular-nums;
	}

	.ios-donut-caption {
		font-size: 11px;
		color: var(--ios-label-secondary);
	}

	.ios-legend {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-top: 14px;
	}

	.ios-legend-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.ios-legend-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.ios-legend-label {
		flex: 1;
		font-size: 14px;
		color: var(--ios-label);
	}

	.ios-legend-value {
		font-size: 13px;
		font-weight: 500;
		color: var(--ios-label-secondary);
		font-variant-numeric: tabular-nums;
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-bar {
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

		.ios-overview-card,
		.ios-chart-card {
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
		.ios-chart-caption,
		.ios-donut-caption,
		.ios-legend-value {
			color: var(--color-ink-soft);
		}

		.ios-card-value,
		.ios-donut-total,
		.ios-legend-label {
			color: var(--color-ink);
		}

		.ios-donut-hole {
			background: var(--color-page);
		}
	}

	/* Desktop — headline stats spread across four columns, and distribution
	   + consumer-type charts sit side by side with a bigger donut. */
	@media (min-width: 1024px) {
		.ios-overview-grid {
			grid-template-columns: repeat(4, 1fr);
		}

		.ios-charts-row {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 16px;
			align-items: start;
		}

		.ios-dist-bars {
			height: 140px;
		}

		.ios-donut {
			width: 180px;
			height: 180px;
		}

		.ios-donut-hole {
			width: 118px;
			height: 118px;
		}
	}
</style>
