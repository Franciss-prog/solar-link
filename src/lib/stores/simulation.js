// @ts-nocheck
import { writable } from 'svelte/store';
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

export function initializeSimulationStores() {
	walletCredits.initialize();
	sellers.initialize();
	transactions.initialize();
}

export function buyCredits(sellerId, quantity) {
	let selectedSeller;
	sellers.update((items) => {
		const next = items.map((seller) => {
			if (seller.id !== sellerId) return seller;
			selectedSeller = seller;

			if (seller.credits < quantity) {
				return seller;
			}

			return { ...seller, credits: seller.credits - quantity };
		});
		return next;
	});

	if (!selectedSeller || selectedSeller.credits < quantity) {
		return { ok: false, reason: 'Not enough credits available from this seller.' };
	}

	walletCredits.update((credits) => +(credits + quantity).toFixed(1));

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
		receiver: 'You',
		credits: quantity,
		pricePerCredit: selectedSeller.price
	};

	transactions.update((history) => [newTransaction, ...history]);
	return { ok: true, transaction: newTransaction };
}
