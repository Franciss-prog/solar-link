<script>
	// @ts-nocheck
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import Bot from 'lucide-svelte/icons/bot';
	import CircleCheckBig from 'lucide-svelte/icons/circle-check-big';
	import { goto } from '$app/navigation';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import {
		generateHourlyForecast,
		generateWeeklyOutlook,
		recommendReservation,
		summarizePeriods
	} from '$data/mockForecast';
	import {
		communityMembers,
		reserveCredits,
		reservedCredits,
		walletCredits
	} from '$stores/simulation';
	import { logActivity } from '$stores/mobile';

	const INSIGHT_HUB = [
		{ label: 'Forecast', href: '/forecast-mobile' },
		{ label: 'Community', href: '/community-mobile' },
		{ label: 'Insights', href: '/insights-mobile' }
	];

	const hourlyForecast = generateHourlyForecast();
	const weeklyOutlook = generateWeeklyOutlook();
	const periods = summarizePeriods(hourlyForecast);
	const recommendation = recommendReservation(periods[0] ?? null);
	const maxWeeklyKwh = Math.max(...weeklyOutlook.days.map((day) => day.projectedKwh), 1);
	const maxHourlyKwh = Math.max(...hourlyForecast.map((entry) => entry.projectedKwh), 1);

	const TYPE_LABELS = {
		household: 'Households',
		school: 'Schools',
		business: 'Businesses',
		barangay: 'Barangay Halls',
		boarding_house: 'Boarding Houses'
	};
	const PALETTE = [
		'var(--color-brass)',
		'var(--color-purple-accent)',
		'var(--color-brass-bright)',
		'var(--color-purple-accent-light)',
		'var(--color-ink-soft)'
	];

	const typeBreakdown = $derived.by(() => {
		const counts = {};
		for (const member of $communityMembers) counts[member.type] = (counts[member.type] ?? 0) + 1;
		const total = $communityMembers.length || 1;
		return Object.entries(counts).map(([type, count], index) => ({
			type,
			label: TYPE_LABELS[type] ?? type,
			count,
			pct: Math.round((count / total) * 100),
			color: PALETTE[index % PALETTE.length]
		}));
	});

	let feedback = $state('');

	function handleReserve() {
		const result = reserveCredits(recommendation.recommendedCredits);
		if (!result.ok) {
			feedback = result.reason ?? 'Reservation failed.';
			return;
		}
		logActivity(`Reserved ${recommendation.recommendedCredits} credits ahead of peak demand.`);
		feedback = `Reserved ${recommendation.recommendedCredits} credits for the upcoming peak.`;
		setTimeout(() => (feedback = ''), 3000);
	}
</script>

<div class="px-5 pt-6 pb-4 sm:px-8 lg:px-10">
	<div class="flex items-center gap-3">
		<button
			type="button"
			onclick={() => goto('/home')}
			aria-label="Back"
			class="grid h-9 w-9 place-items-center rounded-full border border-[var(--color-rule)] text-[var(--color-ink)]"
		>
			<ArrowLeft size={18} />
		</button>
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Demand Forecast</h1>
	</div>

	<SegmentedTabs items={INSIGHT_HUB} />

	<div class="mt-5 md:grid md:grid-cols-2 md:items-start md:gap-6">
		<div>
			<div class="card-surface p-4">
				<p class="text-xs text-[var(--color-ink-soft)]">Weekly Forecast (Credits)</p>
				<div class="mt-3 flex h-28 items-end gap-2">
					{#each weeklyOutlook.days as day (day.day)}
						<div
							class={`flex-1 rounded-t ${
								weeklyOutlook.peakDay?.day === day.day
									? 'bg-[var(--color-brass)]'
									: 'bg-[var(--color-purple-accent)]/35'
							}`}
							style={`height:${Math.max(6, (day.projectedKwh / maxWeeklyKwh) * 100)}%; transition: height var(--duration-fill) var(--ease-in-out);`}
							title={`${day.day}: ${day.projectedKwh} kWh`}
						></div>
					{/each}
				</div>
				<div class="mt-2 flex gap-2 text-center">
					{#each weeklyOutlook.days as day (day.day)}
						<span class="flex-1 text-[0.65rem] text-[var(--color-ink-soft)]">{day.day}</span>
					{/each}
				</div>
			</div>

			<div class="card-surface mt-4 p-4">
				<p class="text-xs text-[var(--color-ink-soft)]">
					Credit Distribution — Today's Hourly Demand
				</p>
				<div class="mt-3 flex h-20 items-end gap-0.5">
					{#each hourlyForecast as entry (entry.hour)}
						<div
							class="flex-1 rounded-t bg-[var(--color-purple-accent)]/35"
							style={`height:${Math.max(4, (entry.projectedKwh / maxHourlyKwh) * 100)}%`}
							title={`${entry.label}: ${entry.projectedKwh} kWh`}
						></div>
					{/each}
				</div>
				<div class="mt-1 flex justify-between text-[0.6rem] text-[var(--color-ink-soft)]">
					<span>12AM</span>
					<span>12PM</span>
					<span>11PM</span>
				</div>
			</div>
		</div>

		<div class="mt-4 md:mt-0">
			<div class="card-surface p-4">
				<div class="flex items-center gap-2">
					<Bot size={16} class="text-[var(--color-purple-accent)]" />
					<p class="text-xs font-semibold text-[var(--color-ink)]">AI Prediction</p>
				</div>
				<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
					Community demand expected to increase during
					<span class="font-semibold text-[var(--color-ink)]"
						>{periods[0]?.label ?? 'the evening'}</span
					>, averaging {periods[0]?.avgKwh ?? 0} kWh/hour.
				</p>
				<p class="mt-2 text-sm text-[var(--color-ink-soft)]">{recommendation.reason}</p>

				<div
					class="mt-3 flex items-center justify-between rounded-lg bg-[var(--color-page-muted)] p-3"
				>
					<span class="text-xs text-[var(--color-ink-soft)]">Recommended reservation</span>
					<span class="ledger-font text-lg font-bold text-[var(--color-brass)]"
						>{recommendation.recommendedCredits} Credits</span
					>
				</div>

				<div class="mt-3 flex items-center justify-between text-xs text-[var(--color-ink-soft)]">
					<span
						>Wallet: <span class="ledger-font font-semibold text-[var(--color-ink)]"
							>{$walletCredits.toFixed(1)}</span
						></span
					>
					<span
						>Reserved: <span class="ledger-font font-semibold text-[var(--color-purple-accent)]"
							>{$reservedCredits.toFixed(1)}</span
						></span
					>
				</div>

				{#if feedback}
					<p
						class="mt-3 flex items-center gap-2 rounded-lg bg-[var(--color-brass)] px-3 py-2 text-xs font-medium text-[var(--color-cover-deep)]"
					>
						<CircleCheckBig size={14} />
						{feedback}
					</p>
				{/if}

				<button
					type="button"
					onclick={handleReserve}
					class="mt-3 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] active:scale-[0.98]"
				>
					Reserve Credits
				</button>
			</div>

			<div class="card-surface mt-4 p-4">
				<p class="text-xs text-[var(--color-ink-soft)]">Consumer Types</p>
				<div class="mt-3 flex h-3 w-full overflow-hidden rounded-full">
					{#each typeBreakdown as segment (segment.type)}
						<div style={`width:${segment.pct}%; background:${segment.color}`}></div>
					{/each}
				</div>
				<div class="mt-3 space-y-1.5">
					{#each typeBreakdown as segment (segment.type)}
						<div class="flex items-center justify-between text-xs">
							<span class="flex items-center gap-2 text-[var(--color-ink-soft)]">
								<span class="h-2 w-2 rounded-full" style={`background:${segment.color}`}></span>
								{segment.label}
							</span>
							<span class="font-semibold text-[var(--color-ink)]"
								>{segment.pct}% ({segment.count})</span
							>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</div>
