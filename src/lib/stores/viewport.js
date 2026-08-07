// @ts-nocheck
// Desktop-width detection (≥1024px), for responsive branching inside
// components that need JS (not just CSS) awareness of the viewport.
//
// `isDesktop` is intentionally NOT persisted to sessionStorage — it reflects
// the live viewport, so it's a plain matchMedia-driven writable.
import { writable } from 'svelte/store';

const DESKTOP_QUERY = '(min-width: 1024px)';

function createDesktopStore() {
	const { subscribe, set } = writable(false);
	let mql = null;

	function sync() {
		if (mql) set(mql.matches);
	}

	function initialize() {
		if (mql || typeof window === 'undefined') return;
		mql = window.matchMedia(DESKTOP_QUERY);
		sync();
		mql.addEventListener('change', sync);
	}

	return { subscribe, set, initialize };
}

export const isDesktop = createDesktopStore();

export function initializeViewportStore() {
	isDesktop.initialize();
}
