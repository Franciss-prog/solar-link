<script>
	// @ts-nocheck
	import Bot from 'lucide-svelte/icons/bot';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import CircleCheckBig from 'lucide-svelte/icons/circle-check-big';
	import Coins from 'lucide-svelte/icons/coins';
	import Wallet from 'lucide-svelte/icons/wallet';
	import CalendarClock from 'lucide-svelte/icons/calendar-clock';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import {
		generateHourlyForecast,
		generateWeeklyOutlook,
		recommendReservation,
		summarizePeriods
	} from '$data/mockForecast';
	import {
		communityMembers,
		reserveCredits,
		reservedCredits,
		walletCredits
	} from '$stores/simulation';
	import { logActivity } from '$stores/mobile';

	const INSIGHT_HUB = [
		{ label: 'Forecast', href: '/forecast' },
		{ label: 'Community', href: '/community' },
		{ label: 'Insights', href: '/insights' }
	];

	const hourlyForecast = generateHourlyForecast();
	const weeklyOutlook = generateWeeklyOutlook();
	const periods = summarizePeriods(hourlyForecast);
	const recommendation = recommendReservation(periods[0] ?? null);
	const maxWeeklyKwh = Math.max(...weeklyOutlook.days.map((day) => day.projectedKwh), 1);
	const maxHourlyKwh = Math.max(...hourlyForecast.map((entry) => entry.projectedKwh), 1);

	const TYPE_LABELS = {
		household: 'Households',
		school: 'Schools',
		business: 'Businesses',
		barangay: 'Barangay Halls',
		boarding_house: 'Boarding Houses'
	};
	// iOS palette — gold for households, purple family for institutions.
	const TYPE_COLORS = {
		household: '#fca921',
		school: '#7951d8',
		business: '#916de1',
		barangay: '#534ab7',
		boarding_house: '#fbc832'
	};

	const typeBreakdown = $derived.by(() => {
		const counts = {};
		for (const member of $communityMembers) counts[member.type] = (counts[member.type] ?? 0) + 1;
		const total = $communityMembers.length || 1;
		return Object.entries(counts).map(([type, count]) => ({
			type,
			label: TYPE_LABELS[type] ?? type,
			count,
			pct: Math.round((count / total) * 100),
			color: TYPE_COLORS[type] ?? '#8e8e93'
		}));
	});

	// Peak demand relative to today's projected max, for the hero gauge.
	const peakRatio = $derived(
		Math.min(100, Math.round(((periods[0]?.avgKwh ?? 0) / maxHourlyKwh) * 100))
	);

	let feedback = $state('');

	function handleReserve() {
		const result = reserveCredits(recommendation.recommendedCredits);
		if (!result.ok) {
			feedback = result.reason ?? 'Reservation failed.';
			return;
		}
		logActivity(
			`Reserved ${recommendation.recommendedCredits} credits ahead of peak demand.`,
			'reserve'
		);
		feedback = `Reserved ${recommendation.recommendedCredits} credits for the upcoming peak.`;
		setTimeout(() => (feedback = ''), 3000);
	}
</script>

<!-- iOS-style page, same canvas as the home and hub screens -->
<div class="ios-page">
	<!-- ── Large Title navigation bar — no profile, no bell ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Demand Forecast</span>
					<h1 class="ios-large-title">Forecast</h1>
				</div>
			</div>
		</div>
	</header>

	<!-- ── Hub segmented control (Forecast / Community / Insights) ── -->
	<SegmentedTabs items={INSIGHT_HUB} />

	<!-- ── AI Prediction — purple hero card ── -->
	<section class="ios-section">
		<div class="ios-hero-forecast">
			<span class="ios-hero-watermark"
				><TrendingUp size={120} strokeWidth={1.3} aria-hidden="true" /></span
			>
			<div class="ios-hero-label">
				<Bot size={15} strokeWidth={2} />
				<span>AI Prediction</span>
			</div>
			<p class="ios-hero-title">{periods[0]?.label ?? 'Evening'} peak ahead</p>
			<p class="ios-hero-caption">
				Community demand expected to increase during
				{periods[0]?.label?.toLowerCase() ?? 'the evening'}, averaging
				{periods[0]?.avgKwh ?? 0} kWh/hour.
			</p>
			<div class="ios-hero-progress">
				<div class="ios-hero-track">
					<div class="ios-hero-fill" style="width: {peakRatio}%"></div>
				</div>
				<span class="ios-hero-pct">{peakRatio}% of peak</span>
			</div>
		</div>
	</section>

	<div class="ios-charts-row">
		<!-- ── Weekly Forecast — inset grouped card ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Weekly Forecast</h2>
			<div class="ios-chart-card">
				<div class="ios-chart-bars ios-chart-bars-week">
					{#each weeklyOutlook.days as day (day.day)}
						{@const peak = weeklyOutlook.peakDay?.day === day.day}
						<div class="ios-chart-col" title={`${day.day}: ${day.projectedKwh} kWh`}>
							<div
								class="ios-bar"
								class:ios-bar-gold={peak}
								style={`height:${Math.max(6, (day.projectedKwh / maxWeeklyKwh) * 100)}%`}
							></div>
							<span class="ios-chart-label" class:ios-chart-label-gold={peak}>{day.day}</span>
						</div>
					{/each}
				</div>
			</div>
		</section>

		<!-- ── Hourly demand — inset grouped card ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Today's Hourly Demand</h2>
			<div class="ios-chart-card">
				<div class="ios-chart-bars ios-chart-bars-hour">
					{#each hourlyForecast as entry (entry.hour)}
						<div
							class="ios-bar ios-bar-hour"
							style={`height:${Math.max(4, (entry.projectedKwh / maxHourlyKwh) * 100)}%`}
							title={`${entry.label}: ${entry.projectedKwh} kWh`}
						></div>
					{/each}
				</div>
				<div class="ios-chart-axis">
					<span>12AM</span>
					<span>12PM</span>
					<span>11PM</span>
				</div>
			</div>
		</section>
	</div>

	<!-- ── Reserve for peak — inset grouped list + gold pill ── -->
	<section class="ios-section">
		<h2 class="ios-section-header">Reserve for Peak</h2>
		<div class="ios-group">
			<div class="ios-row">
				<span class="ios-tile ios-tile-gold" aria-hidden="true">
					<Coins size={16} strokeWidth={1.9} />
				</span>
				<span class="ios-row-label">Recommended reservation</span>
				<span class="ios-row-value">{recommendation.recommendedCredits} credits</span>
			</div>
			<div class="ios-separator"></div>
			<div class="ios-row">
				<span class="ios-tile ios-tile-purple" aria-hidden="true">
					<Wallet size={16} strokeWidth={1.9} />
				</span>
				<span class="ios-row-label">Wallet</span>
				<span class="ios-row-value">{$walletCredits.toFixed(1)}</span>
			</div>
			<div class="ios-separator"></div>
			<div class="ios-row">
				<span class="ios-tile ios-tile-gold" aria-hidden="true">
					<CalendarClock size={16} strokeWidth={1.9} />
				</span>
				<span class="ios-row-label">Reserved</span>
				<span class="ios-row-value">{$reservedCredits.toFixed(1)}</span>
			</div>
		</div>

		<div class="ios-reserve-wrap">
			<button type="button" onclick={handleReserve} class="ios-reserve-btn">
				Reserve Credits
			</button>
			{#if feedback}
				<p class="ios-feedback" role="status">
					<CircleCheckBig size={15} strokeWidth={2.2} aria-hidden="true" />
					{feedback}
				</p>
			{/if}
		</div>
	</section>

	<!-- ── Consumer types — inset grouped card ── -->
	<section class="ios-section ios-section-last">
		<h2 class="ios-section-header">Consumer Types</h2>
		<div class="ios-chart-card">
			<div class="ios-stack-track">
				{#each typeBreakdown as segment (segment.type)}
					<div style={`width:${segment.pct}%; background:${segment.color};`}></div>
				{/each}
			</div>
			<div class="ios-legend">
				{#each typeBreakdown as segment (segment.type)}
					<div class="ios-legend-row">
						<span class="ios-legend-dot" style={`background:${segment.color};`}></span>
						<span class="ios-legend-label">{segment.label}</span>
						<span class="ios-legend-value">{segment.pct}% · {segment.count}</span>
					</div>
				{/each}
			</div>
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

	/* ─── AI Prediction hero — flat purple card ─────────────────────────────── */
	.ios-hero-forecast {
		position: relative;
		overflow: hidden;
		background: #534ab7;
		border-radius: 20px;
		padding: 20px;
		min-height: 190px;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.ios-hero-watermark {
		position: absolute;
		top: 22px;
		right: -8px;
		color: #ffffff;
		opacity: 0.07;
		transform: rotate(12deg);
		pointer-events: none;
		line-height: 0;
	}

	.ios-hero-label {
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

	.ios-hero-title {
		margin: 12px 0 0;
		font-size: 26px;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.15;
		color: #ffffff;
	}

	.ios-hero-caption {
		margin: 6px 0 0;
		max-width: 85%;
		font-size: 14px;
		line-height: 1.45;
		color: #d4d0f7;
	}

	.ios-hero-progress {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 16px;
	}

	.ios-hero-track {
		flex: 1;
		height: 6px;
		background: rgba(255, 255, 255, 0.25);
		border-radius: 999px;
		overflow: hidden;
	}

	.ios-hero-fill {
		height: 100%;
		background: #fca921;
		border-radius: 999px;
		transition: width 700ms ease-out;
	}

	.ios-hero-pct {
		font-size: 14px;
		font-weight: 600;
		color: #ffffff;
		font-variant-numeric: tabular-nums;
	}

	/* ─── Chart cards — inset grouped white cards ───────────────────────────── */
	.ios-chart-card {
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		padding: 14px;
	}

	.ios-chart-bars {
		display: flex;
		align-items: flex-end;
		gap: 4px;
		height: 96px;
	}

	.ios-chart-bars-week {
		gap: 6px;
	}

	.ios-chart-col {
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

	.ios-bar-gold {
		background: #fca921;
	}

	.ios-chart-label {
		font-size: 10px;
		color: var(--ios-label-tertiary);
		white-space: nowrap;
	}

	.ios-chart-label-gold {
		color: #9a6800;
		font-weight: 600;
	}

	.ios-chart-bars-hour {
		gap: 2px;
		height: 72px;
	}

	.ios-bar-hour {
		background: rgba(121, 81, 216, 0.35);
	}

	.ios-chart-axis {
		display: flex;
		justify-content: space-between;
		margin-top: 8px;
		font-size: 10px;
		color: var(--ios-label-tertiary);
	}

	/* ─── Reserve for peak ──────────────────────────────────────────────────── */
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
		align-items: center;
		gap: 12px;
		padding: 12px 14px;
		min-height: 44px; /* iOS minimum touch target */
	}

	.ios-row-label {
		flex: 1;
		min-width: 0;
		font-size: 17px;
		font-weight: 400;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-row-value {
		font-size: 15px;
		font-weight: 500;
		color: #3a3a3c;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.ios-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		flex-shrink: 0;
	}

	.ios-tile-purple {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-tile-gold {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	.ios-reserve-wrap {
		margin-top: 12px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.ios-reserve-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		width: 100%;
		border: none;
		border-radius: 999px;
		background: var(--ios-yellow);
		color: #170a38;
		padding: 13px;
		font-size: 15px;
		font-weight: 600;
		font-family: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			opacity 100ms ease-out,
			transform 100ms ease-out;
	}

	.ios-reserve-btn:active {
		opacity: 0.8;
		transform: scale(0.98);
		transition: none;
	}

	.ios-feedback {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		border-radius: 999px;
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
		padding: 9px 14px;
		font-size: 13px;
		font-weight: 500;
	}

	.ios-feedback :global(svg) {
		flex-shrink: 0;
	}

	/* ─── Consumer types ────────────────────────────────────────────────────── */
	.ios-stack-track {
		display: flex;
		height: 12px;
		border-radius: 999px;
		overflow: hidden;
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
		.ios-hero-fill,
		.ios-bar,
		.ios-reserve-btn {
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

		.ios-hero-forecast {
			background: var(--color-purple-accent);
		}

		.ios-chart-card,
		.ios-group {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-tile-purple {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-tile-gold {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-row-label,
		.ios-legend-label {
			color: var(--color-ink);
		}

		.ios-row-value,
		.ios-legend-value {
			color: var(--color-ink-soft);
		}

		.ios-bar-gold {
			background: var(--color-brass);
		}

		.ios-chart-label-gold {
			color: var(--color-brass);
		}

		.ios-reserve-btn {
			background: var(--color-brass);
			color: var(--color-cover-deep);
		}

		.ios-feedback {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}
	}

	/* Desktop — weekly + hourly charts sit side by side and grow taller;
	   the hero prediction card gets more room. */
	@media (min-width: 1024px) {
		.ios-hero-forecast {
			min-height: 220px;
			padding: 28px;
		}

		.ios-hero-title {
			font-size: 32px;
		}

		.ios-charts-row {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 16px;
			align-items: start;
		}

		.ios-chart-bars {
			height: 140px;
		}

		.ios-chart-bars-hour {
			height: 120px;
		}
	}
</style>
