// @ts-nocheck
export const baseEnergyState = {
	householdName: 'Amina Household',
	solarGenerated: 42,
	householdConsumed: 29,
	excessCredits: 13
};

export function getNextEnergyState(previous) {
	const generationSwing = Math.round((Math.random() * 6 - 2) * 10) / 10;
	const consumptionSwing = Math.round((Math.random() * 5 - 1.5) * 10) / 10;

	const solarGenerated = Math.max(8, +(previous.solarGenerated + generationSwing).toFixed(1));
	const householdConsumed = Math.max(
		5,
		+(previous.householdConsumed + consumptionSwing).toFixed(1)
	);
	const excessCredits = Math.max(0, +(solarGenerated - householdConsumed).toFixed(1));

	return {
		...previous,
		solarGenerated,
		householdConsumed,
		excessCredits
	};
}
