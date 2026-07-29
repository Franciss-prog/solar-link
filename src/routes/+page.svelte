<script>
	// @ts-nocheck
	import { onMount } from 'svelte';
	import Home from 'lucide-svelte/icons/home';
	import Sun from 'lucide-svelte/icons/sun';
	import Zap from 'lucide-svelte/icons/zap';
	import Gauge from 'lucide-svelte/icons/gauge';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import Lightbulb from 'lucide-svelte/icons/lightbulb';
	import Leaf from 'lucide-svelte/icons/leaf';
	import Wallet from 'lucide-svelte/icons/wallet';
	import EnergyCard from '$components/EnergyCard.svelte';
	import TransactionRow from '$components/TransactionRow.svelte';
	import { baseEnergyState, getNextEnergyState } from '$data/mockEnergy';
	import { generateEnergyInsights } from '$data/mockInsights';
	import {
		classifyDemandLevel,
		generateHourlyForecast,
		recommendReservation,
		summarizePeriods
	} from '$data/mockForecast';
	import { sampleUsers } from '$data/mockUsers';
	import { reserveCredits, reservedCredits, transactions } from '$stores/simulation';

	let energy = $state({ ...baseEnergyState });
	let tickerTime = $state(new Date().toLocaleTimeString());
	let insights = $state(generateEnergyInsights(baseEnergyState));

	// Session-running totals — start from a plausible "since midnight"
	// baseline (like the live energy state itself) and grow gradually with
	// each tick, rather than starting at an empty-looking zero.
	let creditsEarnedToday = $state(+(baseEnergyState.excessCredits * 1.6).toFixed(1));
	let creditsUsedToday = $state(+(baseEnergyState.householdConsumed * 0.35).toFixed(1));
	let renewableContributionToday = $state(+(baseEnergyState.solarGenerated * 2.1).toFixed(1));

	// Demand forecast — generated once per visit (like the dedicated Forecast
	// page) rather than jittering on every 4s energy tick.
	const hourlyForecast = generateHourlyForecast();
	const periods = summarizePeriods(hourlyForecast);
	const peakPeriod = periods[0] ?? null;
	const demandLevel = classifyDemandLevel(hourlyForecast);
	const recommendation = recommendReservation(peakPeriod);

	let reserveFeedback = $state('');
	let reserveError = $state('');

	const solarProgress = $derived(Math.min(100, (energy.solarGenerated / 60) * 100));
	const consumptionProgress = $derived(Math.min(100, (energy.householdConsumed / 60) * 100));
	const creditProgress = $derived(Math.min(100, (energy.excessCredits / 25) * 100));
	const earnedProgress = $derived(Math.min(100, (creditsEarnedToday / 40) * 100));
	const usedProgress = $derived(Math.min(100, (creditsUsedToday / 20) * 100));
	const contributionProgress = $derived(Math.min(100, (renewableContributionToday / 150) * 100));
	const dashboardTransactions = $derived(
		$transactions.slice(0, 4).map((tx, index) => ({
			...tx,
			receiver:
				tx.receiver === 'You'
					? (sampleUsers[index % sampleUsers.length]?.name ?? 'Listed User')
					: tx.receiver
		}))
	);

	const demandLevelClasses = $derived(
		{
			Peak: 'bg-[var(--color-brass)] text-[var(--color-cover-deep)]',
			High: 'bg-[rgba(252,169,33,0.18)] text-[var(--color-brass)]',
			Moderate: 'bg-[rgba(121,81,216,0.14)] text-[var(--color-purple-accent)]',
			Low: 'bg-[var(--color-page-muted)] text-[var(--color-ink-soft)]'
		}[demandLevel.label] ?? 'bg-[var(--color-page-muted)] text-[var(--color-ink-soft)]'
	);

	function handleReserve() {
		const result = reserveCredits(recommendation.recommendedCredits);
		if (!result.ok) {
			reserveError = result.reason ?? 'Reservation failed.';
			reserveFeedback = '';
			return;
		}

		reserveError = '';
		reserveFeedback = `Reserved ${recommendation.recommendedCredits} credits ahead of the ${peakPeriod?.label ?? 'next peak'} window.`;
	}

	onMount(() => {
		const interval = setInterval(() => {
			energy = getNextEnergyState(energy);
			tickerTime = new Date().toLocaleTimeString();
			insights = generateEnergyInsights(energy);

			renewableContributionToday = +(
				renewableContributionToday +
				energy.solarGenerated * 0.06
			).toFixed(1);

			if (energy.excessCredits > 0) {
				creditsEarnedToday = +(creditsEarnedToday + energy.excessCredits * 0.06).toFixed(1);
			}

			const deficit = Math.max(0, energy.householdConsumed - energy.solarGenerated);
			if (deficit > 0) {
				creditsUsedToday = +(creditsUsedToday + deficit * 0.06).toFixed(1);
			}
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

	<div>
		<p class="mb-2 text-sm text-[var(--color-cream-muted)]">Since midnight</p>
		<div class="ledger-strip">
			<EnergyCard
				title="Credits Earned Today"
				value={creditsEarnedToday.toFixed(1)}
				unit="credits"
				icon={Wallet}
				accent="#FCA921"
				progress={earnedProgress}
				subtitle="Excess solar credits banked this session"
			/>
			<EnergyCard
				title="Credits Used Today"
				value={creditsUsedToday.toFixed(1)}
				unit="credits"
				icon={Zap}
				accent="#7951D8"
				progress={usedProgress}
				subtitle="Drawn from the pool when demand outran generation"
			/>
			<EnergyCard
				title="Renewable Contribution"
				value={renewableContributionToday.toFixed(1)}
				unit="kWh"
				icon={Leaf}
				accent="#FBC832"
				progress={contributionProgress}
				subtitle="Total solar output contributed this session"
			/>
		</div>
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

	<div class="grid gap-4 lg:grid-cols-[0.9fr,1.1fr]">
		<div class="card-surface p-5">
			<div class="mb-3 flex items-center gap-2">
				<Gauge size={18} class="text-[var(--color-brass)]" />
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">Community Demand</h2>
			</div>
			<div class="flex items-center justify-between">
				<p class="text-sm text-[var(--color-ink-soft)]">Right now ({demandLevel.hourLabel})</p>
				<span class={`rounded-full px-2.5 py-1 text-xs font-semibold ${demandLevelClasses}`}
					>{demandLevel.label}</span
				>
			</div>

			<div class="mt-4 border-t border-[var(--color-rule)] pt-4">
				<div class="mb-1 flex items-center gap-2 text-[var(--color-ink)]">
					<TrendingUp size={15} class="text-[var(--color-brass)]" />
					<p class="text-sm font-semibold">Next Peak Forecast</p>
				</div>
				{#if peakPeriod}
					<p class="text-sm text-[var(--color-ink-soft)]">
						<span class="font-semibold text-[var(--color-ink)]">{peakPeriod.label}</span> is
						projected to run
						<span class="ledger-font font-semibold text-[var(--color-brass)]"
							>{peakPeriod.avgKwh} kWh/hr</span
						> on average.
					</p>
				{/if}
				<a
					href="/forecast"
					class="mt-2 inline-block text-sm font-semibold text-[var(--color-brass)] hover:underline"
					>View full forecast →</a
				>
			</div>
		</div>

		<div class="card-surface p-5">
			<div class="mb-3 flex items-center justify-between">
				<div class="flex items-center gap-2">
					<Lightbulb size={18} class="text-[var(--color-brass)]" />
					<h2 class="text-lg font-semibold text-[var(--color-ink)]">AI Recommendation</h2>
				</div>
				<span
					class="rounded-full border border-[var(--color-rule)] px-2 py-0.5 text-xs tracking-wider text-[var(--color-ink-soft)] uppercase"
					>AI Simulated</span
				>
			</div>
			<p class="text-sm text-[var(--color-ink-soft)]">{recommendation.reason}</p>

			<div
				class="mt-3 flex items-center justify-between rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2"
			>
				<span class="text-sm text-[var(--color-ink-soft)]">Recommended reservation</span>
				<span class="ledger-font text-lg font-bold text-[var(--color-brass)]"
					>{recommendation.recommendedCredits} credits</span
				>
			</div>

			<div class="mt-3 flex gap-3">
				<button
					type="button"
					onclick={handleReserve}
					class="w-full rounded-md bg-[var(--color-brass)] px-4 py-2 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)]"
				>
					Reserve Now
				</button>
			</div>

			{#if $reservedCredits > 0}
				<p class="mt-2 text-xs text-[var(--color-ink-soft)]">
					Currently reserved: <span
						class="ledger-font font-semibold text-[var(--color-purple-accent)]"
						>{$reservedCredits.toFixed(1)} credits</span
					>
				</p>
			{/if}

			{#if reserveFeedback}
				<p
					class="mt-3 flex items-center gap-2 rounded-lg border border-transparent bg-[var(--color-brass)] px-3 py-2 text-sm font-medium text-[var(--color-cover-deep)]"
				>
					<span
						class="seal h-5 w-5 shrink-0 bg-[var(--color-cover-deep)] text-[0.6rem] text-[var(--color-brass)]"
						>✓</span
					>
					{reserveFeedback}
				</p>
			{/if}

			{#if reserveError}
				<p
					class="mt-3 rounded-lg border border-[rgba(179,38,30,0.5)] bg-[rgba(179,38,30,0.1)] px-3 py-2 text-sm text-[var(--color-danger)]"
				>
					{reserveError}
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
