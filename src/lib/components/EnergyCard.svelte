<script>
	import Zap from 'lucide-svelte/icons/zap';

	let {
		title,
		value,
		unit = 'kWh',
		icon: Icon = Zap,
		accent = '#FCA921',
		progress = 0,
		subtitle = ''
	} = $props();
</script>

<article>
	<div class="mb-4 flex items-center justify-between">
		<div>
			<p class="text-sm text-[var(--color-ink-soft)]">{title}</p>
			<p class="ledger-font text-2xl font-semibold text-[var(--color-ink)]">
				{value} <span class="text-base font-medium">{unit}</span>
			</p>
		</div>
		<div
			class="rounded-md border p-2"
			style={`border-color: ${accent}55; color: ${accent}; background: var(--color-page-muted);`}
		>
			<Icon size={18} strokeWidth={2.25} />
		</div>
	</div>

	<div
		class="h-2 w-full rounded-full bg-[var(--color-page-muted)]"
		role="progressbar"
		aria-label={title}
		aria-valuenow={Math.round(Math.min(progress, 100))}
		aria-valuemin="0"
		aria-valuemax="100"
	>
		<div
			class="h-full rounded-full"
			style={`width: ${Math.min(progress, 100)}%; background: ${accent}; transition: width var(--duration-fill) var(--ease-in-out);`}
		></div>
	</div>

	{#if subtitle}
		<p class="mt-3 text-xs text-[var(--color-ink-soft)]">{subtitle}</p>
	{/if}
</article>
