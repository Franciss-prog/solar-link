<script>
	import { onMount } from 'svelte';
	import RefreshCw from 'lucide-svelte/icons/refresh-cw';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import {
		generateHourlyForecast,
		generateWeeklyOutlook,
		recommendReservation,
		summarizePeriods
	} from '$data/mockForecast';
	import {
		releaseReservation,
		reserveCredits,
		reservedCredits,
		walletCredits
	} from '$stores/simulation';

	let hourlyForecast = $state(generateHourlyForecast());
	let weeklyOutlook = $state(generateWeeklyOutlook());
	let generatedAt = $state(new Date().toLocaleTimeString());
	let reserveFeedback = $state('');
	let reserveError = $state('');

	const periods = $derived(summarizePeriods(hourlyForecast));
	const peakPeriods = $derived(periods.slice(0, 2));
	const recommendation = $derived(recommendReservation(periods[0] ?? null));
	const maxHourlyKwh = $derived(Math.max(...hourlyForecast.map((entry) => entry.projectedKwh), 1));
	const peakHours = $derived(new Set(peakPeriods.flatMap((period) => period.hours)));

	function regenerateForecast() {
		hourlyForecast = generateHourlyForecast();
		weeklyOutlook = generateWeeklyOutlook();
		generatedAt = new Date().toLocaleTimeString();
		reserveFeedback = '';
		reserveError = '';
	}

	function handleReserve() {
		const result = reserveCredits(recommendation.recommendedCredits);
		if (!result.ok) {
			reserveError = result.reason ?? 'Reservation failed.';
			reserveFeedback = '';
			return;
		}

		reserveError = '';
		reserveFeedback = `Reserved ${recommendation.recommendedCredits} credits ahead of the ${peakPeriods[0]?.label ?? 'next peak'} window.`;
	}

	function handleRelease() {
		releaseReservation();
		reserveFeedback = '';
		reserveError = '';
	}

	onMount(() => {
		generatedAt = new Date().toLocaleTimeString();
	});
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<p class="text-xs tracking-wider text-[var(--color-brass)] uppercase">AI Simulated</p>
				<h1 class="ledger-font mt-2 text-3xl font-semibold sm:text-4xl">Demand Forecasting</h1>
				<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
					A rule-based projection of community demand, peak consumption windows, and a recommended
					credit reservation — built from the current mock community state, not a real forecasting
					model.
				</p>
			</div>
			<div class="cover-chip px-4 py-3 text-right">
				<p class="text-xs text-[var(--color-cream-muted)]">Forecast generated</p>
				<p class="ledger-font font-semibold text-[var(--color-brass)]">{generatedAt}</p>
				<button
					type="button"
					onclick={regenerateForecast}
					class="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-[rgba(252,169,33,0.35)] px-2 py-1 text-xs font-semibold text-[var(--color-brass)] transition hover:bg-[rgba(252,169,33,0.12)]"
				>
					<RefreshCw size={13} /> Regenerate
				</button>
			</div>
		</div>
	</div>

	<div class="card-surface p-5">
		<div class="mb-4 flex items-center justify-between">
			<h2 class="text-lg font-semibold text-[var(--color-ink)]">Today's Projected Demand</h2>
			<p class="text-xs text-[var(--color-ink-soft)]">kWh per hour, community-wide</p>
		</div>

		<div
			class="flex h-40 items-end gap-1"
			role="img"
			aria-label={`Projected hourly community demand from 12AM to 11PM, peaking during ${peakPeriods[0]?.label ?? 'the evening'} at around ${peakPeriods[0]?.avgKwh ?? 0} kWh per hour on average.`}
		>
			{#each hourlyForecast as entry (entry.hour)}
				<div
					class={`flex-1 rounded-t transition-all duration-300 ${peakHours.has(entry.hour) ? 'bg-[var(--color-brass)]' : 'bg-[var(--color-purple-accent)]/35'}`}
					style={`height: ${Math.max(4, (entry.projectedKwh / maxHourlyKwh) * 100)}%`}
					title={`${entry.label}: ${entry.projectedKwh} kWh projected`}
				></div>
			{/each}
		</div>
		<div class="mt-2 flex justify-between text-xs text-[var(--color-ink-soft)]">
			<span>12AM</span>
			<span>6AM</span>
			<span>12PM</span>
			<span>6PM</span>
			<span>11PM</span>
		</div>

		<table class="sr-only">
			<caption>Projected community demand by hour, in kWh</caption>
			<thead>
				<tr><th scope="col">Hour</th><th scope="col">Projected kWh</th></tr>
			</thead>
			<tbody>
				{#each hourlyForecast as entry (entry.hour)}
					<tr><td>{entry.label}</td><td>{entry.projectedKwh}</td></tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="grid gap-4 lg:grid-cols-[1.1fr,0.9fr]">
		<div class="space-y-4">
			<div class="card-surface p-5">
				<div class="mb-3 flex items-center gap-2">
					<TrendingUp size={18} class="text-[var(--color-brass)]" />
					<h2 class="text-lg font-semibold text-[var(--color-ink)]">Peak Consumption Periods</h2>
				</div>
				<div class="grid gap-3 sm:grid-cols-2">
					{#each peakPeriods as period, index (period.id)}
						<div
							class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-4"
						>
							<div class="mb-1 flex items-center justify-between">
								<p class="text-sm font-semibold text-[var(--color-ink)]">{period.label}</p>
								{#if index === 0}
									<span
										class="rounded-full bg-[var(--color-brass)] px-2 py-0.5 text-[0.65rem] font-semibold text-[var(--color-cover-deep)]"
										>Highest</span
									>
								{/if}
							</div>
							<p class="ledger-font text-xl font-bold text-[var(--color-brass)]">
								{period.avgKwh} kWh<span class="text-sm font-medium text-[var(--color-ink-soft)]"
									>/hr avg</span
								>
							</p>
							<p class="mt-1 text-xs text-[var(--color-ink-soft)]">
								{period.totalKwh} kWh projected across this window
							</p>
						</div>
					{/each}
				</div>
			</div>

			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">7-Day Outlook</h2>
				<p class="mt-1 mb-4 text-xs text-[var(--color-ink-soft)]">
					Simulated total community demand per day, in kWh.
				</p>
				<div class="grid grid-cols-7 gap-2 text-center">
					{#each weeklyOutlook.days as day (day.day)}
						<div
							class={`rounded-lg border p-2 ${
								weeklyOutlook.peakDay?.day === day.day
									? 'border-transparent bg-[var(--color-brass)]'
									: 'border-[var(--color-rule)] bg-[var(--color-page-muted)]'
							}`}
						>
							<p
								class={`text-xs font-semibold ${weeklyOutlook.peakDay?.day === day.day ? 'text-[var(--color-cover-deep)]' : 'text-[var(--color-ink-soft)]'}`}
							>
								{day.day}
							</p>
							<p
								class={`ledger-font mt-1 text-sm font-bold ${weeklyOutlook.peakDay?.day === day.day ? 'text-[var(--color-cover-deep)]' : 'text-[var(--color-ink)]'}`}
							>
								{day.projectedKwh}
							</p>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<div class="card-surface h-fit p-5">
			<h2 class="text-lg font-semibold text-[var(--color-ink)]">Recommended Credit Reservation</h2>
			<p class="mt-2 text-sm text-[var(--color-ink-soft)]">{recommendation.reason}</p>

			<p class="ledger-font mt-4 text-3xl font-bold text-[var(--color-brass)]">
				{recommendation.recommendedCredits}
				<span class="text-base font-medium text-[var(--color-ink-soft)]">credits</span>
			</p>

			<div
				class="mt-4 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3 text-sm"
			>
				<div class="flex items-center justify-between">
					<span class="text-[var(--color-ink-soft)]">Wallet balance</span>
					<span class="ledger-font font-semibold text-[var(--color-ink)]"
						>{$walletCredits.toFixed(1)} credits</span
					>
				</div>
				<div class="mt-1 flex items-center justify-between">
					<span class="text-[var(--color-ink-soft)]">Currently reserved</span>
					<span class="ledger-font font-semibold text-[var(--color-purple-accent)]"
						>{$reservedCredits.toFixed(1)} credits</span
					>
				</div>
			</div>

			<p class="mt-3 text-xs text-[var(--color-ink-soft)]">
				Reserving earmarks credits for the upcoming peak — a planning demonstration only; it does
				not deduct from your wallet or block spending.
			</p>

			<div class="mt-4 flex gap-3">
				<button
					type="button"
					onclick={handleReserve}
					class="w-full rounded-md bg-[var(--color-brass)] px-4 py-2 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)]"
				>
					Reserve These Credits
				</button>
				{#if $reservedCredits > 0}
					<button
						type="button"
						onclick={handleRelease}
						class="w-full rounded-md border border-[var(--color-rule)] px-4 py-2 text-sm text-[var(--color-ink)]"
					>
						Release
					</button>
				{/if}
			</div>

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
</section>
