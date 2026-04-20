<script lang="ts">
	import CreditListing from '$components/CreditListing.svelte';
	import TransactionRow from '$components/TransactionRow.svelte';
	import { buyCredits, sellers, transactions, walletCredits } from '$stores/simulation';

	type Seller = {
		id: string;
		name: string;
		credits: number;
		price: number;
		distanceKm: number;
	};

	let modalOpen = $state(false);
	let selectedSeller = $state<Seller | null>(null);
	let quantity = $state(1);
	let feedback = $state('');

	function openBuyModal(seller: Seller) {
		selectedSeller = seller;
		quantity = 1;
		feedback = '';
		modalOpen = true;
	}

	function confirmBuy() {
		if (!selectedSeller) return;
		const result = buyCredits(selectedSeller.id, quantity);
		feedback = result.ok
			? `Purchase completed: +${quantity} credits added to your wallet.`
			: (result.reason ?? 'Purchase could not be completed.');
		if (result.ok) {
			modalOpen = false;
		}
	}
</script>

<section class="space-y-6">
	<div class="card-surface p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h1 class="text-3xl font-extrabold text-[var(--color-text-primary)] sm:text-4xl">
					Credit Marketplace
				</h1>
				<p class="mt-2 text-sm text-[var(--color-text-muted)]">
					Buy renewable credits directly from nearby households.
				</p>
			</div>
			<div
				class="rounded-xl border border-[var(--color-muted-border)] bg-[rgba(16,185,129,0.08)] px-4 py-3 text-right"
			>
				<p class="text-xs text-[var(--color-text-muted)]">Current wallet</p>
				<p class="text-lg font-bold text-[var(--color-leaf)]">
					{$walletCredits.toFixed(1)} credits
				</p>
			</div>
		</div>
	</div>

	{#if feedback}
		<p
			class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(30,41,59,0.7)] px-4 py-2 text-sm text-[var(--color-text-muted)]"
		>
			{feedback}
		</p>
	{/if}

	<div class="grid gap-4 lg:grid-cols-[1.4fr,0.8fr]">
		<div class="grid gap-4 sm:grid-cols-2">
			{#each $sellers as seller (seller.id)}
				<CreditListing {seller} onBuy={openBuyModal} />
			{/each}
		</div>

		<div class="card-surface h-fit p-5">
			<h2 class="text-lg font-semibold">Recent Transactions</h2>
			<p class="mt-1 mb-3 text-xs text-[var(--color-text-muted)]">
				Purchases and shared credits in your network.
			</p>
			<div>
				{#each $transactions.slice(0, 8) as tx (tx.id)}
					<TransactionRow {tx} />
				{/each}
			</div>
		</div>
	</div>
</section>

{#if modalOpen && selectedSeller}
	<div
		class="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(15,23,42,0.75)] px-4"
		role="presentation"
	>
		<div
			class="absolute inset-0"
			role="button"
			tabindex="0"
			aria-label="Close modal"
			onclick={() => (modalOpen = false)}
			onkeydown={(event) => event.key === 'Escape' && (modalOpen = false)}
		></div>
		<div
			class="card-surface relative w-full max-w-md p-6"
			role="dialog"
			tabindex="-1"
			aria-modal="true"
		>
			<h2 class="text-xl font-bold">Confirm Credit Purchase</h2>
			<p class="mt-2 text-sm text-[var(--color-text-muted)]">
				Buy credits from <span class="font-semibold text-[var(--color-text-primary)]"
					>{selectedSeller.name}</span
				>.
			</p>

			<label class="mt-4 block text-sm">
				<span class="mb-1 block text-[var(--color-text-muted)]">Credits to buy</span>
				<input
					type="range"
					min="1"
					max={Math.max(1, Math.floor(selectedSeller.credits))}
					bind:value={quantity}
					class="w-full accent-[var(--color-leaf)]"
				/>
				<span class="mt-1 block text-[var(--color-text-primary)]">{quantity} credits</span>
			</label>

			<p class="mt-3 text-sm text-[var(--color-text-muted)]">
				Estimated total: <span class="font-semibold text-[var(--color-text-primary)]"
					>${(quantity * selectedSeller.price).toFixed(2)}</span
				>
			</p>

			<div class="mt-6 flex gap-3">
				<button
					class="w-full rounded-lg border border-[var(--color-muted-border)] px-4 py-2 text-sm"
					onclick={() => (modalOpen = false)}
				>
					Cancel
				</button>
				<button
					class="w-full rounded-lg bg-[var(--color-leaf)] px-4 py-2 text-sm font-semibold text-[var(--color-night)]"
					onclick={confirmBuy}
				>
					Confirm Buy
				</button>
			</div>
		</div>
	</div>
{/if}
