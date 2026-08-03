// @ts-nocheck
// Simulated auth session for the mobile flow — no real backend, no real
// auth provider. Follows the sessionStorage-backed pattern in
// stores/simulation.js so the session survives navigation within a demo.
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

function slugify(name) {
	return (
		name
			.trim()
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/(^-|-$)/g, '') || `user-${Math.floor(Math.random() * 100000)}`
	);
}

export const authSession = createSessionStore('solarlink:authSession', {
	isAuthenticated: false,
	user: null
});

export const onboardingSeen = createSessionStore('solarlink:onboardingSeen', false);

export function initializeAuthStore() {
	authSession.initialize();
	onboardingSeen.initialize();
}

export function completeOnboarding() {
	onboardingSeen.set(true);
}

/**
 * @param {{ name: string, email: string, role: 'producer' | 'consumer' }} details
 */
export function registerUser({ name, email, role }) {
	const user = {
		slug: slugify(name),
		name: name.trim(),
		email: email.trim(),
		role,
		type: 'household',
		walletCredits: 5
	};
	authSession.set({ isAuthenticated: true, user });
	return user;
}

/**
 * Login is fully simulated — any email/password combination is accepted.
 * @param {string} email
 */
export function login(email) {
	const namePart = email.split('@')[0]?.replace(/[._]+/g, ' ') || 'Demo User';
	const displayName = namePart.replace(/\b\w/g, (letter) => letter.toUpperCase());
	const user = {
		slug: slugify(displayName),
		name: displayName,
		email: email.trim(),
		role: 'producer',
		type: 'household',
		walletCredits: 5
	};
	authSession.set({ isAuthenticated: true, user });
	return user;
}

export function continueAsGuest() {
	const user = {
		slug: 'juan-dela-cruz',
		name: 'Juan Dela Cruz',
		email: 'juan.delacruz@demo.solarlink',
		role: 'producer',
		type: 'household',
		walletCredits: 5
	};
	authSession.set({ isAuthenticated: true, user });
	return user;
}

export function logout() {
	authSession.set({ isAuthenticated: false, user: null });
}
