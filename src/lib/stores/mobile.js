// @ts-nocheck
// Mobile-flow-only recent activity feed. Kept separate from the desktop
// `transactions` store in stores/simulation.js so mobile screens 5-9 can log
// their own activity without altering what the existing Ledger/Community
// desktop pages render from that shared store.
import { writable } from 'svelte/store';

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

export const mobileActivityLog = createSessionStore('solarlink:mobileActivityLog', []);

export function initializeMobileStores() {
	mobileActivityLog.initialize();
}

export function logActivity(text) {
	mobileActivityLog.update((log) =>
		[
			{ id: `act-${Math.floor(Math.random() * 1_000_000)}`, text, timestamp: Date.now() },
			...log
		].slice(0, 8)
	);
}
