<script>
	import Zap from 'lucide-svelte/icons/zap';

	let {
		label,
		value,
		unit = '',
		icon: Icon = Zap,
		accent = 'var(--color-brass)',
		hint = ''
	} = $props();
</script>

<article class="card-surface flex flex-col gap-3 p-4">
	<div
		class="flex h-9 w-9 items-center justify-center rounded-md border"
		style={`border-color: ${accent}55; color: ${accent}; background: var(--color-page-muted);`}
	>
		<Icon size={18} strokeWidth={2.25} />
	</div>
	<div>
		<p class="ledger-font text-2xl font-bold text-[var(--color-ink)]">
			{value}{#if unit}<span class="ml-1 text-sm font-medium text-[var(--color-ink-soft)]"
					>{unit}</span
				>{/if}
		</p>
		<p class="mt-0.5 text-xs text-[var(--color-ink-soft)]">{label}</p>
	</div>
	{#if hint}
		<p class="text-xs" style={`color: ${accent};`}>{hint}</p>
	{/if}
</article>
