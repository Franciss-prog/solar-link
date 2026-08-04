<script>
	// @ts-nocheck
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import Bot from 'lucide-svelte/icons/bot';
	import Zap from 'lucide-svelte/icons/zap';
	import Gauge from 'lucide-svelte/icons/gauge';
	import CircleCheckBig from 'lucide-svelte/icons/circle-check-big';
	import { goto } from '$app/navigation';
	import { computeSmartMatches } from '$data/mockMatching';
	import { communityMembers, walletCredits, shareCredits } from '$stores/simulation';
	import { generateHourlyForecast, classifyDemandLevel } from '$data/mockForecast';
	import { logActivity } from '$stores/mobile';

	const hourlyForecast = generateHourlyForecast();
	const demand = classifyDemandLevel(hourlyForecast);

	const TYPE_REASON = {
		household: 'High household demand',
		school: 'Peak occupancy',
		business: 'Critical business hours',
		barangay: 'Community hall demand',
		boarding_house: 'Peak occupancy'
	};

	const matches = $derived(computeSmartMatches($communityMembers, 3));

	let feedback = $state('');

	const demandTone =
		demand.label === 'Peak' || demand.label === 'High'
			? 'var(--color-brass)'
			: demand.label === 'Moderate'
				? 'var(--color-purple-accent)'
				: 'var(--color-ink-soft)';

	function approveAllocation() {
		const active = matches;
		if (active.length === 0) return;

		for (const match of active) {
			shareCredits(match.giver.slug, match.receiver.slug, match.suggestedAmount);
		}

		logActivity(
			`AI allocation approved for ${active.length} recipient${active.length > 1 ? 's' : ''}.`
		);
		feedback = 'AI allocation approved — credits transferred.';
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
		<div class="flex items-center gap-2">
			<Bot size={18} class="text-[var(--color-purple-accent)]" />
			<h1 class="text-lg font-semibold text-[var(--color-ink)]">AI Smart Matching</h1>
		</div>
	</div>

	<div class="mt-5 md:grid md:grid-cols-[1fr_1.3fr] md:items-start md:gap-6">
		<div class="md:order-2">
			<h2 class="text-sm font-semibold text-[var(--color-ink)]">Recommended Allocation</h2>
			<div class="mt-3 grid gap-2 lg:grid-cols-2">
				{#each matches as match (match.receiver.slug)}
					<div class="card-surface flex items-center justify-between gap-3 p-3.5">
						<div>
							<p class="text-sm font-semibold text-[var(--color-ink)]">{match.receiver.name}</p>
							<p class="text-xs text-[var(--color-ink-soft)]">
								{TYPE_REASON[match.receiver.type] ?? 'Elevated demand'}
							</p>
						</div>
						<p class="ledger-font shrink-0 text-sm font-bold text-[var(--color-brass)]">
							{match.suggestedAmount} Credits
						</p>
					</div>
				{:else}
					<p class="card-surface p-4 text-sm text-[var(--color-ink-soft)]">
						No urgent recommendations right now — the community is balanced.
					</p>
				{/each}
			</div>
		</div>

		<div class="mt-4 md:order-1 md:mt-0">
			<div class="card-surface p-4">
				<div class="flex items-center gap-2">
					<Zap size={16} class="text-[var(--color-brass)]" />
					<p class="text-xs text-[var(--color-ink-soft)]">Available Credits</p>
				</div>
				<p class="ledger-font mt-1 text-2xl font-bold text-[var(--color-brass)]">
					{$walletCredits.toFixed(1)}
					<span class="text-xs font-medium text-[var(--color-ink-soft)]">Credits</span>
				</p>
			</div>

			<div class="card-surface mt-4 p-4">
				<div class="flex items-center gap-2">
					<Gauge size={16} style={`color:${demandTone}`} />
					<p class="text-xs text-[var(--color-ink-soft)]">Demand Level</p>
				</div>
				<p class="ledger-font mt-1 text-xl font-bold uppercase" style={`color:${demandTone}`}>
					{demand.label}
				</p>
				<div class="mt-3 h-2 w-full rounded-full bg-[var(--color-page-muted)]">
					<div
						class="h-full rounded-full"
						style={`width:${Math.round(demand.ratio * 100)}%; background:${demandTone}; transition: width var(--duration-fill) var(--ease-in-out);`}
					></div>
				</div>
			</div>

			{#if feedback}
				<p
					class="mt-4 flex items-center gap-2 rounded-lg bg-[var(--color-brass)] px-3 py-2.5 text-sm font-medium text-[var(--color-cover-deep)]"
				>
					<CircleCheckBig size={16} />
					{feedback}
				</p>
			{/if}

			<button
				type="button"
				onclick={approveAllocation}
				disabled={matches.length === 0}
				class="mt-5 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] active:scale-[0.98] disabled:opacity-50"
			>
				Approve AI Allocation
			</button>
		</div>
	</div>
</div>
