<script>
	// @ts-nocheck
	import BarChart3 from 'lucide-svelte/icons/bar-chart-3';
	import Globe from 'lucide-svelte/icons/globe';
	import RefreshCw from 'lucide-svelte/icons/refresh-cw';
	import EnergyCard from '$components/EnergyCard.svelte';
	import { formatPhp } from '$lib/utils/currency';
	import { sampleUsers } from '$data/mockUsers';
	import { generateCommunityInsights } from '$data/mockInsights';
	import { sellers, transactions } from '$stores/simulation';

	const typeLabels = {
		household: 'Household',
		school: 'School',
		barangay: 'Barangay',
		business: 'Small Business',
		boarding_house: 'Boarding House'
	};

	const totalUserCredits = $derived(sampleUsers.reduce((sum, user) => sum + user.walletCredits, 0));
	const totalSellerCredits = $derived($sellers.reduce((sum, seller) => sum + seller.credits, 0));
	const totalCommunityCredits = $derived(totalUserCredits + totalSellerCredits);
	const circulationProgress = $derived(Math.min(100, (totalCommunityCredits / 200) * 100));

	const totalTradeCount = $derived($transactions.length);
	const totalTradedCredits = $derived($transactions.reduce((sum, tx) => sum + tx.credits, 0));
	const totalTradedValue = $derived(
		$transactions.reduce((sum, tx) => sum + tx.credits * tx.pricePerCredit, 0)
	);
	const tradeProgress = $derived(Math.min(100, (totalTradeCount / 15) * 100));

	const renewableUtilizationRate = $derived(
		totalCommunityCredits > 0
			? Math.min(100, +((totalTradedCredits / totalCommunityCredits) * 100).toFixed(1))
			: 0
	);

	const leaderboard = $derived([...sampleUsers].sort((a, b) => b.walletCredits - a.walletCredits));
	const topContributor = $derived(leaderboard[0] ?? null);

	const mostActiveUser = $derived.by(() => {
		const counts = new Map();
		for (const tx of $transactions) {
			if (tx.receiver === 'You') continue;
			counts.set(tx.receiver, (counts.get(tx.receiver) ?? 0) + 1);
		}

		let leaderName = null;
		let leaderCount = 0;
		for (const [name, count] of counts) {
			if (count > leaderCount) {
				leaderName = name;
				leaderCount = count;
			}
		}

		if (!leaderName) {
			return { name: topContributor?.name ?? 'No trades yet', trades: 0, fallback: true };
		}

		return { name: leaderName, trades: leaderCount, fallback: false };
	});

	const insights = $derived(
		generateCommunityInsights({
			totalCommunityCredits,
			totalTradedCredits,
			utilizationRate: renewableUtilizationRate,
			topContributorName: topContributor?.name ?? null,
			mostActiveName: mostActiveUser.fallback ? null : mostActiveUser.name
		})
	);
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<p class="text-sm text-[var(--color-cream-muted)]">Community Cooperative Overview</p>
		<h1 class="ledger-font mt-2 text-3xl font-semibold sm:text-4xl">Community Analytics</h1>
		<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
			Aggregated stats across all {sampleUsers.length} sample community members — households, schools,
			barangays, small businesses, and boarding houses — and the {$sellers.length}
			contributors feeding the Community Energy Pool, simulating the community-wide view of the network.
		</p>
	</div>

	<div class="ledger-strip">
		<EnergyCard
			title="Credits in Circulation"
			value={totalCommunityCredits.toFixed(1)}
			unit="credits"
			icon={Globe}
			accent="#7951D8"
			progress={circulationProgress}
			subtitle="Household wallets plus remaining pool supply"
		/>
		<EnergyCard
			title="Credits Traded"
			value={totalTradedCredits.toFixed(1)}
			unit="credits"
			icon={RefreshCw}
			accent="#FCA921"
			progress={tradeProgress}
			subtitle={`${totalTradeCount} transactions worth ${formatPhp(totalTradedValue)}`}
		/>
		<EnergyCard
			title="Renewable Utilization"
			value={renewableUtilizationRate.toFixed(1)}
			unit="%"
			icon={BarChart3}
			accent="#FBC832"
			progress={renewableUtilizationRate}
			subtitle="Share of circulating credits already traded"
		/>
	</div>

	<div class="grid gap-4 lg:grid-cols-[0.9fr,1.1fr]">
		<div class="card-surface space-y-4 p-5">
			<div>
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">Top Contributor</h2>
				{#if topContributor}
					<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
						<span class="font-semibold text-[var(--color-ink)]">{topContributor.name}</span>
						from {topContributor.area} is supplying the most excess solar credit in the network.
					</p>
					<p class="ledger-font mt-2 text-xl font-bold text-[var(--color-brass)]">
						{topContributor.walletCredits.toFixed(1)} credits
					</p>
				{/if}
			</div>

			<div class="border-t border-[var(--color-rule)] pt-4">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">Most Active</h2>
				<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
					<span class="font-semibold text-[var(--color-ink)]">{mostActiveUser.name}</span>
					{#if mostActiveUser.fallback}
						has the most starting credits — no community trades recorded yet this session.
					{:else}
						has been the most active trader with {mostActiveUser.trades} transaction{mostActiveUser.trades ===
						1
							? ''
							: 's'} this session.
					{/if}
				</p>
			</div>
		</div>

		<div class="card-surface p-5">
			<h2 class="text-lg font-semibold text-[var(--color-ink)]">Community Leaderboard</h2>
			<div class="mt-3 space-y-2">
				{#each leaderboard as user, index (user.slug)}
					<div
						class="flex items-center justify-between rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2"
					>
						<div class="flex items-center gap-3">
							<span
								class="ledger-font flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold {index ===
								0
									? 'bg-[rgba(252,169,33,0.2)] text-[var(--color-brass)]'
									: 'bg-[var(--color-page)] text-[var(--color-ink-soft)]'}"
							>
								{index + 1}
							</span>
							<div>
								<p class="text-sm font-medium text-[var(--color-ink)]">{user.name}</p>
								<p class="text-xs text-[var(--color-ink-soft)]">
									{user.area} · {typeLabels[user.type] ?? 'Household'}
								</p>
							</div>
						</div>
						<p class="ledger-font text-sm font-semibold text-[var(--color-brass)]">
							{user.walletCredits.toFixed(1)} credits
						</p>
					</div>
				{/each}
			</div>
		</div>
	</div>

	<div class="card-surface p-5">
		<div class="mb-3 flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
			<h2 class="text-lg font-semibold text-[var(--color-ink)]">Community Insights</h2>
			<span
				class="rounded-full border border-[var(--color-rule)] px-2 py-0.5 text-xs tracking-wider text-[var(--color-ink-soft)] uppercase"
				>AI Simulated</span
			>
		</div>
		<div class="grid gap-3 md:grid-cols-2">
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
