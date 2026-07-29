<script lang="ts">
	import { fly } from 'svelte/transition';
	import BlockchainBlock from '$components/BlockchainBlock.svelte';
	import { sellers, transactions } from '$stores/simulation';

	const hashChars = 'abcdef0123456789';

	function fakeHash() {
		return Array.from(
			{ length: 40 },
			() => hashChars[Math.floor(Math.random() * hashChars.length)]
		).join('');
	}

	function buildInitialBlocks() {
		return Array.from({ length: 6 }, (_, i) => {
			const tx = $transactions[i] ?? {
				sender: $sellers[0]?.name ?? 'Community Energy Pool',
				receiver: 'You',
				credits: 1
			};

			return {
				index: i + 1,
				timestamp: new Date(Date.now() - (6 - i) * 60_000).toLocaleTimeString(),
				sender: tx.sender,
				receiver: tx.receiver,
				credits: tx.credits,
				hash: fakeHash()
			};
		});
	}

	let blocks = $state(buildInitialBlocks());
	let justMined = $state(false);
	let mineTimeout: ReturnType<typeof setTimeout> | undefined;

	function mineNewBlock() {
		const contributors = $sellers.length
			? $sellers.map((seller: { name: string }) => seller.name)
			: ['Community Energy Pool'];
		const sender = contributors[Math.floor(Math.random() * contributors.length)];
		const receiverOptions = ['You', ...contributors];
		const receiver = receiverOptions[Math.floor(Math.random() * receiverOptions.length)];

		const newBlock = {
			index: blocks.length + 1,
			timestamp: new Date().toLocaleTimeString(),
			sender,
			receiver,
			credits: +(Math.random() * 9 + 1).toFixed(1),
			hash: fakeHash()
		};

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
					Tamper-resistant simulation of Community Energy Pool credit records.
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

	<div class="card-surface p-5">
		<p class="mb-3 flex items-center gap-2 text-sm text-[var(--color-ink-soft)]">
			Chain depth: <span class="ledger-font font-semibold text-[var(--color-ink)]"
				>{blocks.length} blocks</span
			>
			{#if justMined}
				<span class="seal h-5 w-5 text-[0.6rem]">✓</span>
			{/if}
		</p>
		<div class="space-y-4 overflow-x-auto pb-2">
			{#each blocks as block, i (block.hash)}
				<div in:fly={{ y: 12, duration: 320 }}>
					<BlockchainBlock {block} isLast={i === blocks.length - 1} />
				</div>
			{/each}
		</div>
	</div>
</section>
