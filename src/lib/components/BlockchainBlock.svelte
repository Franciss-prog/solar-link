<script>
	import ArrowLeftRight from 'lucide-svelte/icons/arrow-left-right';
	import Share2 from 'lucide-svelte/icons/share-2';
	import Lightbulb from 'lucide-svelte/icons/lightbulb';

	let { block, isLast = false } = $props();

	/** @type {Record<string, { label: string, icon: typeof Share2, badgeClasses: string, dot: string }>} */
	const typeMeta = {
		transaction: {
			label: 'Shared Transaction',
			icon: ArrowLeftRight,
			badgeClasses:
				'border-[var(--color-rule)] bg-[var(--color-page-muted)] text-[var(--color-ink-soft)]',
			dot: 'var(--color-purple-accent)'
		},
		allocation: {
			label: 'Community Allocation',
			icon: Share2,
			badgeClasses:
				'border-[rgba(121,81,216,0.4)] bg-[rgba(121,81,216,0.08)] text-[var(--color-purple-accent)]',
			dot: 'var(--color-purple-accent-light)'
		},
		'ai-log': {
			label: 'AI Recommendation',
			icon: Lightbulb,
			badgeClasses: 'border-transparent bg-[var(--color-brass)] text-[var(--color-cover-deep)]',
			dot: 'var(--color-brass)'
		}
	};

	const meta = $derived(typeMeta[block.type] ?? typeMeta.transaction);
</script>

<div class="flex gap-4">
	<!-- Timeline rail: a status dot per block joined by a hairline -->
	<div class="flex flex-col items-center pt-1.5">
		<span
			class="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[var(--color-page)]"
			style={`background: ${meta.dot}; box-shadow: 0 0 0 1px ${meta.dot}55;`}
		></span>
		{#if !isLast}
			<span class="mt-1 w-px flex-1 bg-[var(--color-rule)]"></span>
		{/if}
	</div>

	<article class={`card-surface w-full p-4 ${isLast ? '' : 'mb-4'}`}>
		<div class="mb-2 flex flex-wrap items-center justify-between gap-2">
			<p class="ledger-font text-sm font-semibold text-[var(--color-ink)]">Block #{block.index}</p>
			<p class="mono-font text-xs text-[var(--color-ink-soft)]">{block.timestamp}</p>
		</div>

		<span
			class={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.badgeClasses}`}
		>
			<meta.icon size={12} />
			{meta.label}
		</span>

		<p class="text-sm text-[var(--color-ink)]">{block.sender} → {block.receiver}</p>

		{#if block.type === 'ai-log'}
			<p class="mt-1 text-sm text-[var(--color-ink-soft)]">{block.detail}</p>
		{:else}
			<p class="ledger-font mt-1 text-sm text-[var(--color-ink-soft)]">Credits: {block.credits}</p>
		{/if}

		<p
			class="mono-font mt-2 rounded bg-[var(--color-page-muted)] px-2 py-1 text-xs break-all text-[var(--color-ink-soft)]"
		>
			{block.hash}
		</p>
	</article>
</div>
