// @ts-nocheck
import { get, writable } from 'svelte/store';
import { initialSellers, seedTransactions } from '$data/mockTransactions';
import { sampleUsers } from '$data/mockUsers';
import { hashBlockContent } from '$data/mockLedger';

const storage = {
	read(key, fallback) {
		if (typeof window === 'undefined') return fallback;
		const stored = sessionStorage.getItem(key);
		if (!stored) return fallback;

		try {
			return JSON.parse(stored);
		} catch {
			return fallback;
		}
	},
	write(key, value) {
		if (typeof window === 'undefined') return;
		sessionStorage.setItem(key, JSON.stringify(value));
	}
};

function createSessionStore(key, initialValue) {
	const store = writable(initialValue);
	const { subscribe, set, update } = store;

	function initialize() {
		set(storage.read(key, initialValue));
	}

	subscribe((value) => storage.write(key, value));

	return { subscribe, set, update, initialize };
}

export const walletCredits = createSessionStore('solarlink:walletCredits', 11);
export const sellers = createSessionStore('solarlink:sellers', initialSellers);
export const transactions = createSessionStore('solarlink:transactions', seedTransactions);
export const reservedCredits = createSessionStore('solarlink:reservedCredits', 0);
export const communityMembers = createSessionStore(
	'solarlink:communityMembers',
	sampleUsers.map((user) => ({ ...user }))
);
export const shareBlocks = createSessionStore('solarlink:shareBlocks', []);

export function initializeSimulationStores() {
	walletCredits.initialize();
	sellers.initialize();
	transactions.initialize();
	reservedCredits.initialize();
	communityMembers.initialize();
	shareBlocks.initialize();
}

/**
 * Earmarks a portion of the current wallet balance as "reserved" ahead of a
 * forecasted peak period. This is advisory only — it does not remove
 * credits from the wallet or lock them from being spent, consistent with
 * this project staying a frontend simulation.
 */
export function reserveCredits(amount) {
	const value = +Number(amount).toFixed(1);
	if (!Number.isFinite(value) || value <= 0) {
		return { ok: false, reason: 'Reservation amount must be greater than zero.' };
	}

	const available = get(walletCredits);
	if (value > available) {
		return { ok: false, reason: 'Not enough wallet credits to reserve that amount.' };
	}

	reservedCredits.set(value);
	return { ok: true };
}

export function releaseReservation() {
	reservedCredits.set(0);
}

/**
 * Transfers credits from the current user's wallet to a community member —
 * the mobile flow's Credit Transfer Confirmation (screen 12) primitive.
 * Mints a content-hashed block the same way shareCredits() does, so the
 * transfer can be shown/verified on the ledger and the success screen.
 */
export function allocateToMember(toSlug, amount) {
	const value = +Number(amount).toFixed(1);
	if (!Number.isFinite(value) || value <= 0) {
		return { ok: false, reason: 'Amount must be greater than zero.' };
	}

	const available = get(walletCredits);
	if (value > available) {
		return { ok: false, reason: 'Not enough wallet credits to allocate that amount.' };
	}

	let receiver;
	communityMembers.update((members) => {
		receiver = members.find((member) => member.slug === toSlug) ?? null;
		if (!receiver) return members;
		return members.map((member) =>
			member.slug === toSlug
				? { ...member, walletCredits: +(member.walletCredits + value).toFixed(1) }
				: member
		);
	});

	if (!receiver) {
		return { ok: false, reason: 'Could not find that community member.' };
	}

	walletCredits.update((credits) => +(credits - value).toFixed(1));

	const timestamp = new Date().toLocaleString('en-GB', {
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit'
	});

	const block = {
		id: `share-${Math.floor(Math.random() * 1_000_000)}`,
		timestamp,
		sender: 'You',
		receiver: receiver.name,
		credits: value
	};
	block.hash = hashBlockContent(block);

	shareBlocks.update((blocks) => [block, ...blocks]);
	transactions.update((history) => [
		{
			id: block.id,
			timestamp,
			type: 'SHARE',
			sender: 'You',
			receiver: receiver.name,
			credits: value,
			pricePerCredit: 0
		},
		...history
	]);

	return { ok: true, block };
}

function executeCreditPurchase(sellerId, quantity, receiverName) {
	const amount = Number(quantity);
	if (!Number.isFinite(amount) || amount <= 0) {
		return { ok: false, reason: 'Quantity must be greater than zero.' };
	}

	let selectedSeller;
	sellers.update((items) => {
		const contributor = items.find((seller) => seller.id === sellerId) ?? null;
		selectedSeller = contributor;

		if (!contributor || contributor.credits < amount) {
			return items;
		}

		return items.map((seller) => {
			if (seller.id !== contributor.id) return seller;
			return { ...seller, credits: +(seller.credits - amount).toFixed(1) };
		});
	});

	if (!selectedSeller || selectedSeller.credits < amount) {
		return { ok: false, reason: 'Not enough credits available from this pool contributor.' };
	}

	const receiver = receiverName?.trim() || 'You';
	if (receiver === 'You') {
		walletCredits.update((credits) => +(credits + amount).toFixed(1));
	} else {
		communityMembers.update((members) =>
			members.map((member) =>
				member.name === receiver
					? { ...member, walletCredits: +(member.walletCredits + amount).toFixed(1) }
					: member
			)
		);
	}

	const newTransaction = {
		id: `tx-${Math.floor(Math.random() * 1_000_000)}`,
		timestamp: new Date().toLocaleString('en-GB', {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit'
		}),
		type: 'BUY',
		sender: selectedSeller.name,
		receiver,
		credits: amount,
		pricePerCredit: selectedSeller.price
	};

	transactions.update((history) => [newTransaction, ...history]);
	return { ok: true, transaction: newTransaction };
}

export function buyCredits(sellerId, quantity) {
	return executeCreditPurchase(sellerId, quantity, 'You');
}

export function buyCreditsForMember(sellerId, quantity, buyerName) {
	return executeCreditPurchase(sellerId, quantity, buyerName);
}

/**
 * Peer-to-peer credit share between two community members. Moves the
 * amount directly between wallets (no pool involved) and mints a
 * content-hashed block so the transfer can be verified on the ledger.
 */
export function shareCredits(fromSlug, toSlug, amount) {
	const value = +Number(amount).toFixed(1);
	if (!Number.isFinite(value) || value <= 0) {
		return { ok: false, reason: 'Share amount must be greater than zero.' };
	}
	if (fromSlug === toSlug) {
		return { ok: false, reason: 'Pick two different community members.' };
	}

	let sender;
	let receiver;

	communityMembers.update((members) => {
		sender = members.find((member) => member.slug === fromSlug) ?? null;
		receiver = members.find((member) => member.slug === toSlug) ?? null;

		if (!sender || !receiver || sender.walletCredits < value) {
			return members;
		}

		return members.map((member) => {
			if (member.slug === sender.slug) {
				return { ...member, walletCredits: +(member.walletCredits - value).toFixed(1) };
			}
			if (member.slug === receiver.slug) {
				return { ...member, walletCredits: +(member.walletCredits + value).toFixed(1) };
			}
			return member;
		});
	});

	if (!sender || !receiver) {
		return { ok: false, reason: 'Could not find one of the selected community members.' };
	}
	if (sender.walletCredits < value) {
		return {
			ok: false,
			reason: `${sender.name} does not have enough credits to share that amount.`
		};
	}

	const timestamp = new Date().toLocaleString('en-GB', {
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit'
	});

	const block = {
		id: `share-${Math.floor(Math.random() * 1_000_000)}`,
		timestamp,
		sender: sender.name,
		receiver: receiver.name,
		credits: value
	};
	block.hash = hashBlockContent(block);

	shareBlocks.update((blocks) => [block, ...blocks]);
	transactions.update((history) => [
		{
			id: block.id,
			timestamp,
			type: 'SHARE',
			sender: sender.name,
			receiver: receiver.name,
			credits: value,
			pricePerCredit: 0
		},
		...history
	]);

	return { ok: true, block };
}
