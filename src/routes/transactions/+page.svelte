<script>
	// @ts-nocheck
	import ReceiptText from 'lucide-svelte/icons/receipt-text';
	import TransactionRow from '$components/TransactionRow.svelte';
	import { transactions } from '$stores/simulation';

	const filters = [
		{ value: 'all', label: 'All' },
		{ value: 'BUY', label: 'Purchases' }
	];
	let activeFilter = $state('all');

	const filtered = $derived(
		activeFilter === 'all' ? $transactions : $transactions.filter((tx) => tx.type === activeFilter)
	);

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
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<h1 class="ledger-font text-3xl font-semibold sm:text-4xl">Transaction History</h1>
		<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
			Every credit exchange recorded this session across the Community Energy Pool.
		</p>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		{#each filters as filter (filter.value)}
			<button
				type="button"
				onclick={() => (activeFilter = filter.value)}
				class={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
					activeFilter === filter.value
						? 'border-transparent bg-[var(--color-brass)] text-[var(--color-cover-deep)]'
						: 'border-[var(--color-rule)] bg-[var(--color-page)] text-[var(--color-ink-soft)] hover:border-[var(--color-brass)]'
				}`}
			>
				{filter.label}
			</button>
		{/each}
		<span class="ml-auto text-xs text-[var(--color-ink-soft)]">
			{filtered.length} transaction{filtered.length === 1 ? '' : 's'}
		</span>
	</div>

	{#if filtered.length === 0}
		<div class="card-surface flex flex-col items-center gap-2 p-8 text-center">
			<ReceiptText size={28} class="text-[var(--color-ink-soft)]" />
			<p class="text-sm font-medium text-[var(--color-ink)]">No transactions yet</p>
			<p class="text-sm text-[var(--color-ink-soft)]">
				Buy credits from a pool contributor to record the first exchange.
			</p>
		</div>
	{:else}
		<div class="space-y-4">
			{#each groups as group (group.date)}
				<div class="card-surface p-5">
					<p class="mono-font mb-1 text-xs tracking-wider text-[var(--color-ink-soft)] uppercase">
						{group.date}
					</p>
					{#each group.items as tx (tx.id)}
						<TransactionRow {tx} />
					{/each}
				</div>
			{/each}
		</div>
	{/if}
</section>
