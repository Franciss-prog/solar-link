<script>
	// @ts-nocheck
	import ChevronLeft from 'lucide-svelte/icons/chevron-left';
	import Sun from 'lucide-svelte/icons/sun';
	import House from 'lucide-svelte/icons/house';
	import Wallet from 'lucide-svelte/icons/wallet';
	import CircleCheckBig from 'lucide-svelte/icons/circle-check-big';
	import { goto } from '$app/navigation';
	import { baseEnergyState, getNextEnergyState } from '$data/mockEnergy';
	import { walletCredits } from '$stores/simulation';
	import { logActivity } from '$stores/mobile';

	let energyState = $state({ ...baseEnergyState });
	let feedback = $state('');

	function formatCredits(value) {
		return value % 1 === 0 ? String(value) : value.toFixed(1);
	}

	function convertToCredits() {
		const amount = energyState.excessCredits;
		walletCredits.update((credits) => +(credits + amount).toFixed(1));
		logActivity(`You generated ${amount.toFixed(1)} credits today.`, 'generate');
		feedback = `+${amount.toFixed(1)} credits added to your wallet.`;
		energyState = getNextEnergyState(energyState);
		setTimeout(() => (feedback = ''), 3000);
	}
</script>

<!-- iOS-style page, same canvas as the home and marketplace screens -->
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
		<h1 class="ios-nav-title">Generate Credits</h1>
		<span class="ios-nav-spacer" aria-hidden="true"></span>
	</header>

	<!-- ── Excess energy hero card ── -->
	<section class="ios-section ios-section-first">
		<div class="ios-hero-card">
			<span class="ios-hero-watermark"><Sun size={130} strokeWidth={1.3} aria-hidden="true" /></span
			>
			<div class="ios-hero-top">
				<div>
					<div class="ios-hero-label">
						<Sun size={15} strokeWidth={2} />
						<span>Excess energy</span>
					</div>
					<div class="ios-hero-amount-row">
						<p class="ios-hero-amount">{formatCredits(energyState.excessCredits)}</p>
						<span class="ios-hero-trend">credits today</span>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- ── Today's breakdown — inset grouped list ── -->
	<section class="ios-section">
		<h2 class="ios-section-header">Today's Breakdown</h2>
		<div class="ios-group">
			<div class="ios-row">
				<span class="ios-detail-tile ios-detail-tile-gold" aria-hidden="true">
					<Sun size={16} strokeWidth={1.9} />
				</span>
				<span class="ios-row-label">Today's Production</span>
				<span class="ios-row-value">{energyState.solarGenerated} kWh</span>
			</div>
			<div class="ios-separator"></div>
			<div class="ios-row">
				<span class="ios-detail-tile ios-detail-tile-purple" aria-hidden="true">
					<House size={16} strokeWidth={1.9} />
				</span>
				<span class="ios-row-label">Household Usage</span>
				<span class="ios-row-value">{energyState.householdConsumed} kWh</span>
			</div>
			<div class="ios-separator"></div>
			<div class="ios-row">
				<span class="ios-detail-tile ios-detail-tile-purple" aria-hidden="true">
					<Wallet size={16} strokeWidth={1.9} />
				</span>
				<span class="ios-row-label">Wallet balance</span>
				<span class="ios-row-value">{formatCredits($walletCredits)}</span>
			</div>
		</div>
	</section>

	<!-- ── Convert CTA + feedback ── -->
	<section class="ios-section ios-section-last">
		<button type="button" onclick={convertToCredits} class="ios-convert-btn">
			Convert to Credits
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
	/* Standard iOS pushed-screen header: no profile, no large title — just
	   enough to get back to the home screen. */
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
	}

	/* ─── Excess energy hero card ────────────────────────────────────────────── */
	/* Same flat purple #534AB7 card as the home screen, with a sun watermark. */
	.ios-hero-card {
		position: relative;
		overflow: hidden;
		background: #534ab7;
		border-radius: 20px;
		padding: 20px;
		min-height: 152px;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.ios-hero-watermark {
		position: absolute;
		top: 24px;
		right: -10px;
		color: #ffffff;
		opacity: 0.07;
		transform: rotate(12deg);
		pointer-events: none;
		line-height: 0;
	}

	.ios-hero-top {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 12px;
	}

	.ios-hero-label {
		display: flex;
		align-items: center;
		gap: 6px;
		margin-bottom: 10px;
		font-size: 13px;
		font-weight: 400;
		color: #cecbf6;
	}

	.ios-hero-label :global(svg) {
		color: #ffffff;
		flex-shrink: 0;
	}

	.ios-hero-amount-row {
		display: flex;
		align-items: baseline;
		gap: 8px;
	}

	.ios-hero-amount {
		margin: 0;
		font-size: 50px;
		font-weight: 600;
		line-height: 1;
		letter-spacing: -0.02em;
		color: #ffffff;
		font-variant-numeric: tabular-nums;
	}

	.ios-hero-trend {
		display: flex;
		align-items: center;
		gap: 2px;
		font-size: 13px;
		font-weight: 400;
		color: #afa9ec;
		white-space: nowrap;
	}

	/* ─── Inset grouped list (UITableView .insetGrouped) ────────────────────── */
	.ios-group {
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		overflow: hidden;
	}

	/* Hairline separator — iOS uses 0.5px at display scale. Indented past the
	   leading 32px icon tile (14px row padding + 32px icon + 12px gap). */
	.ios-separator {
		height: 0.5px;
		background: var(--ios-separator);
		margin-left: 58px;
	}

	/* Row: icon + label + value */
	.ios-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 14px;
		min-height: 44px; /* iOS minimum touch target */
	}

	/* Primary label — iOS Body (17pt) */
	.ios-row-label {
		flex: 1;
		min-width: 0;
		font-size: 17px;
		font-weight: 400;
		color: var(--ios-label);
		line-height: 1.3;
	}

	/* Trailing value — tabular numerals, iOS Subhead */
	.ios-row-value {
		font-size: 15px;
		font-weight: 500;
		color: #3a3a3c;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		flex-shrink: 0;
	}

	/* 32px leading icon tiles — matches the marketplace member tiles */
	.ios-detail-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		flex-shrink: 0;
	}

	.ios-detail-tile-purple {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-detail-tile-gold {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	/* ─── Feedback banner — gold (credits gained, not an error) ─────────────── */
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

	/* ─── Convert CTA — full-width brand purple pill ────────────────────────── */
	.ios-convert-btn {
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

	.ios-convert-btn:active {
		opacity: 0.8;
		transform: scale(0.98);
		transition: none;
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-back-btn,
		.ios-convert-btn {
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
		}

		.ios-hero-card {
			background: var(--color-purple-accent);
		}

		.ios-detail-tile-purple {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-detail-tile-gold {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-row-label,
		.ios-row-value {
			color: var(--color-ink);
		}

		.ios-feedback {
			background: var(--color-brass);
			color: var(--color-cover-deep);
		}

		.ios-convert-btn {
			background: var(--color-purple-accent);
		}
	}

	/* Desktop — this is a single-flow detail screen (hero + breakdown +
	   CTA), so it stays a centered column rather than fanning into a grid,
	   just wider and with more breathing room. */
	@media (min-width: 1024px) {
		.ios-page {
			max-width: 640px;
			margin: 0 auto;
		}

		.ios-hero-card {
			min-height: 190px;
			padding: 28px;
		}

		.ios-hero-amount {
			font-size: 62px;
		}

		.ios-convert-btn {
			width: auto;
			min-width: 260px;
			margin: 0 auto;
			display: block;
		}
	}
</style>
