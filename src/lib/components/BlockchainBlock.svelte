<script>
	import Link from 'lucide-svelte/icons/link-2';

	let { block, isLast = false } = $props();
</script>

<div class="flex items-stretch gap-4">
	<article class="card-surface w-full p-4">
		<div class="mb-2 flex items-center justify-between">
			<p class="ledger-font text-sm font-semibold text-[var(--color-ink)]">Block #{block.index}</p>
			<p class="mono-font text-xs text-[var(--color-ink-soft)]">{block.timestamp}</p>
		</div>
		<p class="text-sm text-[var(--color-ink)]">{block.sender} → {block.receiver}</p>
		<p class="ledger-font mt-1 text-sm text-[var(--color-ink-soft)]">Credits: {block.credits}</p>
		<p
			class="mono-font mt-2 rounded bg-[var(--color-page-muted)] px-2 py-1 text-xs break-all text-[var(--color-ink-soft)]"
		>
			{block.hash}
		</p>
	</article>
	{#if !isLast}
		<div class="flex items-center justify-center text-[var(--color-brass)]">
			<Link size={18} strokeWidth={2.5} />
		</div>
	{/if}
</div>
