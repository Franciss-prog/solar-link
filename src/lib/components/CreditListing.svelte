<script>
	import { formatPhp } from '$lib/utils/currency';

	let { seller, onBuy } = $props();
</script>

<article
	class="card-surface p-5 transition hover:-translate-y-0.5 hover:border-[var(--color-leaf)]"
>
	<div class="mb-4 flex items-start justify-between gap-3">
		<div>
			<p class="text-lg font-semibold text-[var(--color-text-primary)]">{seller.name}</p>
			<p class="text-xs text-[var(--color-text-muted)]">
				{seller.distanceKm === 0 ? 'Central hub' : `${seller.distanceKm} km away`}
			</p>
		</div>
		<span
			class="rounded-full border border-[rgba(16,185,129,0.4)] bg-[rgba(16,185,129,0.14)] px-2 py-1 text-xs text-[var(--color-leaf)]"
			>Centralized</span
		>
	</div>

	<div class="grid grid-cols-2 gap-3 text-sm">
		<div class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(15,23,42,0.4)] p-3">
			<p class="text-xs text-[var(--color-text-muted)]">Credits</p>
			<p class="font-semibold text-[var(--color-text-primary)]">{seller.credits.toFixed(1)}</p>
		</div>
		<div class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(15,23,42,0.4)] p-3">
			<p class="text-xs text-[var(--color-text-muted)]">Price / credit</p>
			<p class="font-semibold text-[var(--color-text-primary)]">{formatPhp(seller.price)}</p>
		</div>
	</div>

	<button
		onclick={() => onBuy?.(seller)}
		class="mt-4 w-full rounded-lg bg-[var(--color-leaf)] px-3 py-2 text-sm font-semibold text-[var(--color-night)] transition hover:brightness-110 disabled:opacity-50"
		disabled={seller.credits < 1}
	>
		Buy from Hub
	</button>
</article>
