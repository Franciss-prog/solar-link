<script>
	import { page } from '$app/state';

	/** @type {{ items: Array<{ label: string, href: string }> }} */
	let { items = [] } = $props();
</script>

<div class="mt-4 flex gap-2 overflow-x-auto pb-1">
	{#each items as item (item.href)}
		<a
			href={item.href}
			class={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
				page.url.pathname === item.href
					? 'border-[var(--color-purple-accent)] bg-[var(--color-purple-accent)] text-white'
					: 'border-[var(--color-rule)] text-[var(--color-ink-soft)] hover:border-[var(--color-purple-accent)]'
			}`}
		>
			{item.label}
		</a>
	{/each}
</div>
