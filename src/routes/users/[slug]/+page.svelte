<script lang="ts">
	import { page } from '$app/state';
	import { formatPhp } from '$lib/utils/currency';
	import CreditListing from '$components/CreditListing.svelte';
	import TransactionRow from '$components/TransactionRow.svelte';
	import { buyCreditsForMember, communityMembers, sellers, transactions } from '$stores/simulation';

	type Seller = {
		id: string;
		name: string;
		credits: number;
		price: number;
		distanceKm: number;
	};

	type Transaction = {
		id: string;
		receiver: string;
	};

	type Member = { slug: string; name: string; area: string; type: string; walletCredits: number };

	type PaymentMethod = 'coins' | 'gcash' | 'eth';
	const creditToKwh = 0.85;

	const typeLabels: Record<string, string> = {
		household: 'Household',
		school: 'School',
		barangay: 'Barangay',
		business: 'Small Business',
		boarding_house: 'Boarding House'
	};

	const paymentMethods: Array<{ value: PaymentMethod; label: string; hint: string }> = [
		{ value: 'coins', label: 'Coins', hint: 'Simulated wallet balance' },
		{ value: 'gcash', label: 'GCash', hint: 'Simulation only' },
		{ value: 'eth', label: 'ETH', hint: 'Simulation only' }
	];

	const user = $derived(
		($communityMembers as Member[]).find((member) => member.slug === page.params.slug) ?? null
	);
	const recentUserTransactions = $derived(
		($transactions as Transaction[]).filter((tx) => tx.receiver === user?.name).slice(0, 8)
	);

	let modalOpen = $state(false);
	let selectedSeller = $state<Seller | null>(null);
	let quantity = $state(1);
	let successMessage = $state('');
	let errorMessage = $state('');
	let paymentMethod = $state<PaymentMethod>('coins');
	let dialogEl = $state<HTMLDivElement | null>(null);
	let lastTrigger: HTMLElement | null = null;
	const availableSolarKwh = $derived(
		selectedSeller ? +(selectedSeller.credits * creditToKwh).toFixed(1) : 0
	);
	const maxCreditsBySolar = $derived(
		selectedSeller ? Math.max(1, Math.floor(availableSolarKwh / creditToKwh)) : 1
	);
	const suggestedEnergyKwh = $derived(+(quantity * creditToKwh).toFixed(1));

	$effect(() => {
		if (quantity > maxCreditsBySolar) {
			quantity = maxCreditsBySolar;
		}
	});

	function openBuyModal(seller: Seller) {
		lastTrigger = document.activeElement as HTMLElement | null;
		selectedSeller = seller;
		quantity = 1;
		paymentMethod = 'coins';
		errorMessage = '';
		modalOpen = true;
	}

	function closeModal() {
		modalOpen = false;
		lastTrigger?.focus();
	}

	function trapFocus(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			closeModal();
			return;
		}

		if (event.key !== 'Tab' || !dialogEl) return;

		const focusable = dialogEl.querySelectorAll<HTMLElement>(
			'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
		);
		if (focusable.length === 0) return;

		const first = focusable[0];
		const last = focusable[focusable.length - 1];

		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	$effect(() => {
		if (modalOpen && dialogEl) {
			const firstFocusable = dialogEl.querySelector<HTMLElement>(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			);
			firstFocusable?.focus();
		}
	});

	function confirmBuy() {
		if (!selectedSeller || !user) return;
		if (quantity > maxCreditsBySolar) {
			errorMessage = `Purchase limit reached. You can only buy up to ${maxCreditsBySolar} credits with the current solar energy.`;
			successMessage = '';
			return;
		}

		const result = buyCreditsForMember(selectedSeller.id, quantity, user.name);
		const methodLabel =
			paymentMethods.find((entry) => entry.value === paymentMethod)?.label ?? 'Coins';

		if (!result.ok) {
			errorMessage = result.reason ?? 'Purchase could not be completed.';
			successMessage = '';
			return;
		}

		errorMessage = '';
		successMessage = `Success: ${user.name} bought +${quantity} credits using ${methodLabel} (simulation only). Suggested energy top-up: ${suggestedEnergyKwh.toFixed(1)} kWh.`;
		if (result.ok) {
			closeModal();
		}
	}
</script>

{#if !user}
	<section class="card-surface p-6">
		<h1 class="text-2xl font-bold text-[var(--color-ink)]">User not found</h1>
		<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
			This path does not match the sample users list.
		</p>
		<a
			href="/users"
			class="mt-4 inline-block text-sm font-semibold text-[var(--color-brass)] hover:underline"
			>View sample users</a
		>
	</section>
{:else}
	<section class="space-y-6">
		<div class="hero-band p-6">
			<div class="flex flex-wrap items-center justify-between gap-4">
				<div>
					<p class="text-sm text-[var(--color-cream-muted)]">User POV Hub</p>
					<h1 class="ledger-font mt-2 text-3xl font-semibold sm:text-4xl">
						{user.name}
					</h1>
					<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
						Buying credits from the Community Energy Pool as a neighborhood user.
					</p>
				</div>
				<div class="flex items-start gap-3">
					<div class="cover-chip px-4 py-3 text-right">
						<p class="text-xs text-[var(--color-cream-muted)]">Wallet</p>
						<p class="ledger-font text-sm font-semibold text-[var(--color-brass)]">
							{user.walletCredits.toFixed(1)} credits
						</p>
						<a
							href={`/share?from=${user.slug}`}
							class="mt-1 inline-block text-xs font-semibold text-[var(--color-purple-accent-light)] hover:underline"
						>
							Share credits →
						</a>
					</div>
					<div class="cover-chip px-4 py-3 text-right">
						<p class="text-xs text-[var(--color-cream-muted)]">Area</p>
						<p class="text-sm font-semibold text-[var(--color-cream-text)]">{user.area}</p>
						<p class="mt-1 text-xs text-[var(--color-brass)]">
							{typeLabels[user.type] ?? 'Household'}
						</p>
					</div>
				</div>
			</div>
		</div>

		{#if successMessage}
			<p
				class="flex items-center gap-2 rounded-lg border border-transparent bg-[var(--color-brass)] px-4 py-2 text-sm font-medium text-[var(--color-cover-deep)]"
			>
				<span
					class="seal h-5 w-5 shrink-0 bg-[var(--color-cover-deep)] text-[0.6rem] text-[var(--color-brass)]"
					>✓</span
				>
				{successMessage}
			</p>
		{/if}

		{#if errorMessage}
			<p
				class="rounded-lg border border-[rgba(179,38,30,0.5)] bg-[rgba(179,38,30,0.1)] px-4 py-2 text-sm text-[var(--color-danger)]"
			>
				{errorMessage}
			</p>
		{/if}

		<div class="grid gap-4 lg:grid-cols-[1.4fr,0.8fr]">
			<div class="grid gap-4 sm:grid-cols-2">
				{#each $sellers as seller (seller.id)}
					<CreditListing {seller} onBuy={openBuyModal} />
				{/each}
			</div>

			<div class="card-surface h-fit p-5">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">
					{user.name}'s Recent Purchases
				</h2>
				<p class="mt-1 mb-3 text-xs text-[var(--color-ink-soft)]">
					Only transactions made from this user POV.
				</p>
				<div>
					{#if recentUserTransactions.length === 0}
						<p
							class="rounded-lg border border-[var(--color-rule)] px-3 py-2 text-sm text-[var(--color-ink-soft)]"
						>
							No purchases yet. Buy credits to create the first transaction.
						</p>
					{:else}
						{#each recentUserTransactions as tx (tx.id)}
							<TransactionRow {tx} />
						{/each}
					{/if}
				</div>
			</div>
		</div>
	</section>

	{#if modalOpen && selectedSeller}
		<div
			class="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(23,10,56,0.72)] px-4"
			role="presentation"
		>
			<div class="absolute inset-0" aria-hidden="true" onclick={closeModal}></div>
			<div
				bind:this={dialogEl}
				class="card-surface relative w-full max-w-md p-6"
				role="dialog"
				tabindex="-1"
				aria-modal="true"
				aria-labelledby="buy-modal-title"
				onkeydown={trapFocus}
			>
				<h2 id="buy-modal-title" class="text-xl font-bold text-[var(--color-ink)]">
					Confirm Credit Purchase
				</h2>
				<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
					{user.name} buys credits from the
					<span class="font-semibold text-[var(--color-ink)]">{selectedSeller.name}</span>.
				</p>

				<label class="mt-4 block text-sm">
					<span class="mb-1 block text-[var(--color-ink-soft)]">Credits to buy</span>
					<input
						type="range"
						min="1"
						max={maxCreditsBySolar}
						bind:value={quantity}
						class="w-full accent-[var(--color-brass)]"
					/>
					<span class="ledger-font mt-1 block font-semibold text-[var(--color-ink)]"
						>{quantity} credits</span
					>
					<p class="mt-1 text-xs text-[var(--color-ink-soft)]">
						Solar limit: {availableSolarKwh.toFixed(1)} kWh available ({maxCreditsBySolar} credits max)
					</p>
				</label>

				<label class="mt-4 block text-sm">
					<span class="mb-1 block text-[var(--color-ink-soft)]">Payment method</span>
					<select
						bind:value={paymentMethod}
						class="w-full rounded-md border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-[var(--color-ink)]"
					>
						{#each paymentMethods as method (method.value)}
							<option value={method.value} class="bg-[var(--color-page)] text-[var(--color-ink)]"
								>{method.label} - {method.hint}</option
							>
						{/each}
					</select>
					<p class="mt-2 text-xs text-[var(--color-ink-soft)]">
						For simulation purposes only. No real payment is processed.
					</p>
				</label>

				<p class="mt-3 text-sm text-[var(--color-ink-soft)]">
					Estimated total: <span class="ledger-font font-semibold text-[var(--color-ink)]"
						>{formatPhp(quantity * selectedSeller.price)}</span
					>
				</p>

				<div
					class="mt-4 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-3 text-sm"
				>
					<p class="text-[var(--color-ink-soft)]">Energy offer</p>
					<p class="ledger-font mt-1 font-semibold text-[var(--color-purple-accent)]">
						Buy up to {suggestedEnergyKwh.toFixed(1)} kWh of energy using these credits.
					</p>
					<p class="mt-1 text-xs text-[var(--color-ink-soft)]">
						This suggestion updates live and is capped by available solar energy.
					</p>
				</div>

				<div class="mt-6 flex gap-3">
					<button
						class="w-full rounded-md border border-[var(--color-rule)] px-4 py-2 text-sm text-[var(--color-ink)]"
						onclick={closeModal}
					>
						Cancel
					</button>
					<button
						class="w-full rounded-md bg-[var(--color-brass)] px-4 py-2 text-sm font-semibold text-[var(--color-cover-deep)] hover:bg-[var(--color-brass-bright)]"
						onclick={confirmBuy}
					>
						Confirm Buy
					</button>
				</div>
			</div>
		</div>
	{/if}
{/if}
