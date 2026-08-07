<script>
	// @ts-nocheck
	import ChevronLeft from 'lucide-svelte/icons/chevron-left';
	import ArrowLeftRight from 'lucide-svelte/icons/arrow-left-right';
	import House from 'lucide-svelte/icons/house';
	import School from 'lucide-svelte/icons/school';
	import Store from 'lucide-svelte/icons/store';
	import Building2 from 'lucide-svelte/icons/building-2';
	import Users from 'lucide-svelte/icons/users';
	import Wallet from 'lucide-svelte/icons/wallet';
	import Zap from 'lucide-svelte/icons/zap';
	import Coins from 'lucide-svelte/icons/coins';
	import ShieldCheck from 'lucide-svelte/icons/shield-check';
	import Check from 'lucide-svelte/icons/check';
	import Loader from 'lucide-svelte/icons/loader';
	import SearchX from 'lucide-svelte/icons/search-x';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { communityMembers, walletCredits, allocateToMember } from '$stores/simulation';
	import { logActivity, lastTransfer } from '$stores/mobile';

	const TYPE_ICON = {
		household: House,
		school: School,
		business: Store,
		barangay: Building2,
		boarding_house: Users
	};

	const VERIFICATION_STEPS = [
		'Credit Ownership Verified',
		'Sender Verified',
		'Receiver Verified',
		'Credits Available',
		'Contract Executed'
	];

	const recipient = $derived(
		$communityMembers.find((member) => member.slug === page.params.slug) ?? null
	);
	const credits = $derived(+(page.url.searchParams.get('credits') ?? 5));

	const creditsLabel = $derived(credits % 1 === 0 ? String(credits) : credits.toFixed(1));

	let status = $state('pending'); // 'pending' | 'executing' | 'failed'
	let stepIndex = $state(0);
	let error = $state('');

	// Lock background scroll while the execution modal is up; restore on
	// completion, failure, or unmount.
	$effect(() => {
		if (status !== 'executing') return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	});

	function confirmTransfer() {
		if (status === 'executing' || !recipient) return;
		if (credits > $walletCredits) {
			error = `Not enough wallet credits to transfer ${credits}.`;
			return;
		}

		error = '';
		status = 'executing';
		stepIndex = 0;

		const interval = setInterval(() => {
			stepIndex += 1;
			if (stepIndex < VERIFICATION_STEPS.length) return;

			clearInterval(interval);
			const result = allocateToMember(recipient.slug, credits);
			if (!result.ok) {
				status = 'failed';
				error = result.reason ?? 'Transfer failed.';
				return;
			}

			logActivity(`Allocated ${credits} credits to ${recipient.name}.`, 'transfer');
			lastTransfer.set({
				sender: 'You',
				receiver: recipient.name,
				credits,
				hash: result.block.hash,
				timestamp: result.block.timestamp
			});
			goto('/transaction-success');
		}, 280);
	}
</script>

<!-- iOS-style page, same canvas as the home and marketplace screens -->
<div class="ios-page">
	<!-- ── Compact nav — back chevron + title, no profile ── -->
	<header class="ios-nav-bar-compact">
		<button
			type="button"
			aria-label="Back to marketplace"
			class="ios-back-btn"
			onclick={() => goto('/marketplace')}
		>
			<ChevronLeft size={22} strokeWidth={2.2} />
		</button>
		<h1 class="ios-nav-title">Transfer Credits</h1>
		<span class="ios-nav-spacer" aria-hidden="true"></span>
	</header>

	{#if !recipient}
		<section class="ios-section ios-section-first">
			<div class="ios-empty">
				<SearchX size={26} strokeWidth={1.6} />
				<span>Couldn't find that community member. Head back to the Marketplace and try again.</span
				>
			</div>
		</section>
	{:else}
		{@const TypeIcon = TYPE_ICON[recipient.type] ?? House}

		<!-- ── Outgoing transfer hero card ── -->
		<section class="ios-section ios-section-first">
			<div class="ios-hero-card">
				<span class="ios-hero-watermark"
					><ArrowLeftRight size={130} strokeWidth={1.3} aria-hidden="true" /></span
				>
				<div class="ios-hero-top">
					<div>
						<div class="ios-hero-label">
							<ArrowLeftRight size={15} strokeWidth={2} />
							<span>You're sending</span>
						</div>
						<div class="ios-hero-amount-row">
							<p class="ios-hero-amount">{creditsLabel}</p>
							<span class="ios-hero-trend">credits</span>
						</div>
						<p class="ios-hero-to">to {recipient.name}</p>
					</div>
				</div>
			</div>
		</section>

		<!-- ── Recipient — inset grouped row ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Recipient</h2>
			<div class="ios-group">
				<div class="ios-row">
					<span class="ios-member-tile" aria-hidden="true">
						<TypeIcon size={16} strokeWidth={1.9} />
					</span>
					<div class="ios-member-info">
						<p class="ios-member-name">{recipient.name}</p>
						<p class="ios-member-sub">{recipient.area}</p>
					</div>
				</div>
			</div>
		</section>

		<!-- ── Transfer details — inset grouped list ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Transfer Details</h2>
			<div class="ios-group">
				<div class="ios-row">
					<span class="ios-detail-tile ios-detail-tile-purple" aria-hidden="true">
						<Wallet size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Wallet balance</span>
					<span class="ios-row-value">{$walletCredits.toFixed(1)}</span>
				</div>
				<div class="ios-separator"></div>
				<div class="ios-row">
					<span class="ios-detail-tile ios-detail-tile-gold" aria-hidden="true">
						<Zap size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Credits</span>
					<span class="ios-row-value ios-row-value-strong">{creditsLabel}</span>
				</div>
				<div class="ios-separator"></div>
				<div class="ios-row">
					<span class="ios-detail-tile ios-detail-tile-purple" aria-hidden="true">
						<Coins size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Fee</span>
					<span class="ios-row-value">0</span>
				</div>
				<div class="ios-separator"></div>
				<div class="ios-row">
					<span class="ios-detail-tile ios-detail-tile-purple" aria-hidden="true">
						<ShieldCheck size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">Blockchain status</span>
					{#if status === 'executing'}
						<span class="ios-status-pending">
							<span class="live-dot"></span> Pending
						</span>
					{:else}
						<span class="ios-row-value ios-row-value-muted">Awaiting Confirmation</span>
					{/if}
				</div>
			</div>
		</section>

		{#if error}
			<section class="ios-section">
				<p class="ios-feedback-error">{error}</p>
			</section>
		{/if}

		<!-- ── Confirm CTA ── -->
		<section class="ios-section ios-section-last">
			<button
				type="button"
				onclick={confirmTransfer}
				disabled={status === 'executing'}
				class="ios-confirm-btn"
			>
				{status === 'executing' ? 'Confirming…' : 'Confirm Transfer'}
			</button>
		</section>
	{/if}

	{#if status === 'executing'}
		<!-- ── Executing smart contract modal ── -->
		<div
			class="ios-modal-backdrop"
			role="dialog"
			aria-modal="true"
			aria-label="Executing smart contract"
		>
			<div class="ios-modal">
				<span class="ios-modal-spinner" aria-hidden="true">
					<Loader size={26} strokeWidth={2} />
				</span>
				<h2 class="ios-modal-title">Executing Smart Contract</h2>
				<p class="ios-modal-subtitle">Verifying and finalizing your transfer…</p>
				<div class="ios-modal-steps">
					{#each VERIFICATION_STEPS as step, i (step)}
						{@const done = i < stepIndex}
						{@const current = i === stepIndex}
						<div class="ios-modal-step">
							<span
								class="ios-modal-step-tile"
								class:ios-modal-step-tile-done={done}
								class:ios-modal-step-tile-current={current}
								aria-hidden="true"
							>
								{#if done}<Check size={14} strokeWidth={3} />
								{:else if current}<span class="ios-modal-step-pulse"></span>
								{:else}{i + 1}{/if}
							</span>
							<span
								class="ios-modal-step-label"
								class:ios-modal-step-label-done={done}
								class:ios-modal-step-label-current={current}
							>
								{step}
							</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
	{/if}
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
	   enough to get back to the marketplace. */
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

	/* Back button — same white circle treatment as the notification button */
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

	.ios-section-last {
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

	/* ─── Outgoing transfer hero card ────────────────────────────────────────── */
	/* Same flat purple #534AB7 card as the home screen, with an arrows
	   watermark and the recipient's name in the light-lavender caption. */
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

	.ios-hero-to {
		margin: 6px 0 0;
		font-size: 13px;
		font-weight: 400;
		color: #cecbf6;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 240px;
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

	.ios-row-value-strong {
		color: var(--ios-label);
		font-weight: 600;
	}

	.ios-row-value-muted {
		color: var(--ios-label-secondary);
		font-weight: 400;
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

	/* Recipient row — member tile left, name + area */
	.ios-member-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
		flex-shrink: 0;
	}

	.ios-member-info {
		flex: 1;
		min-width: 0;
	}

	.ios-member-name {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-member-sub {
		margin: 1px 0 0;
		font-size: 13px;
		color: var(--ios-label-secondary);
		line-height: 1.3;
	}

	/* Pending blockchain status chip */
	.ios-status-pending {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 15px;
		font-weight: 500;
		color: var(--ios-purple);
		white-space: nowrap;
		flex-shrink: 0;
	}

	/* ─── Executing smart contract modal ─────────────────────────────────────── */
	/* Centered card over a dimmed, slightly blurred backdrop (iOS alert-style).
	   Non-dismissible: the transfer is short-lived and auto-redirects on
	   completion, and closes itself if verification fails. */
	.ios-modal-backdrop {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 28px 24px;
		background: rgba(0, 0, 0, 0.45);
		backdrop-filter: blur(4px);
		-webkit-backdrop-filter: blur(4px);
		animation: ios-backdrop-in 160ms ease-out;
	}

	.ios-modal {
		width: 100%;
		max-width: 330px;
		background: #ffffff;
		border-radius: 16px;
		padding: 28px 24px 24px;
		box-shadow: 0 24px 48px rgba(0, 0, 0, 0.35);
		text-align: center;
		animation: ios-modal-in 240ms cubic-bezier(0.32, 0.72, 0, 1);
	}

	.ios-modal-spinner {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		margin: 0 auto 16px;
		border-radius: 50%;
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
		animation: ios-spin 900ms linear infinite;
	}

	.ios-modal-title {
		margin: 0;
		font-size: 19px;
		font-weight: 700;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-modal-subtitle {
		margin: 4px 0 20px;
		font-size: 14px;
		color: var(--ios-label-secondary);
		line-height: 1.4;
	}

	.ios-modal-steps {
		display: flex;
		flex-direction: column;
		gap: 4px;
		text-align: left;
	}

	.ios-modal-step {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 12px;
		border-radius: 10px;
	}

	/* Round step indicator: gray with the number while pending, purple pulse
	   while in progress, gold with a check once completed (gold = executed,
	   never green). */
	.ios-modal-step-tile {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: #e5e5ea;
		color: #8e8e93;
		font-size: 13px;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		flex-shrink: 0;
		transition:
			background 150ms ease-out,
			color 150ms ease-out;
	}

	.ios-modal-step-tile-done {
		background: var(--ios-yellow);
		color: #170a38;
	}

	.ios-modal-step-tile-current {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-modal-step-pulse {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: currentColor;
		animation: ios-pulse 900ms ease-in-out infinite;
	}

	.ios-modal-step-label {
		font-size: 15px;
		font-weight: 400;
		color: var(--ios-label-secondary);
		line-height: 1.35;
	}

	.ios-modal-step-label-done {
		color: var(--ios-label);
		font-weight: 500;
	}

	.ios-modal-step-label-current {
		color: var(--ios-purple);
		font-weight: 500;
	}

	@keyframes ios-backdrop-in {
		from {
			opacity: 0;
		}

		to {
			opacity: 1;
		}
	}

	@keyframes ios-modal-in {
		from {
			opacity: 0;
			transform: scale(1.1) translateY(8px);
		}

		to {
			opacity: 1;
			transform: scale(1) translateY(0);
		}
	}

	@keyframes ios-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes ios-pulse {
		0%,
		100% {
			opacity: 0.35;
			transform: scale(0.9);
		}

		50% {
			opacity: 1;
			transform: scale(1);
		}
	}

	/* ─── Error banner — iOS system red ─────────────────────────────────────── */
	.ios-feedback-error {
		border-radius: 12px;
		background: rgba(255, 59, 48, 0.12);
		color: #d70015;
		padding: 11px 14px;
		font-size: 14px;
		font-weight: 500;
	}

	/* ─── Confirm CTA ───────────────────────────────────────────────────────── */
	.ios-confirm-btn {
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

	.ios-confirm-btn:active {
		opacity: 0.8;
		transform: scale(0.98);
		transition: none;
	}

	.ios-confirm-btn:disabled {
		opacity: 0.45;
	}

	/* ─── Empty state ───────────────────────────────────────────────────────── */
	.ios-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		padding: 36px 0;
		color: var(--ios-label-secondary);
		font-size: 15px;
		text-align: center;
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-back-btn,
		.ios-confirm-btn,
		.ios-modal-step-tile {
			transition: none;
		}

		.ios-modal-backdrop,
		.ios-modal,
		.ios-modal-spinner,
		.ios-modal-step-pulse {
			animation: none;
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

		.ios-member-tile,
		.ios-detail-tile-purple {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-detail-tile-gold {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-row-label,
		.ios-member-name,
		.ios-row-value,
		.ios-row-value-strong {
			color: var(--color-ink);
		}

		.ios-row-value-muted,
		.ios-member-sub,
		.ios-empty {
			color: var(--color-ink-soft);
		}

		.ios-status-pending {
			color: var(--color-purple-accent);
		}

		.ios-modal {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-modal-title {
			color: var(--color-ink);
		}

		.ios-modal-subtitle {
			color: var(--color-ink-soft);
		}

		.ios-modal-spinner {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-modal-step-tile {
			background: var(--color-page-muted);
			border: 1px solid var(--color-rule);
			color: var(--color-ink-soft);
		}

		.ios-modal-step-tile-done {
			background: var(--color-brass);
			color: var(--color-cover-deep);
			border-color: var(--color-brass);
		}

		.ios-modal-step-tile-current {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-modal-step-label-done {
			color: var(--color-ink);
		}

		.ios-modal-step-label-current {
			color: var(--color-purple-accent);
		}

		.ios-confirm-btn {
			background: var(--color-purple-accent);
		}
	}

	/* Desktop — centered detail column, wider hero, roomier CTA. */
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

		.ios-confirm-btn {
			width: auto;
			min-width: 260px;
			margin: 0 auto;
			display: block;
		}
	}
</style>
