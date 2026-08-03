<script>
	let { segments = [], caption = 'Distribution' } = $props();

	const radius = 60;
	const circumference = 2 * Math.PI * radius;

	const total = $derived(segments.reduce((sum, seg) => sum + seg.value, 0) || 1);

	// Build arc geometry: each segment gets a dash length and an offset so the
	// strokes stack around the ring starting at the top (rotated -90deg below).
	const arcs = $derived.by(() => {
		let cursor = 0;
		return segments.map((seg) => {
			const fraction = seg.value / total;
			const dash = fraction * circumference;
			const arc = { ...seg, dash, gap: circumference - dash, offset: -cursor, fraction };
			cursor += dash;
			return arc;
		});
	});
</script>

<div class="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
	<svg viewBox="0 0 160 160" class="h-36 w-36 shrink-0" role="img" aria-label={caption}>
		<g transform="rotate(-90 80 80)">
			<circle
				cx="80"
				cy="80"
				r={radius}
				fill="none"
				stroke="var(--color-page-muted)"
				stroke-width="18"
			/>
			{#each arcs as arc (arc.label)}
				<circle
					cx="80"
					cy="80"
					r={radius}
					fill="none"
					stroke={arc.color}
					stroke-width="18"
					stroke-dasharray={`${arc.dash} ${arc.gap}`}
					stroke-dashoffset={arc.offset}
				/>
			{/each}
		</g>
	</svg>

	<ul class="w-full space-y-2">
		{#each arcs as arc (arc.label)}
			<li class="flex items-center justify-between text-sm">
				<span class="flex items-center gap-2 text-[var(--color-ink-soft)]">
					<span class="inline-block h-3 w-3 rounded-sm" style={`background: ${arc.color};`}></span>
					{arc.label}
				</span>
				<span class="ledger-font font-semibold text-[var(--color-ink)]"
					>{Math.round(arc.fraction * 100)}%</span
				>
			</li>
		{/each}
	</ul>
</div>

<table class="sr-only">
	<caption>{caption}</caption>
	<thead>
		<tr><th scope="col">Category</th><th scope="col">Count</th></tr>
	</thead>
	<tbody>
		{#each segments as seg (seg.label)}
			<tr><td>{seg.label}</td><td>{seg.value}</td></tr>
		{/each}
	</tbody>
</table>
