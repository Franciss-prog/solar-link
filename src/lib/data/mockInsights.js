// @ts-nocheck
// Simulated AI insight generation — no real model call, just rule-based text
// built from the current energy state. See CLAUDE.md "Current known gaps".
import BarChart3 from 'lucide-svelte/icons/bar-chart-3';
import Leaf from 'lucide-svelte/icons/leaf';
import Lightbulb from 'lucide-svelte/icons/lightbulb';
import RefreshCw from 'lucide-svelte/icons/refresh-cw';
import Sun from 'lucide-svelte/icons/sun';
import Zap from 'lucide-svelte/icons/zap';

export function generateEnergyInsights({ solarGenerated, householdConsumed, excessCredits }) {
	const utilizationPct =
		solarGenerated > 0 ? Math.min(100, Math.round((householdConsumed / solarGenerated) * 100)) : 0;

	const savingsPct = Math.round((8 + Math.random() * 20) * 10) / 10;

	const insights = [
		{
			id: 'utilization',
			icon: BarChart3,
			accent: 'var(--color-blockchain)',
			title: 'Solar Utilization',
			text: `You used ${utilizationPct}% of your solar generation this week.`
		},
		{
			id: 'savings',
			icon: Leaf,
			accent: 'var(--color-leaf)',
			title: 'Renewable Savings',
			text: `You saved ${savingsPct}% more renewable energy than last month.`
		}
	];

	if (excessCredits > 5) {
		insights.push({
			id: 'recommendation',
			icon: Lightbulb,
			accent: 'var(--color-solar)',
			title: 'Recommendation',
			text: `Consider selling your ${excessCredits.toFixed(1)} excess credits during peak hours for the best return.`
		});
	} else {
		insights.push({
			id: 'recommendation',
			icon: Lightbulb,
			accent: 'var(--color-solar)',
			title: 'Recommendation',
			text: `Excess credits are low — reducing peak-hour consumption could free up more to share.`
		});
	}

	return insights;
}

// Simulated community-wide AI insights — same rule-based approach as
// generateEnergyInsights, applied to aggregated community stats instead of
// a single household. No real model call.
export function generateCommunityInsights({
	totalCommunityCredits,
	totalTradedCredits,
	utilizationRate,
	topContributorName,
	mostActiveName
}) {
	const insights = [
		{
			id: 'circulation',
			icon: RefreshCw,
			accent: 'var(--color-leaf)',
			title: 'Network Circulation',
			text: `${totalTradedCredits.toFixed(1)} of the ${totalCommunityCredits.toFixed(1)} credits in the network have changed hands so far.`
		},
		{
			id: 'utilization',
			icon: BarChart3,
			accent: 'var(--color-blockchain)',
			title: 'Community Utilization',
			text: `The cooperative is running at ${utilizationRate.toFixed(1)}% renewable utilization across all members.`
		}
	];

	if (topContributorName) {
		insights.push({
			id: 'contributor',
			icon: Sun,
			accent: 'var(--color-solar)',
			title: 'Top Contributor',
			text: `${topContributorName} is currently supplying the most excess solar credit to the network.`
		});
	}

	if (mostActiveName) {
		insights.push({
			id: 'activity',
			icon: Zap,
			accent: 'var(--color-leaf)',
			title: 'Most Active Trader',
			text: `${mostActiveName} has been the most active participant in credit exchanges recently.`
		});
	}

	return insights;
}
