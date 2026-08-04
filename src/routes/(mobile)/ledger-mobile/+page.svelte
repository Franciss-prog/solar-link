<script>
	// @ts-nocheck
	import { motionFly } from '$lib/utils/motion';
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import Coins from 'lucide-svelte/icons/coins';
	import ShieldCheck from 'lucide-svelte/icons/shield-check';
	import { goto } from '$app/navigation';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import BlockchainBlock from '$components/BlockchainBlock.svelte';
	import { buildInitialLedger, mineLedgerBlock } from '$data/mockLedger';
	import {
		generateHourlyForecast,
		recommendReservation,
		summarizePeriods
	} from '$data/mockForecast';
	import { sellers, transactions } from '$stores/simulation';

	const TX_HUB = [
		{ label: 'History', href: '/transactions-mobile' },
		{ label: 'Ledger', href: '/ledger-mobile' },
		{ label: 'Contracts', href: '/contracts-mobile' }
	];

	const hourlyForecast = generateHourlyForecast();
	const periods = summarizePeriods(hourlyForecast);
	const recommendation = recommendReservation(periods[0] ?? null);
	const aiRecommendationText = periods[0]
		? `Recommended reserving ${recommendation.recommendedCredits} credits ahead of the ${periods[0].label} window (avg ${periods[0].avgKwh} kWh/hr).`
		: 'No peak period detected in this forecast cycle.';

	let blocks = $state(buildInitialLedger($transactions, $sellers, aiRecommendationText));
	let justMined = $state(false);
	let mineTimeout;

	const typeCounts = $derived({
		transaction: blocks.filter((block) => block.type === 'transaction').length,
		allocation: blocks.filter((block) => block.type === 'allocation').length,
		'ai-log': blocks.filter((block) => block.type === 'ai-log').length
	});

	function mineNewBlock() {
		const newBlock = mineLedgerBlock(blocks.length + 1, $sellers, aiRecommendationText);
		blocks = [...blocks, newBlock];

		clearTimeout(mineTimeout);
		justMined = true;
		mineTimeout = setTimeout(() => {
			justMined = false;
		}, 1400);
	}
</script>

<div class="px-5 pt-6 pb-4 sm:px-8 lg:px-10">
	<div class="flex items-center gap-3">
		<button
			type="button"
			onclick={() => goto('/home')}
			aria-label="Back"
			class="grid h-9 w-9 place-items-center rounded-full border border-[var(--color-rule)] text-[var(--color-ink)]"
		>
			<ArrowLeft size={18} />
		</button>
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Blockchain Ledger</h1>
	</div>

	<SegmentedTabs items={TX_HUB} />

	<div class="card-surface mt-4 grid grid-cols-3 divide-x divide-[var(--color-rule)]">
		<div class="p-3 text-center">
			<p class="ledger-font text-xl font-bold text-[var(--color-ink)]">{typeCounts.transaction}</p>
			<p class="mt-1 text-xs text-[var(--color-ink-soft)]">Transactions</p>
		</div>
		<div class="p-3 text-center">
			<p class="ledger-font text-xl font-bold text-[var(--color-purple-accent)]">
				{typeCounts.allocation}
			</p>
			<p class="mt-1 text-xs text-[var(--color-ink-soft)]">Allocations</p>
		</div>
		<div class="p-3 text-center">
			<p class="ledger-font text-xl font-bold text-[var(--color-brass)]">{typeCounts['ai-log']}</p>
			<p class="mt-1 text-xs text-[var(--color-ink-soft)]">AI Logs</p>
		</div>
	</div>

	<div class="card-surface mt-4 p-4">
		<div class="mb-3 flex flex-wrap items-center justify-between gap-3">
			<p class="flex items-center gap-2 text-sm text-[var(--color-ink-soft)]">
				<Coins size={14} class="text-[var(--color-brass)]" />
				Chain depth:
				<span class="ledger-font font-semibold text-[var(--color-ink)]">{blocks.length} blocks</span
				>
				{#if justMined}
					<span class="seal h-5 w-5 text-[0.6rem]">✓</span>
				{/if}
			</p>
			<button
				type="button"
				onclick={mineNewBlock}
				class="shrink-0 rounded-full bg-[var(--color-brass)] px-4 py-2 text-xs font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)] active:scale-[0.98]"
			>
				Mine Block
			</button>
		</div>

		{#each blocks as block, i (block.hash)}
			<div in:motionFly={{ y: 12, duration: 320 }}>
				<BlockchainBlock {block} isLast={i === blocks.length - 1} />
			</div>
		{/each}

		<p
			class="mt-4 flex items-center gap-2 border-t border-[var(--color-rule)] pt-4 text-xs text-[var(--color-ink-soft)]"
		>
			<ShieldCheck size={14} class="text-[var(--color-brass)]" />
			All transactions are immutable and recorded on the blockchain (simulated).
		</p>
	</div>
</div>
