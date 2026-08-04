<script>
	// @ts-nocheck
	import { motionFly } from '$lib/utils/motion';
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import ReceiptText from 'lucide-svelte/icons/receipt-text';
	import { goto } from '$app/navigation';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import TransactionRow from '$components/TransactionRow.svelte';
	import { transactions } from '$stores/simulation';

	const TX_HUB = [
		{ label: 'History', href: '/transactions-mobile' },
		{ label: 'Ledger', href: '/ledger-mobile' },
		{ label: 'Contracts', href: '/contracts-mobile' }
	];

	const filters = [
		{ value: 'all', label: 'All' },
		{ value: 'BUY', label: 'Purchases' },
		{ value: 'SHARE', label: 'Transfers' }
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

<div class="px-5 pt-6 pb-4 sm:px-8 lg:px-10">
	<div class="flex items-center gap-3">
		<button
			type="button"
			onclick={() => goto('/home')}
			aria-label="Back"
			class="grid h-9 w-9 place-items-center rounded-full border border-[var(--color-rule)] text-[var(--color-ink)]"
		>
			<ArrowLeft size={18} />
		</button>
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Transaction History</h1>
	</div>

	<SegmentedTabs items={TX_HUB} />

	<div class="mt-4 flex flex-wrap items-center gap-2">
		{#each filters as filter (filter.value)}
			<button
				type="button"
				onclick={() => (activeFilter = filter.value)}
				class={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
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
		<div class="card-surface mt-4 flex flex-col items-center gap-2 p-8 text-center">
			<ReceiptText size={26} class="text-[var(--color-ink-soft)]" />
			<p class="text-sm font-medium text-[var(--color-ink)]">No transactions yet</p>
			<p class="text-sm text-[var(--color-ink-soft)]">
				Buy or allocate credits to record the first exchange.
			</p>
		</div>
	{:else}
		<div class="mt-4 space-y-3">
			{#each groups as group, i (group.date)}
				<div class="card-surface p-4" in:motionFly={{ y: 10, duration: 240, delay: i * 40 }}>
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
</div>
