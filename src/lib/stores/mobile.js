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

// Handoff for the Transfer Confirmation -> Transaction Success step (screens
// 12 -> 15): holds the most recently completed transfer so the success
// screen can render its receiver/credits/hash without threading them
// through the URL.
export const lastTransfer = createSessionStore('solarlink:lastTransfer', null);

export function initializeMobileStores() {
	mobileActivityLog.initialize();
	lastTransfer.initialize();
}

// `type` drives the icon tile rendered on the home screen's Recent Activity
// list (generate | transfer | ai | reserve); older stored entries without a
// type fall back to 'generate' in the UI.
export function logActivity(text, type = 'generate') {
	mobileActivityLog.update((log) =>
		[
			{ id: `act-${Math.floor(Math.random() * 1_000_000)}`, text, type, timestamp: Date.now() },
			...log
		].slice(0, 8)
	);
}
