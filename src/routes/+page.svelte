<script>
	import { onMount } from 'svelte';
	import EnergyCard from '$components/EnergyCard.svelte';
	import TransactionRow from '$components/TransactionRow.svelte';
	import { baseEnergyState, getNextEnergyState } from '$data/mockEnergy';
	import { transactions, walletCredits } from '$stores/simulation';

	let energy = $state({ ...baseEnergyState });
	let tickerTime = $state(new Date().toLocaleTimeString());

	const solarProgress = $derived(Math.min(100, (energy.solarGenerated / 60) * 100));
	const consumptionProgress = $derived(Math.min(100, (energy.householdConsumed / 60) * 100));
	const creditProgress = $derived(Math.min(100, (energy.excessCredits / 25) * 100));

	onMount(() => {
		const interval = setInterval(() => {
			energy = getNextEnergyState(energy);
			tickerTime = new Date().toLocaleTimeString();
		}, 4000);

		return () => clearInterval(interval);
	});
</script>

<section class="space-y-6">
	<div class="card-surface p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<p class="text-xs tracking-wider text-[var(--color-text-muted)] uppercase">
					SDG 7: Affordable & Clean Energy
				</p>
				<h1 class="mt-2 text-3xl font-extrabold text-[var(--color-text-primary)] sm:text-4xl">
					Community Energy Dashboard
				</h1>
				<p class="mt-2 text-sm text-[var(--color-text-muted)]">
					Real-time neighborhood simulation for renewable credit exchange.
				</p>
			</div>
			<div
				class="rounded-xl border border-[var(--color-muted-border)] bg-[rgba(16,185,129,0.08)] px-4 py-3 text-sm"
			>
				<p class="flex items-center gap-2 text-[var(--color-text-muted)]">
					<span class="live-dot"></span> Live feed update: {tickerTime}
				</p>
				<p class="mt-1 font-semibold text-[var(--color-leaf)]">
					You have {energy.excessCredits.toFixed(1)} credits to share
				</p>
			</div>
		</div>
	</div>

	<div class="grid gap-4 md:grid-cols-3">
		<EnergyCard
			title="Solar Generated"
			value={energy.solarGenerated.toFixed(1)}
			unit="kWh"
			icon="☀️"
			accent="#F59E0B"
			progress={solarProgress}
			subtitle="Panel output across the last 60 minutes"
		/>
		<EnergyCard
			title="Household Consumed"
			value={energy.householdConsumed.toFixed(1)}
			unit="kWh"
			icon="🏠"
			accent={energy.householdConsumed > energy.solarGenerated ? '#EF4444' : '#10B981'}
			progress={consumptionProgress}
			subtitle="Includes HVAC, appliances, and EV charging"
		/>
		<EnergyCard
			title="Excess Credits Available"
			value={energy.excessCredits.toFixed(1)}
			unit="credits"
			icon="⚡"
			accent="#F59E0B"
			progress={creditProgress}
			subtitle="Share with neighbors via the marketplace"
		/>
	</div>

	<div class="grid gap-4 lg:grid-cols-[1.2fr,0.8fr]">
		<div class="card-surface p-5">
			<div class="mb-3 flex items-center justify-between">
				<h2 class="text-lg font-semibold">Community Transaction Feed</h2>
				<a href="/marketplace" class="text-sm text-[var(--color-leaf)] hover:underline"
					>Open marketplace</a
				>
			</div>
			<div>
				{#each $transactions.slice(0, 4) as tx (tx.id)}
					<TransactionRow {tx} />
				{/each}
			</div>
		</div>

		<div class="card-surface p-5">
			<h2 class="text-lg font-semibold">Your Wallet Snapshot</h2>
			<p class="mt-3 text-3xl font-extrabold text-[var(--color-leaf)]">
				{$walletCredits.toFixed(1)} credits
			</p>
			<p class="mt-2 text-sm text-[var(--color-text-muted)]">
				Use credits for future consumption peaks or share back with the community pool.
			</p>

			{#if energy.householdConsumed > energy.solarGenerated}
				<p
					class="mt-4 rounded-lg border border-[rgba(239,68,68,0.5)] bg-[rgba(239,68,68,0.1)] px-3 py-2 text-sm text-[var(--color-danger)]"
				>
					Alert: Current consumption is above generation. Consider buying credits.
				</p>
			{/if}
		</div>
	</div>
</section>
