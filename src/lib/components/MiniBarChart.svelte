<script>
	let { data = [], caption = 'Values by category', peakIndexes = [] } = $props();

	const maxValue = $derived(Math.max(...data.map((entry) => entry.value), 1));
	const peakSet = $derived(new Set(peakIndexes));
</script>

<div>
	<div class="flex h-40 items-end gap-2" role="img" aria-label={caption}>
		{#each data as entry, index (entry.label)}
			<div class="flex flex-1 flex-col items-center gap-2">
				<div
					class={`w-full rounded-t transition-all duration-500 ${peakSet.has(index) ? 'bg-[var(--color-brass)]' : 'bg-[var(--color-purple-accent)]/35'}`}
					style={`height: ${Math.max(4, (entry.value / maxValue) * 100)}%`}
					title={`${entry.label}: ${entry.value}`}
				></div>
			</div>
		{/each}
	</div>
	<div class="mt-2 flex gap-2">
		{#each data as entry (entry.label)}
			<span class="flex-1 text-center text-xs text-[var(--color-ink-soft)]">{entry.label}</span>
		{/each}
	</div>

	<table class="sr-only">
		<caption>{caption}</caption>
		<thead>
			<tr><th scope="col">Category</th><th scope="col">Value</th></tr>
		</thead>
		<tbody>
			{#each data as entry (entry.label)}
				<tr><td>{entry.label}</td><td>{entry.value}</td></tr>
			{/each}
		</tbody>
	</table>
</div>
