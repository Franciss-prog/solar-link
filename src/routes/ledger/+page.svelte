<script lang="ts">
	import { fly } from 'svelte/transition';
	import Coins from 'lucide-svelte/icons/coins';
	import ShieldCheck from 'lucide-svelte/icons/shield-check';
	import BlockchainBlock from '$components/BlockchainBlock.svelte';
	import { buildInitialLedger, mineLedgerBlock } from '$data/mockLedger';
	import {
		generateHourlyForecast,
		recommendReservation,
		summarizePeriods
	} from '$data/mockForecast';
	import { sellers, transactions } from '$stores/simulation';

	const hourlyForecast = generateHourlyForecast();
	const periods = summarizePeriods(hourlyForecast);
	const recommendation = recommendReservation(periods[0] ?? null);
	const aiRecommendationText = periods[0]
		? `Recommended reserving ${recommendation.recommendedCredits} credits ahead of the ${periods[0].label} window (avg ${periods[0].avgKwh} kWh/hr).`
		: 'No peak period detected in this forecast cycle.';

	let blocks = $state(buildInitialLedger($transactions, $sellers, aiRecommendationText));
	let justMined = $state(false);
	let mineTimeout: ReturnType<typeof setTimeout> | undefined;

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

<section class="space-y-6">
	<div class="hero-band p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h1 class="ledger-font text-3xl font-semibold sm:text-4xl">Blockchain Ledger View</h1>
				<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
					Tamper-resistant simulation of Community Energy Pool records — shared credit transactions,
					community allocations, and logged AI recommendations.
				</p>
			</div>
			<button
				class="rounded-md bg-[var(--color-brass)] px-4 py-2 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)]"
				onclick={mineNewBlock}
			>
				Mine New Block
			</button>
		</div>
	</div>

	<div class="grid grid-cols-3 gap-3">
		<div class="card-surface p-4 text-center">
			<p class="ledger-font text-2xl font-bold text-[var(--color-ink)]">{typeCounts.transaction}</p>
			<p class="mt-1 text-xs text-[var(--color-ink-soft)]">Shared Transactions</p>
		</div>
		<div class="card-surface p-4 text-center">
			<p class="ledger-font text-2xl font-bold text-[var(--color-purple-accent)]">
				{typeCounts.allocation}
			</p>
			<p class="mt-1 text-xs text-[var(--color-ink-soft)]">Community Allocations</p>
		</div>
		<div class="card-surface p-4 text-center">
			<p class="ledger-font text-2xl font-bold text-[var(--color-brass)]">{typeCounts['ai-log']}</p>
			<p class="mt-1 text-xs text-[var(--color-ink-soft)]">AI Recommendation Logs</p>
		</div>
	</div>

	<div class="card-surface p-5">
		<p class="mb-3 flex items-center gap-2 text-sm text-[var(--color-ink-soft)]">
			<Coins size={14} class="text-[var(--color-brass)]" />
			Chain depth:
			<span class="ledger-font font-semibold text-[var(--color-ink)]">{blocks.length} blocks</span>
			{#if justMined}
				<span class="seal h-5 w-5 text-[0.6rem]">✓</span>
			{/if}
		</p>
		<div class="overflow-x-auto pb-2">
			{#each blocks as block, i (block.hash)}
				<div in:fly={{ y: 12, duration: 320 }}>
					<BlockchainBlock {block} isLast={i === blocks.length - 1} />
				</div>
			{/each}
		</div>

		<p
			class="mt-4 flex items-center gap-2 border-t border-[var(--color-rule)] pt-4 text-xs text-[var(--color-ink-soft)]"
		>
			<ShieldCheck size={14} class="text-[var(--color-brass)]" />
			All transactions are immutable and recorded on the blockchain (simulated).
		</p>
	</div>
</section>
