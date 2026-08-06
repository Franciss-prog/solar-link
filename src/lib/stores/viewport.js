// @ts-nocheck
// Desktop-width detection for the mobile route group. The mobile iOS redesign
// is phone-first: at true desktop widths (≥1024px — the same breakpoint where
// the desktop Sidebar becomes a static rail) the mobile-flow pages render the
// ORIGINAL desktop passbook pages instead of the iOS pages. Phones and tablets
// below lg keep the new iOS design untouched.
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
