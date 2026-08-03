// Simulated AI smart matching — rule-based scoring over the current
// community roster, no external model call. Pairs members holding surplus
// credits against members running low, weighing area proximity and
// member-type priority so suggestions read like a cooperative allocator
// rather than a random shuffle. See CLAUDE.md "Current known gaps".

/** @typedef {{slug: string, name: string, area: string, type: string, walletCredits: number}} Member */

const SURPLUS_THRESHOLD = 6;
const NEED_THRESHOLD = 4;

// Member types that plausibly benefit most from having credits routed
// toward them first when urgency and surplus are otherwise similar.
/** @type {Record<string, number>} */
const NEED_PRIORITY = { school: 3, barangay: 2, boarding_house: 2, business: 1, household: 0 };

/**
 * @param {Member} giver
 * @param {Member} receiver
 */
function scoreMatch(giver, receiver) {
	const surplus = giver.walletCredits - SURPLUS_THRESHOLD;
	const need = NEED_THRESHOLD - receiver.walletCredits;
	const areaBonus = giver.area === receiver.area ? 25 : 0;
	const priorityBonus = (NEED_PRIORITY[receiver.type] ?? 0) * 8;
	const urgencyBonus = Math.min(30, Math.max(0, need) * 10);
	const surplusBonus = Math.min(20, Math.max(0, surplus) * 4);

	return Math.round(areaBonus + priorityBonus + urgencyBonus + surplusBonus);
}

/**
 * @param {Member} giver
 * @param {Member} receiver
 */
function buildReason(giver, receiver) {
	const sameArea = giver.area === receiver.area;
	const areaClause = sameArea
		? `both in ${giver.area}`
		: `${giver.area} has surplus while ${receiver.area} is running low`;

	return `${giver.name} is holding surplus credits and ${receiver.name} is below the community reserve floor — ${areaClause}.`;
}

/**
 * Ranks the best giver/receiver pairings in the current roster.
 * @param {Array<{slug:string,name:string,area:string,type:string,walletCredits:number}>} members
 * @param {number} [limit]
 */
export function computeSmartMatches(members, limit = 3) {
	const givers = members
		.filter((member) => member.walletCredits > SURPLUS_THRESHOLD)
		.sort((a, b) => b.walletCredits - a.walletCredits);
	const receivers = members
		.filter((member) => member.walletCredits < NEED_THRESHOLD)
		.sort((a, b) => a.walletCredits - b.walletCredits);

	if (!givers.length || !receivers.length) return [];

	const claimedGivers = new Set();
	const matches = [];

	for (const receiver of receivers) {
		let best = null;
		let bestScore = -Infinity;

		for (const giver of givers) {
			if (claimedGivers.has(giver.slug) || giver.slug === receiver.slug) continue;
			const score = scoreMatch(giver, receiver);
			if (score > bestScore) {
				best = giver;
				bestScore = score;
			}
		}

		if (!best) continue;

		const surplus = best.walletCredits - SURPLUS_THRESHOLD;
		const need = NEED_THRESHOLD - receiver.walletCredits;
		const suggestedAmount = Math.max(1, Math.min(surplus, need + 1, 6));

		claimedGivers.add(best.slug);
		matches.push({
			giver: best,
			receiver,
			suggestedAmount: +suggestedAmount.toFixed(1),
			score: bestScore,
			reason: buildReason(best, receiver)
		});
	}

	return matches.sort((a, b) => b.score - a.score).slice(0, limit);
}
