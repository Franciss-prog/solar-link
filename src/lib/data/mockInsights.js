// @ts-nocheck
// Simulated AI insight generation — no real model call, just rule-based text
// built from the current energy state. See CLAUDE.md "Current known gaps".

export function generateEnergyInsights({ solarGenerated, householdConsumed, excessCredits }) {
	const utilizationPct =
		solarGenerated > 0 ? Math.min(100, Math.round((householdConsumed / solarGenerated) * 100)) : 0;

	const savingsPct = Math.round((8 + Math.random() * 20) * 10) / 10;

	const insights = [
		{
			id: 'utilization',
			icon: '📊',
			title: 'Solar Utilization',
			text: `You used ${utilizationPct}% of your solar generation this week.`
		},
		{
			id: 'savings',
			icon: '🌱',
			title: 'Renewable Savings',
			text: `You saved ${savingsPct}% more renewable energy than last month.`
		}
	];

	if (excessCredits > 5) {
		insights.push({
			id: 'recommendation',
			icon: '💡',
			title: 'Recommendation',
			text: `Consider selling your ${excessCredits.toFixed(1)} excess credits during peak hours for the best return.`
		});
	} else {
		insights.push({
			id: 'recommendation',
			icon: '💡',
			title: 'Recommendation',
			text: `Excess credits are low — reducing peak-hour consumption could free up more to share.`
		});
	}

	return insights;
}
