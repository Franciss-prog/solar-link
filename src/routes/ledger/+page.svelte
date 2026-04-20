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
				sender: 'Genesis Node',
				receiver: 'Community Pool',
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

	function mineNewBlock() {
		const candidates = [
			'You',
			...$sellers.map((seller: { name: string }) => seller.name),
			'Community Pool'
		];
		const sender = candidates[Math.floor(Math.random() * candidates.length)];
		let receiver = candidates[Math.floor(Math.random() * candidates.length)];
		if (receiver === sender) {
			receiver = 'You';
		}

		const newBlock = {
			index: blocks.length + 1,
			timestamp: new Date().toLocaleTimeString(),
			sender,
			receiver,
			credits: +(Math.random() * 9 + 1).toFixed(1),
			hash: fakeHash()
		};

		blocks = [...blocks, newBlock];
	}
</script>

<section class="space-y-6">
	<div class="card-surface p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h1 class="text-3xl font-extrabold sm:text-4xl">Blockchain Ledger View</h1>
				<p class="mt-2 text-sm text-[var(--color-text-muted)]">
					Tamper-resistant simulation of peer-to-peer credit records.
				</p>
			</div>
			<button
				class="rounded-lg bg-[var(--color-blockchain)] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
				onclick={mineNewBlock}
			>
				Mine New Block
			</button>
		</div>
	</div>

	<div class="card-surface p-5">
		<p class="mb-3 text-sm text-[var(--color-text-muted)]">
			Chain depth: <span class="font-semibold text-[var(--color-blockchain)]"
				>{blocks.length} blocks</span
			>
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
