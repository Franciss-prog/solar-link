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

<article class="card-surface p-5">
	<div class="mb-4 flex items-center justify-between">
		<div>
			<p class="text-sm text-[var(--color-text-muted)]">{title}</p>
			<p class="text-2xl font-bold text-[var(--color-text-primary)]">
				{value} <span class="text-base font-medium">{unit}</span>
			</p>
		</div>
		<div class="rounded-full p-3" style={`background: ${accent}22; color: ${accent}`}>
			<Icon size={22} />
		</div>
	</div>

	<div class="h-2.5 w-full rounded-full bg-[rgba(74,53,128,0.7)]">
		<div
			class="h-full rounded-full transition-all duration-700"
			style={`width: ${Math.min(progress, 100)}%; background: ${accent};`}
		></div>
	</div>

	{#if subtitle}
		<p class="mt-3 text-xs text-[var(--color-text-muted)]">{subtitle}</p>
	{/if}
</article>
