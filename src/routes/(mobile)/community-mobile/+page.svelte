<script>
	// @ts-nocheck
	import { motionFly } from '$lib/utils/motion';
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import Share2 from 'lucide-svelte/icons/share-2';
	import Sun from 'lucide-svelte/icons/sun';
	import Home from 'lucide-svelte/icons/home';
	import Leaf from 'lucide-svelte/icons/leaf';
	import { goto } from '$app/navigation';
	import StatTile from '$components/StatTile.svelte';
	import MiniBarChart from '$components/MiniBarChart.svelte';
	import DonutChart from '$components/DonutChart.svelte';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { communityMembers, sellers, transactions } from '$stores/simulation';

	const INSIGHT_HUB = [
		{ label: 'Forecast', href: '/forecast-mobile' },
		{ label: 'Community', href: '/community-mobile' },
		{ label: 'Insights', href: '/insights-mobile' }
	];

	const creditToKwh = 0.85;

	const typeColors = {
		household: 'var(--color-brass)',
		school: 'var(--color-purple-accent)',
		barangay: 'var(--color-purple-accent-light)',
		business: 'var(--color-cover-raised)',
		boarding_house: 'var(--color-brass-bright)'
	};

	const typeLabels = {
		household: 'Households',
		school: 'Schools',
		barangay: 'Barangays',
		business: 'Businesses',
		boarding_house: 'Boarding Houses'
	};

	// Same aggregation as the desktop /community page — headline mockup
	// screen 10 "Community Statistics" numbers, kept in sync with live state.
	const totalUserCredits = $derived(
		$communityMembers.reduce((sum, user) => sum + user.walletCredits, 0)
	);
	const totalSellerCredits = $derived($sellers.reduce((sum, seller) => sum + seller.credits, 0));
	const totalCommunityCredits = $derived(totalUserCredits + totalSellerCredits);
	const totalTradedCredits = $derived($transactions.reduce((sum, tx) => sum + tx.credits, 0));
	const renewableKwhProduced = $derived(+(totalCommunityCredits * creditToKwh).toFixed(1));
	const householdsSupported = $derived($communityMembers.length);
	const carbonReductionTons = $derived(+((renewableKwhProduced * 0.71) / 1000).toFixed(2));

	const distribution = $derived(
		$sellers.map((seller) => ({
			label: seller.name.split(' ')[0],
			value: +seller.credits.toFixed(0)
		}))
	);

	const consumerTypes = $derived.by(() => {
		const counts = new Map();
		for (const user of $communityMembers) {
			counts.set(user.type, (counts.get(user.type) ?? 0) + 1);
		}
		return [...counts.entries()].map(([type, value]) => ({
			label: typeLabels[type] ?? 'Household',
			value,
			color: typeColors[type] ?? 'var(--color-brass)'
		}));
	});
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
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Community Statistics</h1>
	</div>

	<SegmentedTabs items={INSIGHT_HUB} />

	<div class="mt-4 grid grid-cols-2 gap-3">
		<div in:motionFly={{ y: 10, duration: 260, delay: 0 }}>
			<StatTile
				label="Credits Shared"
				value={totalTradedCredits.toFixed(0)}
				icon={Share2}
				accent="var(--color-brass)"
			/>
		</div>
		<div in:motionFly={{ y: 10, duration: 260, delay: 40 }}>
			<StatTile
				label="Renewable Produced"
				value={renewableKwhProduced}
				unit="kWh"
				icon={Sun}
				accent="var(--color-purple-accent)"
			/>
		</div>
		<div in:motionFly={{ y: 10, duration: 260, delay: 80 }}>
			<StatTile
				label="Households Supported"
				value={householdsSupported}
				icon={Home}
				accent="var(--color-purple-accent)"
			/>
		</div>
		<div in:motionFly={{ y: 10, duration: 260, delay: 120 }}>
			<StatTile
				label="Carbon Reduction"
				value={carbonReductionTons}
				unit="Tons"
				icon={Leaf}
				accent="var(--color-brass)"
			/>
		</div>
	</div>

	<div class="card-surface mt-4 p-4">
		<h2 class="text-sm font-semibold text-[var(--color-ink)]">Credit Distribution</h2>
		<p class="text-xs text-[var(--color-ink-soft)]">Credits available per pool contributor</p>
		<div class="mt-3">
			<MiniBarChart data={distribution} caption="Credits available per pool contributor" />
		</div>
	</div>

	<div class="card-surface mt-4 p-4">
		<h2 class="mb-3 text-sm font-semibold text-[var(--color-ink)]">Consumer Types</h2>
		<DonutChart segments={consumerTypes} caption="Community members by consumer type" />
	</div>
</div>
