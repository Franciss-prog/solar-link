<script>
	// @ts-nocheck
	import Search from 'lucide-svelte/icons/search';
	import SearchX from 'lucide-svelte/icons/search-x';
	import SlidersHorizontal from 'lucide-svelte/icons/sliders-horizontal';
	import Check from 'lucide-svelte/icons/check';
	import X from 'lucide-svelte/icons/x';
	import Zap from 'lucide-svelte/icons/zap';
	import ArrowLeftRight from 'lucide-svelte/icons/arrow-left-right';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { transactions } from '$stores/simulation';

	const TX_HUB = [
		{ label: 'History', href: '/transactions' },
		{ label: 'Ledger', href: '/ledger' },
		{ label: 'Contracts', href: '/contracts' }
	];

	const TYPE_FILTERS = [
		{ value: 'all', label: 'All' },
		{ value: 'BUY', label: 'Purchases' },
		{ value: 'SHARE', label: 'Transfers' }
	];

	const SIZE_FILTERS = [
		{ value: 'any', label: 'Any size' },
		{ value: 'small', label: 'Small (4 or less)' },
		{ value: 'medium', label: 'Medium (5–9)' },
		{ value: 'large', label: 'Large (10+)' }
	];

	const SORT_OPTIONS = [
		{ value: 'newest', label: 'Newest first' },
		{ value: 'oldest', label: 'Oldest first' },
		{ value: 'largest', label: 'Largest first' }
	];

	let query = $state('');
	let typeFilter = $state('all');
	let sizeFilter = $state('any');
	let sortBy = $state('newest');
	let filtersOpen = $state(false);

	// Filters differ from default → badge on the filter button + Reset affordance
	const activeFilterCount = $derived(
		(typeFilter !== 'all' ? 1 : 0) + (sizeFilter !== 'any' ? 1 : 0) + (sortBy !== 'newest' ? 1 : 0)
	);
	const hasActiveFilters = $derived(activeFilterCount > 0 || query.trim() !== '');

	// Timestamps arrive in two shapes ("2026-04-20 08:16" for seeds,
	// "20/04/2026, 08:16" from the store). Parse both into epoch ms so the
	// sort options stay honest regardless of where a record came from.
	function timestampMs(timestamp) {
		const raw = String(timestamp);
		const iso = raw.match(/(\d{4})-(\d{2})-(\d{2})[ ,](\d{2}):(\d{2})/);
		if (iso) {
			return new Date(+iso[1], +iso[2] - 1, +iso[3], +iso[4], +iso[5]).getTime();
		}
		const enGB = raw.match(/(\d{2})\/(\d{2})\/(\d{4}),? (\d{2}):(\d{2})/);
		if (enGB) {
			return new Date(+enGB[3], +enGB[2] - 1, +enGB[1], +enGB[4], +enGB[5]).getTime();
		}
		return 0;
	}

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		let rows = $transactions.filter((tx) => {
			if (q) {
				const sender = String(tx.sender ?? '').toLowerCase();
				const receiver = String(tx.receiver ?? '').toLowerCase();
				if (!sender.includes(q) && !receiver.includes(q)) return false;
			}
			if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
			if (sizeFilter !== 'any') {
				if (sizeFilter === 'small' && tx.credits > 4) return false;
				if (sizeFilter === 'medium' && (tx.credits < 5 || tx.credits > 9)) return false;
				if (sizeFilter === 'large' && tx.credits < 10) return false;
			}
			return true;
		});

		if (sortBy === 'newest') {
			rows = [...rows].sort((a, b) => timestampMs(b.timestamp) - timestampMs(a.timestamp));
		} else if (sortBy === 'oldest') {
			rows = [...rows].sort((a, b) => timestampMs(a.timestamp) - timestampMs(b.timestamp));
		} else if (sortBy === 'largest') {
			rows = [...rows].sort((a, b) => b.credits - a.credits);
		}
		return rows;
	});

	// Timestamps arrive in two shapes ("2026-04-20 08:16" for seeds,
	// "20/04/2026, 08:16" from the store). Group by the leading date token so
	// same-day records sit together without fragile Date parsing.
	function dateKey(timestamp) {
		return String(timestamp).split(',')[0].trim().split(' ')[0].trim();
	}

	const groups = $derived.by(() => {
		const map = new Map();
		for (const tx of filtered) {
			const key = dateKey(tx.timestamp);
			if (!map.has(key)) map.set(key, []);
			map.get(key).push(tx);
		}
		return [...map.entries()].map(([date, items]) => ({ date, items }));
	});

	function resetFilters() {
		query = '';
		typeFilter = 'all';
		sizeFilter = 'any';
		sortBy = 'newest';
		filtersOpen = false;
	}
</script>

<!-- iOS-style page, same canvas as the home and marketplace screens -->
<div class="ios-page">
	<!-- ── Large Title navigation bar — no profile, no bell ── -->
	<header class="ios-nav-bar">
		<div class="ios-nav-inner">
			<div class="ios-nav-identity">
				<div class="ios-nav-titles">
					<span class="ios-nav-subtitle">Transaction History</span>
					<h1 class="ios-large-title">Transactions</h1>
				</div>
			</div>
		</div>
	</header>

	<!-- ── Hub segmented control (History / Ledger / Contracts) ── -->
	<SegmentedTabs items={TX_HUB} />

	<!-- ── Search + advanced filters ── -->
	<section class="ios-section">
		<div class="ios-search-row">
			<div class="ios-search-field">
				<Search size={17} strokeWidth={1.8} aria-hidden="true" />
				<input
					type="search"
					bind:value={query}
					placeholder="Search by name…"
					aria-label="Search transactions"
					class="ios-search-input"
				/>
				{#if query}
					<button
						type="button"
						class="ios-search-clear"
						aria-label="Clear search"
						onclick={() => (query = '')}
					>
						<X size={15} strokeWidth={2.4} />
					</button>
				{/if}
			</div>
			<button
				type="button"
				class="ios-filter-btn"
				class:ios-filter-btn-active={filtersOpen}
				aria-label="Filter transactions"
				aria-expanded={filtersOpen}
				onclick={() => (filtersOpen = !filtersOpen)}
			>
				<SlidersHorizontal size={18} strokeWidth={1.9} />
				{#if activeFilterCount > 0}
					<span class="ios-filter-badge" aria-hidden="true">{activeFilterCount}</span>
				{/if}
			</button>
		</div>

		{#if filtersOpen}
			<!-- Transparent full-screen tap-catcher behind the menu -->
			<button
				type="button"
				class="ios-filter-backdrop"
				aria-label="Close filters"
				tabindex="-1"
				onclick={() => (filtersOpen = false)}
			></button>
			<div class="ios-filter-menu" role="menu" aria-label="Filter transactions">
				<p class="ios-filter-section" role="presentation">Type</p>
				{#each TYPE_FILTERS as filter (filter.value)}
					<button
						type="button"
						class="ios-filter-option"
						class:ios-filter-option-active={typeFilter === filter.value}
						role="menuitemradio"
						aria-checked={typeFilter === filter.value}
						onclick={() => (typeFilter = filter.value)}
					>
						<span>{filter.label}</span>
						{#if typeFilter === filter.value}
							<Check size={16} strokeWidth={2.4} aria-hidden="true" />
						{/if}
					</button>
				{/each}

				<div class="ios-filter-divider"></div>
				<p class="ios-filter-section" role="presentation">Size</p>
				{#each SIZE_FILTERS as filter (filter.value)}
					<button
						type="button"
						class="ios-filter-option"
						class:ios-filter-option-active={sizeFilter === filter.value}
						role="menuitemradio"
						aria-checked={sizeFilter === filter.value}
						onclick={() => (sizeFilter = filter.value)}
					>
						<span>{filter.label}</span>
						{#if sizeFilter === filter.value}
							<Check size={16} strokeWidth={2.4} aria-hidden="true" />
						{/if}
					</button>
				{/each}

				<div class="ios-filter-divider"></div>
				<p class="ios-filter-section" role="presentation">Sort</p>
				{#each SORT_OPTIONS as filter (filter.value)}
					<button
						type="button"
						class="ios-filter-option"
						class:ios-filter-option-active={sortBy === filter.value}
						role="menuitemradio"
						aria-checked={sortBy === filter.value}
						onclick={() => (sortBy = filter.value)}
					>
						<span>{filter.label}</span>
						{#if sortBy === filter.value}
							<Check size={16} strokeWidth={2.4} aria-hidden="true" />
						{/if}
					</button>
				{/each}

				{#if hasActiveFilters}
					<div class="ios-filter-divider"></div>
					<button type="button" class="ios-filter-reset" onclick={resetFilters}>
						Reset all filters
					</button>
				{/if}
			</div>
		{/if}
	</section>

	<!-- ── Summary row ── -->
	<section class="ios-section">
		<div class="ios-summary">
			<span class="ios-summary-count">
				{filtered.length} transaction{filtered.length === 1 ? '' : 's'}
			</span>
			{#if hasActiveFilters}
				<button type="button" class="ios-summary-reset" onclick={resetFilters}>Reset</button>
			{/if}
		</div>
	</section>

	<!-- ── Grouped transaction list ── -->
	<section class="ios-section ios-section-list">
		{#if filtered.length === 0}
			<div class="ios-empty">
				<SearchX size={26} strokeWidth={1.6} />
				<span>No transactions match.</span>
				<span class="ios-empty-sub">Try clearing the filters or searching a different name.</span>
			</div>
		{:else}
			{#each groups as group (group.date)}
				<div class="ios-group-block">
					<h2 class="ios-section-header">{group.date}</h2>
					<div class="ios-group">
						{#each group.items as tx, j (tx.id)}
							{#if j > 0}<div class="ios-separator"></div>{/if}
							{@const isBuy = tx.type === 'BUY'}
							<div class="ios-tx-row">
								<span
									class="ios-tx-tile"
									class:ios-tx-tile-buy={isBuy}
									class:ios-tx-tile-share={!isBuy}
									aria-hidden="true"
								>
									{#if isBuy}
										<Zap size={16} strokeWidth={1.9} />
									{:else}
										<ArrowLeftRight size={16} strokeWidth={1.9} />
									{/if}
								</span>
								<div class="ios-tx-info">
									<p class="ios-tx-title">{tx.sender} → {tx.receiver}</p>
									<p class="ios-tx-sub">{tx.timestamp}</p>
								</div>
								<div class="ios-tx-right">
									<p
										class="ios-tx-amount"
										class:ios-tx-amount-buy={isBuy}
										class:ios-tx-amount-share={!isBuy}
									>
										{isBuy ? '+' : '-'}{tx.credits}
									</p>
									<p class="ios-tx-type">{isBuy ? 'Purchase' : 'Transfer'}</p>
								</div>
							</div>
						{/each}
					</div>
				</div>
			{/each}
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

	/* Space between date groups — iOS places ~24px between grouped sections */
	.ios-group-block + .ios-group-block {
		margin-top: 24px;
	}

	/* ─── Search + filter button row ────────────────────────────────────────── */
	.ios-search-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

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

	/* In-field clear (×) button — shown while a query is entered */
	.ios-search-clear {
		display: grid;
		place-items: center;
		width: 18px;
		height: 18px;
		flex-shrink: 0;
		border: none;
		border-radius: 50%;
		background: rgba(120, 120, 128, 0.35);
		color: #ffffff;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: opacity 100ms ease-out;
	}

	.ios-search-clear:active {
		opacity: 0.6;
		transition: none;
	}

	.ios-filter-btn {
		position: relative;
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

	/* Active-filter count badge on the filter button */
	.ios-filter-badge {
		position: absolute;
		top: -4px;
		right: -4px;
		display: grid;
		place-items: center;
		min-width: 17px;
		height: 17px;
		padding: 0 4px;
		border-radius: 999px;
		background: var(--ios-yellow);
		color: #170a38;
		font-size: 11px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	/* ─── Filter menu — iOS action-sheet style dropdown ─────────────────────── */
	.ios-filter-backdrop {
		position: fixed;
		inset: 0;
		z-index: 40;
		border: none;
		background: transparent;
		cursor: default;
	}

	.ios-filter-menu {
		position: relative;
		z-index: 41;
		margin-top: 8px;
		background: #ffffff;
		border-radius: 12px;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
		overflow: hidden;
		padding: 8px 0;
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

	.ios-filter-section {
		margin: 10px 16px 6px;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		color: var(--ios-label-secondary);
	}

	.ios-filter-option {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		width: 100%;
		border: none;
		background: transparent;
		padding: 12px 16px;
		font-size: 15px;
		color: var(--ios-label);
		text-align: left;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: opacity 100ms ease-out;
	}

	.ios-filter-option-active {
		color: var(--ios-purple);
		font-weight: 600;
	}

	.ios-filter-option:active {
		opacity: 0.5;
		transition: none;
	}

	.ios-filter-divider {
		height: 0.5px;
		margin: 6px 0;
		background: var(--ios-separator);
	}

	.ios-filter-reset {
		width: 100%;
		border: none;
		background: transparent;
		padding: 12px 16px;
		font-size: 15px;
		font-weight: 600;
		color: #d70015; /* iOS system red */
		text-align: left;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: opacity 100ms ease-out;
	}

	.ios-filter-reset:active {
		opacity: 0.5;
		transition: none;
	}

	/* ─── Summary row ───────────────────────────────────────────────────────── */
	.ios-summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.ios-summary-count {
		font-size: 13px;
		color: var(--ios-label-secondary);
		font-variant-numeric: tabular-nums;
	}

	.ios-summary-reset {
		border: none;
		background: none;
		padding: 2px 0;
		font-size: 13px;
		font-weight: 600;
		color: var(--ios-purple);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: opacity 100ms ease-out;
	}

	.ios-summary-reset:active {
		opacity: 0.5;
		transition: none;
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

	/* Transaction cell: icon tile + two-line info + amount/type */
	.ios-tx-row {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 14px;
		min-height: 56px;
	}

	.ios-tx-tile {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border-radius: var(--ios-icon-radius);
		flex-shrink: 0;
	}

	/* Purchases add credits → gold; transfers move them out → purple */
	.ios-tx-tile-buy {
		background: var(--ios-yellow-tint);
		color: var(--ios-gold-ink);
	}

	.ios-tx-tile-share {
		background: var(--ios-purple-tint);
		color: var(--ios-purple);
	}

	.ios-tx-info {
		flex: 1;
		min-width: 0;
	}

	.ios-tx-title {
		margin: 0;
		font-size: 15px;
		font-weight: 500;
		color: var(--ios-label);
		line-height: 1.3;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ios-tx-sub {
		margin: 1px 0 0;
		font-size: 12px;
		color: var(--ios-label-secondary);
		line-height: 1.3;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.ios-tx-right {
		flex-shrink: 0;
		text-align: right;
	}

	.ios-tx-amount {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		line-height: 1.3;
		font-variant-numeric: tabular-nums;
	}

	.ios-tx-amount-buy {
		color: var(--ios-gold-ink);
	}

	.ios-tx-amount-share {
		color: var(--ios-purple);
	}

	.ios-tx-type {
		margin: 1px 0 0;
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.02em;
		text-transform: uppercase;
		color: var(--ios-label-tertiary);
	}

	/* ─── Empty state ───────────────────────────────────────────────────────── */
	.ios-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		padding: 36px 0;
		color: var(--ios-label-secondary);
		font-size: 15px;
		text-align: center;
	}

	.ios-empty-sub {
		font-size: 13px;
		color: var(--ios-label-tertiary);
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-filter-btn,
		.ios-filter-option,
		.ios-filter-reset,
		.ios-summary-reset,
		.ios-search-clear {
			transition: none;
		}

		.ios-filter-menu {
			animation: none;
		}
	}

	/* ─── Mobile overscroll ─────────────────────────────────────────────────── */
	/* Root tab page (same as home/marketplace): the avatar + bell stay on
	   mobile and desktop alike. */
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

		.ios-search-clear {
			background: var(--color-ink-soft);
		}

		.ios-filter-menu {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
			box-shadow: var(--paper-shadow);
		}

		.ios-filter-option-active {
			color: var(--color-purple-accent);
		}

		.ios-summary-count,
		.ios-empty,
		.ios-empty-sub {
			color: var(--color-ink-soft);
		}

		.ios-summary-reset {
			color: var(--color-purple-accent);
		}

		.ios-group {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-tx-tile-buy {
			background: var(--color-page-muted);
			color: var(--color-brass);
		}

		.ios-tx-tile-share {
			background: var(--color-page-muted);
			color: var(--color-purple-accent);
		}

		.ios-tx-title,
		.ios-tx-amount {
			color: var(--color-ink);
		}

		.ios-tx-sub,
		.ios-tx-type {
			color: var(--color-ink-soft);
		}

		.ios-tx-amount-buy {
			color: var(--color-brass);
		}

		.ios-tx-amount-share {
			color: var(--color-purple-accent);
		}
	}

	/* Desktop — search row stays a manageable width, each date group's rows
	   become a two-column card grid instead of one long stretched list. */
	@media (min-width: 1024px) {
		.ios-search-row {
			max-width: 560px;
		}

		.ios-group {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: 10px;
			background: transparent;
			border: none;
		}

		.ios-tx-row {
			border-radius: 12px;
			border: 1px solid var(--color-rule);
			background: var(--color-page);
		}

		.ios-separator {
			display: none;
		}
	}
</style>
