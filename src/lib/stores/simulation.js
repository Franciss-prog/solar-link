// @ts-nocheck
import { get, writable } from 'svelte/store';
import { initialSellers, seedTransactions } from '$data/mockTransactions';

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

export function initializeSimulationStores() {
	walletCredits.initialize();
	sellers.initialize();
	transactions.initialize();
	reservedCredits.initialize();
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
