<script>
	// @ts-nocheck
	import Bell from 'lucide-svelte/icons/bell';
	import Search from 'lucide-svelte/icons/search';
	import SearchX from 'lucide-svelte/icons/search-x';
	import SlidersHorizontal from 'lucide-svelte/icons/sliders-horizontal';
	import Check from 'lucide-svelte/icons/check';
	import House from 'lucide-svelte/icons/house';
	import School from 'lucide-svelte/icons/school';
	import Store from 'lucide-svelte/icons/store';
	import Building2 from 'lucide-svelte/icons/building-2';
	import Users from 'lucide-svelte/icons/users';
	import { goto } from '$app/navigation';
	import { walletCredits, communityMembers } from '$stores/simulation';
	import { authSession } from '$stores/auth';

	const TYPE_ICON = {
		household: House,
		school: School,
		business: Store,
		barangay: Building2,
		boarding_house: Users
	};

	function hashDistance(slug) {
		let hash = 0;
		for (const char of slug) hash += char.charCodeAt(0);
		return 150 + ((hash * 37) % 650);
	}

	function needsFor(member) {
		return Math.max(1, Math.min(10, Math.round(8 - member.walletCredits)));
	}

	function demandLevel(needs) {
		if (needs >= 6) return 'HIGH';
		if (needs >= 3) return 'MEDIUM';
		return 'LOW';
	}

	const greetingName = $derived($authSession.user?.name ?? 'Guest');

	function initialsOf(name) {
		const parts = name.trim().split(/\s+/).filter(Boolean);
		const first = parts[0]?.[0] ?? 'G';
		const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
		return (first + last).toUpperCase();
	}

	let query = $state('');
	let activeFilter = $state('nearest');
	let feedback = $state('');
	let filtersOpen = $state(false);

	const filters = [
		{ id: 'nearest', label: 'Nearest' },
		{ id: 'most-needed', label: 'Most Needed' },
		{ id: 'businesses', label: 'Businesses' },
		{ id: 'schools', label: 'Schools' }
	];

	const rows = $derived(
		$communityMembers.map((member) => ({
			...member,
			distanceM: hashDistance(member.slug),
			needs: needsFor(member)
		}))
	);

	const filteredRows = $derived(
		rows
			.filter((row) => row.name.toLowerCase().includes(query.trim().toLowerCase()))
			.filter((row) => {
				if (activeFilter === 'businesses') return row.type === 'business';
				if (activeFilter === 'schools') return row.type === 'school';
				return true;
			})
			.sort((a, b) => {
				if (activeFilter === 'most-needed') return b.needs - a.needs;
				return a.distanceM - b.distanceM;
			})
	);

	function allocate(member) {
		if ($walletCredits < member.needs) {
			feedback = `Not enough credits to allocate ${member.needs} to ${member.name}.`;
			setTimeout(() => (feedback = ''), 3000);
			return;
		}

		goto(`/transfer/${member.slug}?credits=${member.needs}`);
	}
</script>

<!-- iOS-style page, same canvas as the home screen -->
<div class="ios-page">
	<!-- ── Large Title navigation bar ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-avatar" aria-hidden="true">{initialsOf(greetingName)}</div>
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Community Market</span>
					<h1 class="ios-large-title">Marketplace</h1>
				</div>
			</div>
			<button type="button" aria-label="Notifications" class="ios-notif-btn">
				<Bell size={22} strokeWidth={2.4} />
			</button>
		</div>
	</header>

	<!-- ── Search + minimal filter ── -->
	<section class="ios-section ios-section-first">
		<div class="ios-search-row">
			<label class="ios-search-field">
				<Search size={17} strokeWidth={1.8} aria-hidden="true" />
				<input
					type="search"
					bind:value={query}
					placeholder="Search members…"
					class="ios-search-input"
				/>
			</label>
			<button
				type="button"
				class="ios-filter-btn"
				class:ios-filter-btn-active={filtersOpen}
				aria-label="Filter members"
				aria-expanded={filtersOpen}
				onclick={() => (filtersOpen = !filtersOpen)}
			>
				<SlidersHorizontal size={18} strokeWidth={1.9} />
			</button>
		</div>

		{#if filtersOpen}
			<!-- Transparent full-screen tap-catcher behind the menu: closes on outside tap -->
			<button
				type="button"
				class="ios-filter-backdrop"
				aria-label="Close filter"
				tabindex="-1"
				onclick={() => (filtersOpen = false)}
			></button>
			<div class="ios-filter-menu" role="menu" aria-label="Filter members by">
				{#each filters as filter (filter.id)}
					<button
						type="button"
						class="ios-filter-option"
						class:ios-filter-option-active={activeFilter === filter.id}
						role="menuitemradio"
						aria-checked={activeFilter === filter.id}
						onclick={() => {
							activeFilter = filter.id;
							filtersOpen = false;
						}}
					>
						<span>{filter.label}</span>
						{#if activeFilter === filter.id}
							<Check size={16} strokeWidth={2.4} aria-hidden="true" />
						{/if}
					</button>
				{/each}
			</div>
		{/if}
	</section>

	{#if feedback}
		<section class="ios-section">
			<p class="ios-feedback">{feedback}</p>
		</section>
	{/if}

	<!-- ── Members — inset grouped list ── -->
	<section class="ios-section ios-section-list">
		<h2 class="ios-section-header">Members ({filteredRows.length})</h2>

		{#if filteredRows.length === 0}
			<div class="ios-empty">
				<SearchX size={26} strokeWidth={1.6} />
				<span>No members match this search.</span>
			</div>
		{:else}
			<div class="ios-group">
				{#each filteredRows as row, i (row.slug)}
					{@const TypeIcon = TYPE_ICON[row.type] ?? House}
					{@const level = demandLevel(row.needs)}
					{#if i > 0}<div class="ios-separator"></div>{/if}
					<div class="ios-row ios-row-member">
						<span class="ios-member-tile" aria-hidden="true">
							<TypeIcon size={16} strokeWidth={1.9} />
						</span>
						<div class="ios-member-info">
							<p class="ios-member-name">{row.name}</p>
							<p class="ios-member-sub">
								<span class="ios-member-needs">Needs {row.needs} credits</span>
								<span class="ios-member-meta"> · {row.distanceM}m · {row.area}</span>
							</p>
							<p class="ios-member-demand">
								Demand:
								<span
									class="ios-demand-label"
									class:ios-demand-high={level === 'HIGH'}
									class:ios-demand-medium={level === 'MEDIUM'}
									class:ios-demand-low={level === 'LOW'}
								>
									{level}
								</span>
							</p>
						</div>
						<button type="button" class="ios-allocate-btn" onclick={() => allocate(row)}>
							Allocate
						</button>
					</div>
				{/each}
			</div>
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

	.ios-nav-titles {
		display: flex;
		flex-direction: column;
		gap: 1px;
		min-width: 0;
	}

	.ios-nav-identity {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
		flex: 1;
	}

	.ios-avatar {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: var(--ios-purple);
		color: #ffffff;
		font-size: 18px;
		font-weight: 600;
		letter-spacing: 0.01em;
		flex-shrink: 0;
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

	.ios-notif-btn {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: transparent;
		border: none;
		color: var(--ios-purple);
		cursor: pointer;
		transition: opacity 100ms ease-out;
		-webkit-tap-highlight-color: transparent;
		flex-shrink: 0;
		position: relative;
	}

	.ios-notif-btn::after {
		content: '';
		position: absolute;
		inset: -5px;
		border-radius: 50%;
	}

	.ios-notif-btn:active {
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

	/* ─── Search + filter row ───────────────────────────────────────────────── */
	.ios-search-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	/* Search field — iOS search bar */
	.ios-search-field {
		display: flex;
		flex: 1;
		min-width: 0;
		align-items: center;
		gap: 7px;
		height: 38px;
		padding: 0 12px;
		border-radius: 10px;
		background: #e5e5ea;
		color: #8e8e93;
	}

	.ios-search-input {
		flex: 1;
		min-width: 0;
		border: none;
		background: transparent;
		font-size: 16px;
		color: var(--ios-label);
		outline: none;
		appearance: none;
		-webkit-appearance: none;
	}

	.ios-search-input::placeholder {
		color: #8e8e93;
	}

	.ios-search-input::-webkit-search-cancel-button {
		-webkit-appearance: none;
	}

	/* ─── Minimal filter icon ────────────────────────────────────────────────── */
	/* One round sliders button the same height as the search field. Opens a
	   compact dropdown with the filter options — no chips row on the page. */
	.ios-filter-btn {
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		flex-shrink: 0;
		border: none;
		border-radius: 10px;
		background: #e5e5ea;
		color: #3a3a3c;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			opacity 100ms ease-out,
			background 100ms ease-out,
			color 100ms ease-out;
	}

	.ios-filter-btn-active {
		background: #534ab7;
		color: #ffffff;
	}

	.ios-filter-btn:active {
		opacity: 0.6;
		transition: none;
	}

	/* Full-screen transparent tap-catcher behind the open menu */
	.ios-filter-backdrop {
		position: fixed;
		inset: 0;
		z-index: 40;
		border: none;
		background: transparent;
		cursor: default;
	}

	/* Dropdown — compact white card with hairline separators */
	.ios-filter-menu {
		position: relative;
		z-index: 41;
		margin-top: 8px;
		background: #ffffff;
		border-radius: 12px;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
		overflow: hidden;
		animation: ios-menu-in 140ms ease-out;
	}

	@keyframes ios-menu-in {
		0% {
			opacity: 0;
			transform: translateY(-4px) scale(0.98);
		}

		100% {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.ios-filter-option {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		width: 100%;
		border: none;
		background: transparent;
		padding: 13px 16px;
		font-size: 15px;
		color: var(--ios-label);
		text-align: left;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: opacity 100ms ease-out;
	}

	.ios-filter-option + .ios-filter-option {
		border-top: 0.5px solid var(--ios-separator);
	}

	.ios-filter-option-active {
		color: var(--ios-purple);
		font-weight: 600;
	}

	.ios-filter-option:active {
		opacity: 0.5;
		transition: none;
	}

	/* ─── Feedback banner ───────────────────────────────────────────────────── */
	.ios-feedback {
		border-radius: 12px;
		background: #fca921;
		color: #170a38;
		padding: 11px 14px;
		font-size: 14px;
		font-weight: 500;
	}

	/* ─── Inset grouped member list ─────────────────────────────────────────── */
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
		min-height: 44px;
	}

	/* Member rows — icon tile left, two-line info, Allocate right */
	.ios-row-member {
		align-items: center;
	}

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

	.ios-member-needs {
		font-weight: 600;
		color: #000000;
	}

	.ios-member-demand {
		margin: 3px 0 0;
		font-size: 12px;
		color: var(--ios-label-tertiary);
	}

	.ios-demand-high {
		color: var(--ios-gold-ink);
		font-weight: 600;
	}

	.ios-demand-medium {
		color: var(--ios-purple);
		font-weight: 600;
	}

	.ios-demand-low {
		color: var(--ios-label-secondary);
	}

	.ios-allocate-btn {
		flex-shrink: 0;
		border: none;
		border-radius: 999px;
		background: #534ab7;
		color: #ffffff;
		padding: 7px 14px;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			opacity 100ms ease-out,
			transform 100ms ease-out;
	}

	.ios-allocate-btn:active {
		opacity: 0.75;
		transform: scale(0.96);
		transition: none;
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
		.ios-notif-btn,
		.ios-filter-btn,
		.ios-filter-option,
		.ios-allocate-btn {
			transition: none;
		}

		.ios-filter-menu {
			animation: none;
		}
	}

	/* ─── Mobile overscroll ─────────────────────────────────────────────────── */
	@media (max-width: 767px) {
		:global(html),
		:global(body) {
			background: #f8f9fc;
		}

		/* Marketplace nav bar on mobile: hide the profile avatar (initials
		   circle) and the notification button — the title row is all that
		   remains. Desktop keeps both. */
		.ios-avatar,
		.ios-notif-btn {
			display: none;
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

		.ios-avatar {
			background: var(--color-purple-accent);
		}

		.ios-nav-subtitle {
			color: var(--color-ink-soft);
		}

		.ios-large-title {
			color: var(--color-ink);
		}

		.ios-notif-btn {
			background: transparent;
			border: none;
			color: var(--color-ink-soft);
		}

		.ios-search-field {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
			color: var(--color-ink-soft);
		}

		.ios-search-input {
			color: var(--color-ink);
		}

		.ios-filter-btn {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
			color: var(--color-ink-soft);
		}

		.ios-filter-btn-active {
			background: var(--color-purple-accent);
			border-color: var(--color-purple-accent);
			color: #ffffff;
		}

		.ios-filter-menu {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
			box-shadow: var(--paper-shadow);
		}

		.ios-filter-option-active {
			color: var(--color-purple-accent);
		}

		.ios-group {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-member-tile {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-member-name,
		.ios-member-needs {
			color: var(--color-ink);
		}

		.ios-member-sub,
		.ios-member-demand,
		.ios-empty {
			color: var(--color-ink-soft);
		}

		.ios-allocate-btn {
			background: var(--color-purple-accent);
		}
	}

	/* Desktop — member list becomes a two-column card grid instead of a
	   single stretched column of rows. */
	@media (min-width: 1024px) {
		.ios-section {
			padding: 0 4px;
		}

		.ios-large-title {
			font-size: 34px;
		}

		.ios-search-row {
			max-width: 480px;
		}

		.ios-group {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 12px;
			background: transparent;
			border: none;
		}

		.ios-row-member {
			align-items: flex-start;
			border-radius: 14px;
			border: 1px solid var(--color-rule);
			background: var(--color-page);
			padding: 16px;
		}

		.ios-separator {
			display: none;
		}
	}
</style>
