// Simulated append-only ledger records — no real blockchain, no real hash
// chain. Produces three record kinds so the ledger reads as more than a
// flat transaction log: shared credit transactions (BUY records already
// tracked in mockTransactions.js), community credit allocations (how the
// pool distributes contributor supply), and AI recommendation logs
// (forecast/insight output recorded for transparency). See CLAUDE.md
// "Current known gaps" for why this stays client-side and rule-based.

const HASH_CHARS = 'abcdef0123456789';

/** @typedef {'transaction' | 'allocation' | 'ai-log'} LedgerRecordType */
/**
 * @typedef {{
 *   index: number,
 *   type: LedgerRecordType,
 *   timestamp: string,
 *   sender: string,
 *   receiver: string,
 *   credits: number,
 *   detail: string,
 *   hash: string
 * }} LedgerBlock
 */

export function fakeHash() {
	return Array.from(
		{ length: 40 },
		() => HASH_CHARS[Math.floor(Math.random() * HASH_CHARS.length)]
	).join('');
}

/**
 * @param {string} str
 * @param {number} seed
 */
function djb2(str, seed) {
	let hash = seed;
	for (let i = 0; i < str.length; i++) {
		hash = (hash * 33) ^ str.charCodeAt(i);
		hash = hash >>> 0;
	}
	return hash >>> 0;
}

/**
 * Deterministic hash over a block's core fields — unlike fakeHash (pure
 * randomness, for the animated demo chain), this lets a share block's
 * integrity actually be recomputed and checked against its stored hash.
 * @param {{ sender: string, receiver: string, credits: number, timestamp: string }} block
 */
export function hashBlockContent(block) {
	const input = `${block.sender}|${block.receiver}|${block.credits}|${block.timestamp}`;
	const seeds = [5381, 52711, 33179, 104729, 7919];
	return seeds
		.map((seed) =>
			djb2(input + seed, seed)
				.toString(16)
				.padStart(8, '0')
		)
		.join('')
		.slice(0, 40);
}

/**
 * Recomputes a share block's content hash and compares it to the stored
 * hash — the "verify on chain" check for credit-share blocks.
 * @param {{ sender: string, receiver: string, credits: number, timestamp: string, hash: string }} block
 */
export function verifyBlock(block) {
	return hashBlockContent(block) === block.hash;
}

/** @param {number} minutesAgo */
function timestampMinutesAgo(minutesAgo) {
	return new Date(Date.now() - minutesAgo * 60_000).toLocaleTimeString();
}

/**
 * Builds the ledger's initial mixed-type block history, oldest first:
 * a handful of shared credit transactions, a snapshot allocation record
 * per pool contributor, and one AI recommendation log.
 * @param {Array<{ sender: string, receiver: string, credits: number }>} transactions
 * @param {Array<{ name: string, credits: number, type?: string }>} sellers
 * @param {string} aiRecommendationText
 * @returns {LedgerBlock[]}
 */
export function buildInitialLedger(transactions, sellers, aiRecommendationText) {
	/** @type {Omit<LedgerBlock, 'index'>[]} */
	const entries = [];

	transactions.slice(0, 3).forEach((tx, i) => {
		entries.push({
			type: 'transaction',
			timestamp: timestampMinutesAgo(30 - i * 8),
			sender: tx.sender,
			receiver: tx.receiver,
			credits: tx.credits,
			detail: `${tx.credits} credits transferred from ${tx.sender} to ${tx.receiver}.`,
			hash: fakeHash()
		});
	});

	sellers.slice(0, 3).forEach((seller, i) => {
		entries.push({
			type: 'allocation',
			timestamp: timestampMinutesAgo(14 - i * 4),
			sender: 'Community Energy Pool',
			receiver: seller.name,
			credits: seller.credits,
			detail: `${seller.credits.toFixed(1)} credits allocated to ${seller.name} for community distribution.`,
			hash: fakeHash()
		});
	});

	entries.push({
		type: 'ai-log',
		timestamp: timestampMinutesAgo(2),
		sender: 'AI Forecast Engine',
		receiver: 'Community Ledger',
		credits: 0,
		detail: aiRecommendationText,
		hash: fakeHash()
	});

	return entries.map((entry, i) => ({ index: i + 1, ...entry }));
}

/**
 * Mines one new block of a randomly-weighted type, using live pool state so
 * new blocks stay consistent with the current contributors.
 * @param {number} nextIndex
 * @param {Array<{ name: string, credits: number }>} sellers
 * @param {string} aiRecommendationText
 * @returns {LedgerBlock}
 */
export function mineLedgerBlock(nextIndex, sellers, aiRecommendationText) {
	const contributors = sellers.length ? sellers : [{ name: 'Community Energy Pool', credits: 1 }];
	const timestamp = new Date().toLocaleTimeString();
	const roll = Math.random();

	if (roll < 0.15) {
		return {
			index: nextIndex,
			type: 'ai-log',
			timestamp,
			sender: 'AI Forecast Engine',
			receiver: 'Community Ledger',
			credits: 0,
			detail: aiRecommendationText,
			hash: fakeHash()
		};
	}

	if (roll < 0.4) {
		const seller = contributors[Math.floor(Math.random() * contributors.length)];
		const amount = +(Math.random() * 6 + 1).toFixed(1);
		return {
			index: nextIndex,
			type: 'allocation',
			timestamp,
			sender: 'Community Energy Pool',
			receiver: seller.name,
			credits: amount,
			detail: `${amount} credits allocated to ${seller.name} for community distribution.`,
			hash: fakeHash()
		};
	}

	const sender = contributors[Math.floor(Math.random() * contributors.length)].name;
	const receiverOptions = ['You', ...contributors.map((seller) => seller.name)];
	const receiver = receiverOptions[Math.floor(Math.random() * receiverOptions.length)];
	const amount = +(Math.random() * 9 + 1).toFixed(1);

	return {
		index: nextIndex,
		type: 'transaction',
		timestamp,
		sender,
		receiver,
		credits: amount,
		detail: `${amount} credits transferred from ${sender} to ${receiver}.`,
		hash: fakeHash()
	};
}
