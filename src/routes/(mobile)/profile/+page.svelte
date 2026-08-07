<script>
	// @ts-nocheck
	import Sun from 'lucide-svelte/icons/sun';
	import Share2 from 'lucide-svelte/icons/share-2';
	import Leaf from 'lucide-svelte/icons/leaf';
	import Pencil from 'lucide-svelte/icons/pencil';
	import Bell from 'lucide-svelte/icons/bell';
	import LifeBuoy from 'lucide-svelte/icons/life-buoy';
	import LogOut from 'lucide-svelte/icons/log-out';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import { goto } from '$app/navigation';
	import { transactions, walletCredits } from '$stores/simulation';
	import { authSession, logout } from '$stores/auth';

	const ROLE_LABEL = {
		producer: 'Solar Producer',
		consumer: 'Community Consumer'
	};

	const user = $derived($authSession.user);

	// Lifetime figures are stable illustrative mock values, same convention
	// as the desktop /profile page — wallet-linked ones read live from the
	// store.
	const creditsGenerated = 245;
	const creditsShared = $derived(
		+(210 + $transactions.reduce((sum, tx) => sum + tx.credits, 0)).toFixed(1)
	);
	const renewableContribution = 96;

	const menuItems = [
		{ icon: Pencil, label: 'Edit Profile', hint: 'Name, area, and account type' },
		{ icon: Bell, label: 'Notification Settings', hint: 'Peak alerts and trade updates' },
		{ icon: LifeBuoy, label: 'Help & Support', hint: 'Guides and contact' }
	];

	function initials(name) {
		if (!name) return '?';
		return name
			.trim()
			.split(/\s+/)
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}

	function handleLogout() {
		logout();
		goto('/login');
	}
</script>

<!-- iOS-style page, same canvas as the home and hub screens -->
<div class="ios-page">
	<!-- ── Large Title navigation bar — no profile, no bell (the hero below
	     already shows the avatar) ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Your Account</span>
					<h1 class="ios-large-title">Profile</h1>
				</div>
			</div>
		</div>
	</header>

	{#if user}
		<!-- ── Profile hero — flat purple card ── -->
		<section class="ios-section">
			<div class="ios-hero-profile">
				<span class="ios-hero-watermark"
					><Leaf size={110} strokeWidth={1.3} aria-hidden="true" /></span
				>
				<div class="ios-profile-row">
					<div class="ios-avatar-lg" aria-hidden="true">{initials(user.name)}</div>
					<div class="ios-profile-id">
						<h2 class="ios-profile-name">{user.name}</h2>
						<span class="ios-role-chip">{ROLE_LABEL[user.role] ?? 'Solar Producer'}</span>
					</div>
				</div>
				<div class="ios-wallet-row">
					<div>
						<p class="ios-wallet-label">Wallet balance</p>
						<p class="ios-wallet-value">{$walletCredits.toFixed(1)} credits</p>
					</div>
					<span class="ios-wallet-chip">
						<Sun size={14} strokeWidth={2} aria-hidden="true" />
						Renewable
					</span>
				</div>
			</div>
		</section>

		<!-- ── Lifetime stats — overview card grid ── -->
		<section class="ios-section">
			<h2 class="ios-section-header">Lifetime Impact</h2>
			<div class="ios-overview-grid">
				<div class="ios-overview-card">
					<span class="ios-overview-icon ios-overview-icon-gold" aria-hidden="true">
						<Sun size={18} strokeWidth={1.9} />
					</span>
					<p class="ios-card-label">Credits Generated</p>
					<p class="ios-card-value">{creditsGenerated.toFixed(0)}</p>
				</div>
				<div class="ios-overview-card">
					<span class="ios-overview-icon ios-overview-icon-purple" aria-hidden="true">
						<Share2 size={18} strokeWidth={1.9} />
					</span>
					<p class="ios-card-label">Credits Shared</p>
					<p class="ios-card-value">{creditsShared.toFixed(0)}</p>
				</div>
				<div class="ios-overview-card ios-overview-span2">
					<span class="ios-overview-icon ios-overview-icon-gold" aria-hidden="true">
						<Leaf size={18} strokeWidth={1.9} />
					</span>
					<p class="ios-card-label">Renewable Contribution</p>
					<p class="ios-card-value">
						{renewableContribution}<span class="ios-card-unit">%</span>
					</p>
					<div class="ios-progress-track">
						<div
							class="ios-progress-fill"
							style="width: {renewableContribution}%"
							role="progressbar"
							aria-valuemin={0}
							aria-valuemax={100}
							aria-valuenow={renewableContribution}
						></div>
					</div>
				</div>
			</div>
		</section>

		<!-- ── Account — inset grouped settings list ── -->
		<section class="ios-section ios-section-last">
			<h2 class="ios-section-header">Account</h2>
			<div class="ios-group">
				{#each menuItems as item, i (item.label)}
					{#if i > 0}<div class="ios-separator"></div>{/if}
					<button type="button" class="ios-row ios-row-btn">
						<span class="ios-tile ios-tile-purple" aria-hidden="true">
							<item.icon size={16} strokeWidth={1.9} />
						</span>
						<span class="ios-row-label">
							<span class="ios-row-title">{item.label}</span>
							<span class="ios-row-hint">{item.hint}</span>
						</span>
						<ChevronRight size={16} strokeWidth={2} class="ios-row-chevron" />
					</button>
				{/each}
				<div class="ios-separator"></div>
				<button type="button" onclick={handleLogout} class="ios-row ios-row-btn ios-row-danger">
					<span class="ios-tile ios-tile-danger" aria-hidden="true">
						<LogOut size={16} strokeWidth={1.9} />
					</span>
					<span class="ios-row-label">
						<span class="ios-row-title">Log Out</span>
					</span>
				</button>
			</div>
			<p class="ios-footer-note">Settings are illustrative — this is a frontend simulation.</p>
		</section>
	{:else}
		<!-- ── Not signed in — empty state ── -->
		<section class="ios-section ios-section-auth">
			<div class="ios-empty-card">
				<div class="ios-empty-tile" aria-hidden="true">
					<LifeBuoy size={22} strokeWidth={1.8} />
				</div>
				<h2 class="ios-empty-title">You're not signed in</h2>
				<p class="ios-empty-text">
					Log in to this demo session to see your profile and energy credits.
				</p>
				<button type="button" onclick={() => goto('/login')} class="ios-login-btn"> Log In </button>
			</div>
		</section>
	{/if}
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
		/* Override app.css's global h1 display-face rule — iOS chrome is system font. */
		font-family: inherit;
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

	.ios-section-auth {
		margin-top: 40px;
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

	/* ─── Profile hero — flat purple card ───────────────────────────────────── */
	.ios-hero-profile {
		position: relative;
		overflow: hidden;
		background: #534ab7;
		border-radius: 20px;
		padding: 20px;
	}

	.ios-hero-watermark {
		position: absolute;
		top: 20px;
		right: -6px;
		color: #ffffff;
		opacity: 0.07;
		transform: rotate(12deg);
		pointer-events: none;
		line-height: 0;
	}

	.ios-profile-row {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.ios-avatar-lg {
		display: grid;
		place-items: center;
		width: 64px;
		height: 64px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.16);
		border: 1.5px solid rgba(255, 255, 255, 0.35);
		color: #ffffff;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: 0.02em;
		flex-shrink: 0;
	}

	.ios-profile-id {
		min-width: 0;
	}

	.ios-profile-name {
		/* Keep the hero name in the system face, not the global h2 display rule. */
		font-family: inherit;
		margin: 0;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.2;
		color: #ffffff;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ios-role-chip {
		display: inline-block;
		margin-top: 6px;
		border-radius: 999px;
		background: var(--ios-yellow);
		border: none;
		color: #170a38;
		padding: 3px 10px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.02em;
	}

	.ios-wallet-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		/* The hero's hairline divider was removed, so the wallet row carries
		   its own breathing room below the name/role block. */
		margin-top: 18px;
	}

	.ios-wallet-label {
		margin: 0;
		font-size: 12px;
		color: #cecbf6;
	}

	.ios-wallet-value {
		margin: 2px 0 0;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: #ffffff;
		font-variant-numeric: tabular-nums;
	}

	.ios-wallet-chip {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.14);
		color: #ffffff;
		padding: 5px 10px;
		font-size: 11px;
		font-weight: 600;
		flex-shrink: 0;
	}

	/* ─── Lifetime stats — overview grid ────────────────────────────────────── */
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

	.ios-progress-track {
		margin-top: 12px;
		height: 5px;
		background: rgba(120, 120, 128, 0.16);
		border-radius: 999px;
		overflow: hidden;
	}

	.ios-progress-fill {
		height: 100%;
		border-radius: 999px;
		background: var(--ios-yellow);
		transition: width 700ms ease-out;
	}

	/* ─── Account — inset grouped settings list ─────────────────────────────── */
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
		width: 100%;
		padding: 12px 14px;
		min-height: 44px; /* iOS minimum touch target */
		text-align: left;
	}

	.ios-row-btn {
		border: none;
		background: none;
		font-family: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: opacity 100ms ease-out;
	}

	.ios-row-btn:active {
		opacity: 0.6;
		transition: none;
	}

	.ios-row-label {
		flex: 1;
		min-width: 0;
	}

	.ios-row-title {
		display: block;
		font-size: 17px;
		font-weight: 400;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-row-hint {
		display: block;
		margin-top: 1px;
		font-size: 13px;
		color: var(--ios-label-secondary);
		line-height: 1.3;
	}

	/* Chevron is passed to the icon component, so it lands on the inner SVG. */
	.ios-row-btn :global(svg.ios-row-chevron) {
		flex-shrink: 0;
		color: var(--ios-label-tertiary);
	}

	.ios-row-danger .ios-row-title {
		color: #b3261e;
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

	.ios-tile-danger {
		background: rgba(179, 38, 30, 0.1);
		color: #b3261e;
	}

	.ios-footer-note {
		margin: 10px 8px 0;
		font-size: 12px;
		line-height: 1.4;
		color: var(--ios-label-tertiary);
	}

	/* ─── Not signed in — empty state ───────────────────────────────────────── */
	.ios-empty-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		background: #f2f2f7;
		border-radius: var(--ios-card-radius);
		border: none;
		padding: 32px 24px;
	}

	.ios-empty-tile {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: var(--ios-icon-radius);
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-empty-title {
		font-family: inherit;
		margin: 14px 0 0;
		font-size: 18px;
		font-weight: 600;
		color: var(--ios-label);
		line-height: 1.3;
	}

	.ios-empty-text {
		margin: 6px 0 0;
		max-width: 260px;
		font-size: 14px;
		line-height: 1.45;
		color: var(--ios-label-secondary);
	}

	.ios-login-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		max-width: 280px;
		margin-top: 20px;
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

	.ios-login-btn:active {
		opacity: 0.8;
		transform: scale(0.98);
		transition: none;
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-progress-fill,
		.ios-row-btn,
		.ios-login-btn {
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

		.ios-hero-profile {
			background: var(--color-purple-accent);
		}

		.ios-overview-card,
		.ios-group,
		.ios-empty-card {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-overview-icon-gold {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-overview-icon-purple,
		.ios-tile-purple {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-tile-danger {
			background: var(--color-page-muted);
			color: var(--color-danger);
		}

		.ios-card-label,
		.ios-row-hint,
		.ios-footer-note {
			color: var(--color-ink-soft);
		}

		.ios-card-value,
		.ios-row-title,
		.ios-empty-title {
			color: var(--color-ink);
		}

		.ios-progress-fill {
			background: var(--color-brass);
		}

		.ios-login-btn {
			background: var(--color-brass);
			color: var(--color-cover-deep);
		}

		.ios-empty-text {
			color: var(--color-ink-soft);
		}
	}

	/* Desktop — three-up lifetime stats, and settings rows become a
	   two-column grid instead of one long stretched list. */
	@media (min-width: 1024px) {
		.ios-hero-profile {
			padding: 28px;
		}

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

		.ios-row-danger {
			grid-column: 1 / -1;
		}

		.ios-separator {
			display: none;
		}
	}
</style>
