<script>
	let { block, isLast = false } = $props();
</script>

<div class="flex items-stretch gap-4">
	<article class="card-surface w-full border-[rgba(145,109,225,0.4)] bg-[rgba(38,19,74,0.95)] p-4">
		<div class="mb-2 flex items-center justify-between">
			<p class="text-sm font-semibold text-[var(--color-blockchain)]">Block #{block.index}</p>
			<p class="text-xs text-[var(--color-text-muted)]">{block.timestamp}</p>
		</div>
		<p class="text-sm text-[var(--color-text-primary)]">{block.sender} → {block.receiver}</p>
		<p class="mt-1 text-sm text-[var(--color-text-muted)]">Credits: {block.credits}</p>
		<p
			class="mt-2 rounded bg-[rgba(145,109,225,0.08)] px-2 py-1 font-mono text-xs break-all text-[var(--color-text-muted)]"
		>
			{block.hash}
		</p>
	</article>
	{#if !isLast}
		<div class="flex items-center justify-center text-2xl text-[var(--color-blockchain)]">→</div>
	{/if}
</div>
