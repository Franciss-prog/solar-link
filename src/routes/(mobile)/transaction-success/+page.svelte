<script>
	// @ts-nocheck
	import Check from 'lucide-svelte/icons/check';
	import ShieldCheck from 'lucide-svelte/icons/shield-check';
	import { goto } from '$app/navigation';
	import { lastTransfer } from '$stores/mobile';
	import { verifyBlock } from '$data/mockLedger';

	const transfer = $derived($lastTransfer);
	const verified = $derived(transfer ? verifyBlock(transfer) : false);
</script>

<div
	class="flex min-h-[calc(100dvh-56px)] flex-col items-center justify-center px-6 py-10 text-center"
>
	{#if transfer}
		<span class="seal h-20 w-20">
			<Check size={36} strokeWidth={3} />
		</span>

		<h1 class="mt-6 text-xl font-bold text-[var(--color-ink)]">Transaction Completed!</h1>
		<p class="mt-2 max-w-xs text-sm text-[var(--color-ink-soft)]">
			{transfer.credits} Energy Credits successfully transferred to {transfer.receiver}.
		</p>

		<div class="card-surface mt-6 w-full max-w-xs p-4 text-left">
			<p class="text-xs text-[var(--color-ink-soft)]">Transaction Hash</p>
			<p
				class="mono-font mt-1 rounded bg-[var(--color-page-muted)] px-2 py-1.5 text-xs break-all text-[var(--color-ink)]"
			>
				{transfer.hash}
			</p>
			<p class="mt-3 flex items-center gap-1.5 text-xs text-[var(--color-ink-soft)]">
				<ShieldCheck size={14} class="text-[var(--color-brass)]" />
				{verified ? 'Blockchain Verified — credits added to wallet.' : 'Verifying on chain…'}
			</p>
		</div>

		<div class="mt-6 flex w-full max-w-xs flex-col gap-3">
			<button
				type="button"
				onclick={() => goto('/ledger-mobile')}
				class="w-full rounded-full bg-[var(--color-brass)] px-6 py-3.5 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)] active:scale-[0.98]"
			>
				View Ledger
			</button>
			<button
				type="button"
				onclick={() => goto('/home')}
				class="w-full rounded-full border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-6 py-3.5 text-sm font-semibold text-[var(--color-ink)] transition hover:border-[var(--color-purple-accent)]"
			>
				Return Home
			</button>
		</div>
	{:else}
		<p class="text-sm text-[var(--color-ink-soft)]">No recent transaction to show.</p>
		<button
			type="button"
			onclick={() => goto('/home')}
			class="mt-5 rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)] active:scale-[0.98]"
		>
			Return Home
		</button>
	{/if}
</div>
