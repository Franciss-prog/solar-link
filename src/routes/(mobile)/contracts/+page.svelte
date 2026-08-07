<script>
	// @ts-nocheck
	import { onMount } from 'svelte';
	import FileCheck2 from 'lucide-svelte/icons/file-check-2';
	import Check from 'lucide-svelte/icons/check';
	import Clock from 'lucide-svelte/icons/clock';
	import ArrowRight from 'lucide-svelte/icons/arrow-right';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { seedContracts } from '$data/mockTransactions';

	const TX_HUB = [
		{ label: 'History', href: '/transactions' },
		{ label: 'Ledger', href: '/ledger' },
		{ label: 'Contracts', href: '/contracts' }
	];

	const sealedStatuses = ['Confirmed', 'Executed'];

	const verificationSteps = [
		{ label: 'Credit Ownership Verified', threshold: 20 },
		{ label: 'Sender Verified', threshold: 40 },
		{ label: 'Receiver Verified', threshold: 60 },
		{ label: 'Credits Available', threshold: 80 },
		{ label: 'Contract Executed', threshold: 100 }
	];

	let contracts = $state(seedContracts.map((contract) => ({ ...contract })));

	const activeContract = $derived(
		contracts.find((contract) => contract.status === 'Pending') ?? contracts[0]
	);

	function isSealed(status) {
		return sealedStatuses.includes(status);
	}

	onMount(() => {
		const interval = setInterval(() => {
			contracts = contracts.map((contract) => {
				if (contract.status !== 'Pending') return contract;
				const nextProgress = Math.min(100, contract.progress + Math.floor(Math.random() * 18 + 6));
				return {
					...contract,
					progress: nextProgress,
					status: nextProgress >= 100 ? 'Confirmed' : 'Pending'
				};
			});
		}, 5000);

		return () => clearInterval(interval);
	});
</script>

<!-- iOS-style page, same canvas as the home and marketplace screens -->
<div class="ios-page">
	<!-- ── Large Title navigation bar — no profile, no bell ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Smart Contracts</span>
					<h1 class="ios-large-title">Contracts</h1>
				</div>
			</div>
		</div>
	</header>

	<!-- ── Hub segmented control (History / Ledger / Contracts) ── -->
	<SegmentedTabs items={TX_HUB} />

	{#if activeContract}
		<!-- ── Executing contract — purple hero card ── -->
		<section class="ios-section">
			<div class="ios-hero-contract">
				<span class="ios-hero-watermark"
					><FileCheck2 size={120} strokeWidth={1.3} aria-hidden="true" /></span
				>
				<div class="ios-hero-label">
					<FileCheck2 size={15} strokeWidth={2} />
					<span>Executing Smart Contract</span>
				</div>
				<p class="ios-hero-id">{activeContract.id}</p>
				<p class="ios-contract-parties">{activeContract.parties}</p>
				<div class="ios-hero-progress">
					<div class="ios-hero-track">
						<div class="ios-hero-fill" style="width: {activeContract.progress}%"></div>
					</div>
					<span class="ios-hero-pct">{activeContract.progress}%</span>
				</div>
			</div>
		</section>

		<!-- ── Verification steps — inset grouped list ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Verification</h2>
			<div class="ios-group">
				{#each verificationSteps as step, i (step.label)}
					{@const done = activeContract.progress >= step.threshold}
					{#if i > 0}<div class="ios-separator"></div>{/if}
					<div class="ios-row">
						<span class="ios-step-tile" class:ios-step-tile-done={done} aria-hidden="true">
							{#if done}<Check size={14} strokeWidth={3} />{:else}{i + 1}{/if}
						</span>
						<span class="ios-row-label" class:ios-step-done={done}>{step.label}</span>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	<!-- ── Contracts — inset grouped list ── -->
	<section class="ios-section {activeContract ? '' : 'ios-section-first'}">
		<h2 class="ios-section-header">Contracts ({contracts.length})</h2>
		<div class="ios-group">
			{#each contracts as contract, i (contract.id)}
				{@const sealed = isSealed(contract.status)}
				{#if i > 0}<div class="ios-separator"></div>{/if}
				<div class="ios-contract-row">
					<span
						class="ios-contract-tile"
						class:ios-contract-tile-sealed={sealed}
						class:ios-contract-tile-pending={!sealed}
						aria-hidden="true"
					>
						{#if sealed}
							<Check size={16} strokeWidth={2.4} />
						{:else}
							<Clock size={16} strokeWidth={1.9} />
						{/if}
					</span>
					<div class="ios-contract-info">
						<div class="ios-contract-head">
							<p class="ios-contract-name">{contract.parties}</p>
							<span class="ios-status-chip" class:ios-status-chip-sealed={sealed}>
								{contract.status}
							</span>
						</div>
						<p class="ios-contract-id">{contract.id}</p>
						<div class="ios-progress-track">
							<div
								class="ios-progress-fill"
								class:ios-progress-fill-sealed={sealed}
								style="width: {contract.progress}%"
								role="progressbar"
								aria-valuemin={0}
								aria-valuemax={100}
								aria-valuenow={contract.progress}
							></div>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</section>

	<!-- ── Contract flow stepper ── -->
	<section class="ios-section ios-section-last">
		<h2 class="ios-section-header">Contract Flow</h2>
		<div class="ios-flow-card">
			<span class="ios-flow-step">Initiate</span>
			<ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
			<span class="ios-flow-step">Validate</span>
			<ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
			<span class="ios-flow-step">Execute</span>
			<ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
			<span class="ios-flow-step ios-flow-step-active">Confirmed</span>
		</div>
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
		--ios-hairline: rgba(60, 60, 67, 0.08);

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

	.ios-section-first {
		margin-top: 20px;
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

	/* ─── Executing contract — purple hero card ─────────────────────────────── */
	/* Same flat purple #534AB7 card as the home screen, with a check-document
	   watermark and the contract's id/parties in light-lavender captions. */
	.ios-hero-contract {
		position: relative;
		overflow: hidden;
		background: #534ab7;
		border-radius: 20px;
		padding: 20px;
		min-height: 170px;
		box-shadow: 0 10px 24px rgba(83, 74, 183, 0.28);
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

	/* Contract id on the purple hero — light lavender, matches the label */
	.ios-hero-id {
		margin: 10px 0 0;
		font-size: 13px;
		letter-spacing: 0.02em;
		color: #afa9ec;
		font-family: 'Fragment Mono', ui-monospace, monospace;
	}

	.ios-contract-parties {
		margin: 4px 0 0;
		font-size: 17px;
		font-weight: 600;
		line-height: 1.35;
		color: #ffffff;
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

	/* Verification step tiles — gray number → gold check when complete */
	.ios-step-tile {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: rgba(120, 120, 128, 0.16);
		color: #8e8e93;
		font-size: 13px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
		transition:
			background 150ms ease-out,
			color 150ms ease-out;
	}

	.ios-step-tile-done {
		background: var(--ios-yellow);
		color: #170a38;
	}

	.ios-step-done {
		color: var(--ios-label);
		font-weight: 500;
	}

	/* ─── Contract rows ─────────────────────────────────────────────────────── */
	.ios-contract-row {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 14px;
	}

	.ios-contract-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		flex-shrink: 0;
		margin-top: 2px;
	}

	.ios-contract-tile-sealed {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	.ios-contract-tile-pending {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-contract-info {
		flex: 1;
		min-width: 0;
	}

	.ios-contract-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px;
	}

	.ios-contract-name {
		margin: 0;
		font-size: 15px;
		font-weight: 500;
		color: var(--ios-label);
		line-height: 1.35;
	}

	.ios-status-chip {
		flex-shrink: 0;
		border-radius: 999px;
		padding: 3px 9px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.02em;
		text-transform: uppercase;
	}

	/* Gold = executed/confirmed; purple = pending in progress */
	.ios-status-chip-sealed {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	.ios-status-chip:not(.ios-status-chip-sealed) {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-contract-id {
		margin: 3px 0 0;
		font-size: 12px;
		color: var(--ios-label-secondary);
		font-family: 'Fragment Mono', ui-monospace, monospace;
	}

	.ios-progress-track {
		margin-top: 8px;
		height: 5px;
		background: rgba(120, 120, 128, 0.16);
		border-radius: 999px;
		overflow: hidden;
	}

	.ios-progress-fill {
		height: 100%;
		border-radius: 999px;
		/* Transition lives here (not inline) so reduced-motion can disable it. */
		transition: width 700ms ease-out;
	}

	.ios-progress-fill-sealed {
		background: var(--ios-yellow);
	}

	.ios-progress-fill:not(.ios-progress-fill-sealed) {
		background: var(--ios-purple);
	}

	/* ─── Contract flow stepper ─────────────────────────────────────────────── */
	.ios-flow-card {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		background: #ffffff;
		border: 0.5px solid var(--ios-hairline);
		border-radius: 14px;
		padding: 14px;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
	}

	.ios-flow-step {
		border-radius: 9px;
		background: var(--ios-fill);
		color: var(--ios-label);
		padding: 7px 12px;
		font-size: 12px;
		font-weight: 500;
	}

	.ios-flow-step-active {
		background: var(--ios-yellow);
		color: #170a38;
		font-weight: 600;
	}

	.ios-flow-card :global(svg) {
		color: var(--ios-label-tertiary);
		flex-shrink: 0;
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-step-tile,
		.ios-progress-fill,
		.ios-hero-fill {
			transition: none;
		}

		.ios-hero-contract {
			box-shadow: none;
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

		.ios-hero-contract {
			background: var(--color-purple-accent);
		}

		.ios-group {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-step-tile {
			background: var(--color-page-muted);
			border: 1px solid var(--color-rule);
			color: var(--color-ink-soft);
		}

		.ios-step-tile-done {
			background: var(--color-brass);
			color: var(--color-cover-deep);
			border-color: var(--color-brass);
		}

		.ios-contract-tile-sealed {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-contract-tile-pending {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-row-label,
		.ios-step-done,
		.ios-contract-name {
			color: var(--color-ink);
		}

		.ios-contract-id {
			color: var(--color-ink-soft);
		}

		.ios-status-chip-sealed {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-status-chip:not(.ios-status-chip-sealed) {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-progress-fill-sealed {
			background: var(--color-brass);
		}

		.ios-progress-fill:not(.ios-progress-fill-sealed) {
			background: var(--color-purple-accent);
		}

		.ios-flow-card {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
			box-shadow: none;
		}

		.ios-flow-step {
			background: var(--color-page-muted);
			color: var(--color-ink);
		}

		.ios-flow-step-active {
			background: var(--color-brass);
			color: var(--color-cover-deep);
		}

		.ios-flow-card :global(svg) {
			color: var(--color-ink-soft);
		}
	}

	/* Desktop — the hero contract card gets more room, and the sealed/pending
	   contract list becomes a two-column card grid. */
	@media (min-width: 1024px) {
		.ios-hero-contract {
			padding: 28px;
			min-height: 200px;
		}

		.ios-contract-parties {
			font-size: 20px;
		}

		.ios-group:has(.ios-contract-row) {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 10px;
			background: transparent;
			border: none;
		}

		.ios-contract-row {
			border-radius: 12px;
			border: 1px solid var(--color-rule);
			background: var(--color-page);
		}

		.ios-group:has(.ios-contract-row) .ios-separator {
			display: none;
		}
	}
</style>
