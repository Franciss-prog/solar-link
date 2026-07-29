<script>
	import { formatPhp } from '$lib/utils/currency';

	/** @type {Record<string, string>} */
	const typeLabels = {
		household: 'Household Contributor',
		cooperative: 'Cooperative',
		school: 'School',
		business: 'Small Business'
	};

	let { seller, onBuy } = $props();
	const badgeLabel = $derived(typeLabels[seller.type] ?? 'Pool Contributor');
</script>

<article
	class="card-surface p-5 transition hover:-translate-y-0.5 hover:border-[var(--color-brass)]"
>
	<div class="mb-4 flex items-start justify-between gap-3">
		<div>
			<p class="text-lg font-semibold text-[var(--color-ink)]">{seller.name}</p>
			<p class="text-xs text-[var(--color-ink-soft)]">{seller.distanceKm} km away</p>
		</div>
		<span
			class="rounded-full border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-2 py-1 text-xs text-[var(--color-ink-soft)]"
			>{badgeLabel}</span
		>
	</div>

	<div class="grid grid-cols-2 gap-3 text-sm">
		<div class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3">
			<p class="text-xs text-[var(--color-ink-soft)]">Credits</p>
			<p class="ledger-font font-semibold text-[var(--color-ink)]">{seller.credits.toFixed(1)}</p>
		</div>
		<div class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3">
			<p class="text-xs text-[var(--color-ink-soft)]">Price / credit</p>
			<p class="ledger-font font-semibold text-[var(--color-ink)]">{formatPhp(seller.price)}</p>
		</div>
	</div>

	<button
		onclick={() => onBuy?.(seller)}
		class="mt-4 w-full rounded-md bg-[var(--color-brass)] px-3 py-2 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)] disabled:cursor-not-allowed disabled:bg-[var(--color-page-muted)] disabled:text-[var(--color-ink-soft)]"
		disabled={seller.credits < 1}
	>
		{seller.credits < 1 ? 'Sold Out' : 'Buy Credits'}
	</button>
</article>
