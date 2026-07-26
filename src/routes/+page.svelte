<script>
	// @ts-nocheck
	import { onMount } from 'svelte';
	import Home from 'lucide-svelte/icons/home';
	import Sun from 'lucide-svelte/icons/sun';
	import Zap from 'lucide-svelte/icons/zap';
	import EnergyCard from '$components/EnergyCard.svelte';
	import TransactionRow from '$components/TransactionRow.svelte';
	import { baseEnergyState, getNextEnergyState } from '$data/mockEnergy';
	import { generateEnergyInsights } from '$data/mockInsights';
	import { sampleUsers } from '$data/mockUsers';
	import { transactions } from '$stores/simulation';

	let energy = $state({ ...baseEnergyState });
	let tickerTime = $state(new Date().toLocaleTimeString());
	let insights = $state(generateEnergyInsights(baseEnergyState));

	const solarProgress = $derived(Math.min(100, (energy.solarGenerated / 60) * 100));
	const consumptionProgress = $derived(Math.min(100, (energy.householdConsumed / 60) * 100));
	const creditProgress = $derived(Math.min(100, (energy.excessCredits / 25) * 100));
	const dashboardTransactions = $derived(
		$transactions.slice(0, 4).map((tx, index) => ({
			...tx,
			receiver:
				tx.receiver === 'You'
					? (sampleUsers[index % sampleUsers.length]?.name ?? 'Listed User')
					: tx.receiver
		}))
	);

	onMount(() => {
		const interval = setInterval(() => {
			energy = getNextEnergyState(energy);
			tickerTime = new Date().toLocaleTimeString();
			insights = generateEnergyInsights(energy);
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
					Real-time neighborhood simulation for renewable credit exchange through the Main Solar
					Hub.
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
			icon={Sun}
			accent="#F59E0B"
			progress={solarProgress}
			subtitle="Panel output across the last 60 minutes"
		/>
		<EnergyCard
			title="Household Consumed"
			value={energy.householdConsumed.toFixed(1)}
			unit="kWh"
			icon={Home}
			accent={energy.householdConsumed > energy.solarGenerated ? '#EF4444' : '#10B981'}
			progress={consumptionProgress}
			subtitle="Includes HVAC, appliances, and EV charging"
		/>
		<EnergyCard
			title="Excess Credits Available"
			value={energy.excessCredits.toFixed(1)}
			unit="credits"
			icon={Zap}
			accent="#F59E0B"
			progress={creditProgress}
			subtitle="Route through the Main Solar Hub"
		/>
	</div>

	<div class="grid gap-4 lg:grid-cols-[1.2fr,0.8fr]">
		<div class="card-surface p-5">
			<div class="mb-3 flex items-center justify-between">
				<h2 class="text-lg font-semibold">Community Transaction Feed</h2>
			</div>
			<div>
				{#each dashboardTransactions as tx (tx.id)}
					<TransactionRow {tx} />
				{/each}
			</div>
		</div>

		<div class="card-surface p-5">
			<h2 class="text-lg font-semibold">Hub Status</h2>
			<p class="mt-2 text-sm text-[var(--color-text-muted)]">
				The dashboard is now centered on the Main Solar Hub, so this view stays user-neutral.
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

	<div class="card-surface p-5">
		<div class="mb-3 flex items-center justify-between">
			<h2 class="text-lg font-semibold">Energy Insights</h2>
			<span class="text-xs tracking-wider text-[var(--color-text-muted)] uppercase"
				>AI Simulated</span
			>
		</div>
		<div class="grid gap-3 md:grid-cols-3">
			{#each insights as insight (insight.id)}
				<div class="rounded-xl border border-[var(--color-muted-border)] p-4">
					<div class="mb-2 flex items-center gap-2">
						<span style={`color: ${insight.accent}`}>
							<insight.icon size={18} />
						</span>
						<p class="text-sm font-semibold text-[var(--color-text-primary)]">{insight.title}</p>
					</div>
					<p class="text-sm text-[var(--color-text-muted)]">{insight.text}</p>
				</div>
			{/each}
		</div>
	</div>
</section>
