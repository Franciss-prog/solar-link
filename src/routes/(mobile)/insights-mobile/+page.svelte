<script>
	// @ts-nocheck
	import { motionFly } from '$lib/utils/motion';
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import Leaf from 'lucide-svelte/icons/leaf';
	import Zap from 'lucide-svelte/icons/zap';
	import CloudSun from 'lucide-svelte/icons/cloud-sun';
	import Sparkles from 'lucide-svelte/icons/sparkles';
	import { goto } from '$app/navigation';
	import StatTile from '$components/StatTile.svelte';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { generateEnergyInsights } from '$data/mockInsights';
	import { transactions, walletCredits } from '$stores/simulation';

	const INSIGHT_HUB = [
		{ label: 'Forecast', href: '/forecast-mobile' },
		{ label: 'Community', href: '/community-mobile' },
		{ label: 'Insights', href: '/insights-mobile' }
	];

	// Household baseline, matching screen 6's numbers (Today's Production 48
	// kWh, Household Usage 30 kWh).
	const solarGenerated = 48;
	const householdConsumed = 30;

	const excessCredits = $derived(+$walletCredits.toFixed(1));

	const contributionCredits = $derived(
		$transactions.filter((tx) => tx.receiver === 'You').reduce((sum, tx) => sum + tx.credits, 0)
	);

	const savedPct = $derived(
		Math.min(99, Math.round(((solarGenerated - householdConsumed) / solarGenerated) * 100))
	);

	const carbonOffsetKg = $derived(Math.round((solarGenerated + contributionCredits) * 2.1));

	const insights = $derived(
		generateEnergyInsights({ solarGenerated, householdConsumed, excessCredits })
	);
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
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Renewable Energy Insights</h1>
	</div>

	<SegmentedTabs items={INSIGHT_HUB} />

	<p
		class="mt-3 inline-block rounded-full border border-[var(--color-rule)] px-2 py-0.5 text-xs tracking-wider text-[var(--color-ink-soft)] uppercase"
	>
		AI Simulated
	</p>

	<div class="mt-3 grid grid-cols-2 gap-3">
		<div in:motionFly={{ y: 10, duration: 260 }}>
			<StatTile
				label="More Energy Saved"
				value={savedPct}
				unit="%"
				icon={Leaf}
				accent="var(--color-purple-accent)"
				hint="You Saved"
			/>
		</div>
		<div in:motionFly={{ y: 10, duration: 260, delay: 40 }}>
			<StatTile
				label="Community Contribution"
				value={contributionCredits.toFixed(0)}
				unit="Credits"
				icon={Zap}
				accent="var(--color-brass)"
			/>
		</div>
		<div class="col-span-2" in:motionFly={{ y: 10, duration: 260, delay: 80 }}>
			<StatTile
				label="Carbon Offset This Month"
				value={carbonOffsetKg}
				unit="kg CO₂"
				icon={CloudSun}
				accent="var(--color-purple-accent)"
			/>
		</div>
	</div>

	<div class="card-surface mt-4 p-4">
		<div class="mb-3 flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
			<Sparkles size={16} class="text-[var(--color-brass)]" />
			<h2 class="text-sm font-semibold text-[var(--color-ink)]">AI Suggestions</h2>
		</div>
		<div class="space-y-3">
			{#each insights as insight, i (insight.id)}
				<div
					class="flex items-start gap-3 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3"
					in:motionFly={{ y: 8, duration: 240, delay: i * 60 }}
				>
					<span class="mt-0.5 shrink-0" style={`color: ${insight.accent};`}>
						<insight.icon size={16} />
					</span>
					<div>
						<p class="text-sm font-semibold text-[var(--color-ink)]">{insight.title}</p>
						<p class="mt-0.5 text-sm text-[var(--color-ink-soft)]">{insight.text}</p>
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>
