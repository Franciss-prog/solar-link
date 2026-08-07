<script>
	// @ts-nocheck
	import { onDestroy } from 'svelte';
	import Coins from 'lucide-svelte/icons/coins';
	import ArrowLeftRight from 'lucide-svelte/icons/arrow-left-right';
	import Share2 from 'lucide-svelte/icons/share-2';
	import Lightbulb from 'lucide-svelte/icons/lightbulb';
	import ShieldCheck from 'lucide-svelte/icons/shield-check';
	import Check from 'lucide-svelte/icons/check';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { buildInitialLedger, mineLedgerBlock } from '$data/mockLedger';
	import {
		generateHourlyForecast,
		recommendReservation,
		summarizePeriods
	} from '$data/mockForecast';
	import { sellers, transactions } from '$stores/simulation';

	const TX_HUB = [
		{ label: 'History', href: '/transactions' },
		{ label: 'Ledger', href: '/ledger' },
		{ label: 'Contracts', href: '/contracts' }
	];

	const hourlyForecast = generateHourlyForecast();
	const periods = summarizePeriods(hourlyForecast);
	const recommendation = recommendReservation(periods[0] ?? null);
	const aiRecommendationText = periods[0]
		? `Recommended reserving ${recommendation.recommendedCredits} credits ahead of the ${periods[0].label} window (avg ${periods[0].avgKwh} kWh/hr).`
		: 'No peak period detected in this forecast cycle.';

	let blocks = $state(buildInitialLedger($transactions, $sellers, aiRecommendationText));
	let justMined = $state(false);
	let mineTimeout;

	const typeCounts = $derived({
		transaction: blocks.filter((block) => block.type === 'transaction').length,
		allocation: blocks.filter((block) => block.type === 'allocation').length,
		'ai-log': blocks.filter((block) => block.type === 'ai-log').length
	});

	// Icon + tint per block type — purple for credit moves, gold for AI logs.
	const BLOCK_META = {
		transaction: { Icon: ArrowLeftRight, cls: 'ios-block-tile-transaction' },
		allocation: { Icon: Share2, cls: 'ios-block-tile-allocation' },
		'ai-log': { Icon: Lightbulb, cls: 'ios-block-tile-ai' }
	};

	function mineNewBlock() {
		const newBlock = mineLedgerBlock(blocks.length + 1, $sellers, aiRecommendationText);
		blocks = [...blocks, newBlock];

		clearTimeout(mineTimeout);
		justMined = true;
		mineTimeout = setTimeout(() => {
			justMined = false;
		}, 1400);
	}

	// Clear the pending "Mined!" timer if the user navigates away mid-flash.
	onDestroy(() => clearTimeout(mineTimeout));
</script>

<!-- iOS-style page, same canvas as the home and marketplace screens -->
<div class="ios-page">
	<!-- ── Large Title navigation bar — no profile, no bell ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Blockchain Ledger</span>
					<h1 class="ios-large-title">Ledger</h1>
				</div>
			</div>
		</div>
	</header>

	<!-- ── Hub segmented control (History / Ledger / Contracts) ── -->
	<SegmentedTabs items={TX_HUB} />

	<div class="ios-overview-chain-row">
		<!-- ── Overview — inset grouped list ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Overview</h2>
			<div class="ios-group">
				<div class="ios-row">
					<span class="ios-tile ios-tile-purple" aria-hidden="true">
						<ArrowLeftRight size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Transactions</span>
					<span class="ios-row-value">{typeCounts.transaction}</span>
				</div>
				<div class="ios-separator"></div>
				<div class="ios-row">
					<span class="ios-tile ios-tile-purple" aria-hidden="true">
						<Share2 size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Allocations</span>
					<span class="ios-row-value">{typeCounts.allocation}</span>
				</div>
				<div class="ios-separator"></div>
				<div class="ios-row">
					<span class="ios-tile ios-tile-gold" aria-hidden="true">
						<Lightbulb size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">AI Logs</span>
					<span class="ios-row-value">{typeCounts['ai-log']}</span>
				</div>
			</div>
		</section>

		<!-- ── Chain — depth + Mine Block ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Chain</h2>
			<div class="ios-chain-card">
				<div class="ios-row">
					<span class="ios-tile ios-tile-gold" aria-hidden="true">
						<Coins size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Chain depth</span>
					<span class="ios-row-value">{blocks.length} blocks</span>
				</div>
				<div class="ios-separator"></div>
				<div class="ios-row">
					<span class="ios-tile ios-tile-purple" aria-hidden="true">
						<ShieldCheck size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Integrity</span>
					<span class="ios-row-value ios-row-value-muted">Immutable</span>
				</div>
				<div class="ios-mine-wrap">
					<button
						type="button"
						onclick={mineNewBlock}
						class="ios-mine-btn"
						class:ios-mine-btn-mined={justMined}
					>
						{#if justMined}
							<Check size={16} strokeWidth={2.6} aria-hidden="true" />
							Mined!
						{:else}
							Mine Block
						{/if}
					</button>
				</div>
			</div>
		</section>
	</div>

	<!-- ── Blocks — inset grouped list ── -->
	<section class="ios-section ios-section-list">
		<h2 class="ios-section-header">Blocks ({blocks.length})</h2>
		<div class="ios-group">
			{#each blocks as block, i (block.hash)}
				{@const meta = BLOCK_META[block.type] ?? BLOCK_META.transaction}
				{@const TypeIcon = meta.Icon}
				{#if i > 0}<div class="ios-separator"></div>{/if}
				<div class="ios-block-row">
					<span class="ios-block-tile {meta.cls}" aria-hidden="true">
						<TypeIcon size={16} strokeWidth={1.9} />
					</span>
					<div class="ios-block-info">
						<div class="ios-block-head">
							<p class="ios-block-title">Block #{block.index}</p>
							<p class="ios-block-time">{block.timestamp}</p>
						</div>
						<p class="ios-block-route">{block.sender} → {block.receiver}</p>
						<p class="ios-block-detail">{block.detail}</p>
						<p class="ios-block-hash">{block.hash}</p>
					</div>
				</div>
			{/each}
		</div>

		<p class="ios-footer-note">
			<ShieldCheck size={14} aria-hidden="true" />
			All transactions are immutable and recorded on the blockchain (simulated).
		</p>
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

	.ios-section-list {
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

	/* ─── Inset grouped list ────────────────────────────────────────────────── */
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

	.ios-row-value-muted {
		color: var(--ios-label-secondary);
		font-weight: 400;
	}

	/* 32px leading icon tiles */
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

	/* ─── Chain card — depth rows + gold Mine Block pill ─────────────────────── */
	.ios-chain-card {
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		overflow: hidden;
	}

	.ios-mine-wrap {
		padding: 4px 14px 14px;
	}

	.ios-mine-btn {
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
			transform 100ms ease-out,
			background 150ms ease-out;
	}

	.ios-mine-btn:active {
		opacity: 0.8;
		transform: scale(0.98);
		transition: none;
	}

	/* Just mined — brighter gold + a little pop */
	.ios-mine-btn-mined {
		background: var(--ios-yellow);
		box-shadow: 0 4px 14px rgba(252, 169, 33, 0.45);
	}

	/* ─── Block rows ─────────────────────────────────────────────────────────── */
	.ios-block-row {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 14px;
	}

	.ios-block-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		flex-shrink: 0;
		margin-top: 2px;
	}

	.ios-block-tile-transaction,
	.ios-block-tile-allocation {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-block-tile-ai {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	.ios-block-info {
		flex: 1;
		min-width: 0;
	}

	.ios-block-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
	}

	.ios-block-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-block-time {
		margin: 0;
		font-size: 11px;
		color: var(--ios-label-tertiary);
		font-family: 'Fragment Mono', ui-monospace, monospace;
		white-space: nowrap;
	}

	.ios-block-route {
		margin: 2px 0 0;
		font-size: 14px;
		font-weight: 500;
		color: var(--ios-label);
		line-height: 1.35;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ios-block-detail {
		margin: 2px 0 0;
		font-size: 13px;
		color: var(--ios-label-secondary);
		line-height: 1.35;
	}

	.ios-block-hash {
		margin: 8px 0 0;
		font-size: 11px;
		line-height: 1.5;
		word-break: break-all;
		background: var(--ios-fill);
		border-radius: 7px;
		padding: 7px 9px;
		color: var(--ios-label-secondary);
		font-family: 'Fragment Mono', ui-monospace, monospace;
	}

	/* Footer note — iOS grouped-list footer style */
	.ios-footer-note {
		display: flex;
		align-items: flex-start;
		gap: 6px;
		margin: 12px 8px 0;
		font-size: 12px;
		line-height: 1.4;
		color: var(--ios-label-tertiary);
	}

	.ios-footer-note :global(svg) {
		flex-shrink: 0;
		margin-top: 1px;
		color: var(--ios-gold-ink);
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-mine-btn {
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

		.ios-group,
		.ios-chain-card {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-tile-purple,
		.ios-block-tile-transaction,
		.ios-block-tile-allocation {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-tile-gold,
		.ios-block-tile-ai {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-row-label,
		.ios-row-value,
		.ios-block-title,
		.ios-block-route {
			color: var(--color-ink);
		}

		.ios-row-value-muted,
		.ios-block-detail,
		.ios-block-time,
		.ios-footer-note {
			color: var(--color-ink-soft);
		}

		.ios-block-hash {
			background: var(--color-page-muted);
			color: var(--color-ink-soft);
		}

		.ios-footer-note :global(svg) {
			color: var(--color-brass);
		}

		.ios-mine-btn {
			background: var(--color-brass);
			color: var(--color-cover-deep);
		}
	}

	/* Desktop — Overview and Chain sit side by side, and mined blocks become
	   a two-column card grid instead of one long stretched list. */
	@media (min-width: 1024px) {
		.ios-overview-chain-row {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 16px;
			align-items: start;
		}

		.ios-group {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 10px;
			background: transparent;
			border: none;
		}

		.ios-block-row {
			border-radius: 12px;
			border: 1px solid var(--color-rule);
			background: var(--color-page);
		}

		.ios-section-list .ios-separator {
			display: none;
		}
	}
</style>
