<script>
	// @ts-nocheck
	import Leaf from 'lucide-svelte/icons/leaf';
	import Zap from 'lucide-svelte/icons/zap';
	import CloudSun from 'lucide-svelte/icons/cloud-sun';
	import Sparkles from 'lucide-svelte/icons/sparkles';
	import StatTile from '$components/StatTile.svelte';
	import { generateEnergyInsights } from '$data/mockInsights';
	import { transactions, walletCredits } from '$stores/simulation';

	// Household baseline (stable mock figures, in the spirit of screen 6's numbers)
	const solarGenerated = 48;
	const householdConsumed = 30;

	const excessCredits = $derived(+$walletCredits.toFixed(1));

	// Credits this household has pulled from the pool — its contribution to circulation.
	const contributionCredits = $derived(
		$transactions.filter((tx) => tx.receiver === 'You').reduce((sum, tx) => sum + tx.credits, 0)
	);

	// Rule-based, no real model. Share of renewable energy kept vs. drawn.
	const savedPct = $derived(
		Math.min(99, Math.round(((solarGenerated - householdConsumed) / solarGenerated) * 100))
	);

	// ~0.71 kg CO₂ avoided per kWh of grid electricity displaced this month.
	const carbonOffsetKg = $derived(Math.round((solarGenerated + contributionCredits) * 2.1));

	const insights = $derived(
		generateEnergyInsights({ solarGenerated, householdConsumed, excessCredits })
	);
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<p class="text-xs tracking-wider text-[var(--color-brass)] uppercase">AI Simulated</p>
		<h1 class="ledger-font mt-2 text-3xl font-semibold sm:text-4xl">Renewable Energy Insights</h1>
		<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
			A rule-based read on your household's clean-energy footprint — how much you saved, contributed
			to the community pool, and offset in carbon this month. Built from the current mock state, not
			a real model.
		</p>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<StatTile
			label="More energy saved this week"
			value={savedPct}
			unit="%"
			icon={Leaf}
			accent="var(--color-purple-accent)"
			hint="vs. drawing from the grid"
		/>
		<StatTile
			label="Community contribution"
			value={contributionCredits.toFixed(0)}
			unit="credits"
			icon={Zap}
			accent="var(--color-brass)"
			hint="Credits circulated through the pool"
		/>
		<StatTile
			label="Carbon offset this month"
			value={carbonOffsetKg}
			unit="kg CO₂"
			icon={CloudSun}
			accent="var(--color-purple-accent)"
			hint="Grid electricity displaced"
		/>
	</div>

	<div class="card-surface p-5">
		<div class="mb-3 flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
			<div class="flex items-center gap-2">
				<Sparkles size={18} class="text-[var(--color-brass)]" />
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">AI Suggestions</h2>
			</div>
			<span
				class="rounded-full border border-[var(--color-rule)] px-2 py-0.5 text-xs tracking-wider text-[var(--color-ink-soft)] uppercase"
				>AI Simulated</span
			>
		</div>
		<div class="space-y-3">
			{#each insights as insight (insight.id)}
				<div
					class="flex items-start gap-3 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-4"
				>
					<span class="mt-0.5 shrink-0" style={`color: ${insight.accent};`}>
						<insight.icon size={18} />
					</span>
					<div>
						<p class="text-sm font-semibold text-[var(--color-ink)]">{insight.title}</p>
						<p class="mt-0.5 text-sm text-[var(--color-ink-soft)]">{insight.text}</p>
					</div>
				</div>
			{/each}
		</div>
	</div>
</section>
