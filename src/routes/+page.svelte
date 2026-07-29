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
	<div class="hero-band p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<p class="text-xs tracking-wider text-[var(--color-brass)] uppercase">
					SDG 7: Affordable & Clean Energy
				</p>
				<h1 class="ledger-font mt-2 text-3xl font-semibold sm:text-4xl">
					Community Energy Dashboard
				</h1>
				<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
					Real-time neighborhood simulation for renewable credit exchange through the Community
					Energy Pool.
				</p>
			</div>
			<div class="cover-chip px-4 py-3 text-sm">
				<p class="flex items-center gap-2 text-[var(--color-cream-muted)]">
					<span class="live-dot"></span> Live feed update: {tickerTime}
				</p>
				<p class="ledger-font mt-1 font-semibold text-[var(--color-brass)]">
					You have {energy.excessCredits.toFixed(1)} credits to share
				</p>
			</div>
		</div>
	</div>

	<div class="ledger-strip">
		<EnergyCard
			title="Solar Generated"
			value={energy.solarGenerated.toFixed(1)}
			unit="kWh"
			icon={Sun}
			accent="#FCA921"
			progress={solarProgress}
			subtitle="Panel output across the last 60 minutes"
		/>
		<EnergyCard
			title="Household Consumed"
			value={energy.householdConsumed.toFixed(1)}
			unit="kWh"
			icon={Home}
			accent={energy.householdConsumed > energy.solarGenerated ? '#B3261E' : '#7951D8'}
			progress={consumptionProgress}
			subtitle="Includes HVAC, appliances, and EV charging"
		/>
		<EnergyCard
			title="Excess Credits Available"
			value={energy.excessCredits.toFixed(1)}
			unit="credits"
			icon={Zap}
			accent="#FCA921"
			progress={creditProgress}
			subtitle="Route through the Community Energy Pool"
		/>
	</div>

	<div class="grid gap-4 lg:grid-cols-[1.2fr,0.8fr]">
		<div class="card-surface p-5">
			<div class="mb-3 flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">Community Transaction Feed</h2>
			</div>
			<div>
				{#each dashboardTransactions as tx (tx.id)}
					<TransactionRow {tx} />
				{/each}
			</div>
		</div>

		<div class="card-surface p-5">
			<h2 class="text-lg font-semibold text-[var(--color-ink)]">Pool Status</h2>
			<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
				The dashboard is centered on the Community Energy Pool, so this view stays user-neutral.
			</p>

			{#if energy.householdConsumed > energy.solarGenerated}
				<p
					class="mt-4 rounded-lg border border-[rgba(179,38,30,0.4)] bg-[rgba(179,38,30,0.08)] px-3 py-2 text-sm text-[var(--color-danger)]"
				>
					Alert: Current consumption is above generation. Consider buying credits.
				</p>
			{/if}
		</div>
	</div>

	<div class="card-surface p-5">
		<div class="mb-3 flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
			<h2 class="text-lg font-semibold text-[var(--color-ink)]">Energy Insights</h2>
			<span
				class="rounded-full border border-[var(--color-rule)] px-2 py-0.5 text-xs tracking-wider text-[var(--color-ink-soft)] uppercase"
				>AI Simulated</span
			>
		</div>
		<div class="grid gap-3 md:grid-cols-3">
			{#each insights as insight (insight.id)}
				<div class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-4">
					<div class="mb-2 flex items-center gap-2">
						<span style={`color: ${insight.accent}`}>
							<insight.icon size={18} />
						</span>
						<p class="text-sm font-semibold text-[var(--color-ink)]">{insight.title}</p>
					</div>
					<p class="text-sm text-[var(--color-ink-soft)]">{insight.text}</p>
				</div>
			{/each}
		</div>
	</div>
</section>
