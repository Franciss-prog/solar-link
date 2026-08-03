// @ts-nocheck
import { get, writable } from 'svelte/store';

/**
 * Theme + sidebar chrome state. Persisted through the same sessionStorage
 * convention as simulation.js so a demo resets between sessions (never
 * localStorage). All storage + DOM access is guarded for SSR, since routes
 * render on the server first.
 */

const THEME_KEY = 'solarlink:theme';
const RAIL_KEY = 'solarlink:navCollapsed';

function readSession(key, fallback) {
	if (typeof window === 'undefined') return fallback;
	try {
		const stored = sessionStorage.getItem(key);
		return stored === null ? fallback : JSON.parse(stored);
	} catch {
		return fallback;
	}
}

function writeSession(key, value) {
	if (typeof window === 'undefined') return;
	sessionStorage.setItem(key, JSON.stringify(value));
}

/** 'light' | 'dark' — the passbook read under a white desk lamp, or after hours. */
export const theme = writable('light');

/** Desktop rail collapsed to icon-only. */
export const navCollapsed = writable(false);

theme.subscribe((value) => writeSession(THEME_KEY, value));
navCollapsed.subscribe((value) => writeSession(RAIL_KEY, value));

function applyThemeAttribute(value) {
	if (typeof document === 'undefined') return;
	document.documentElement.dataset.theme = value;
}

function prefersReducedMotion() {
	return (
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

/**
 * Resolve the stored preference (or the OS setting on a first visit) and sync
 * it onto <html data-theme>. Called once on mount; an inline script in
 * app.html applies the same value pre-paint to avoid a flash.
 */
export function initThemePreferences() {
	const stored = readSession(THEME_KEY, null);
	const resolved =
		stored ??
		(typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-color-scheme: dark)').matches
			? 'dark'
			: 'light');

	theme.set(resolved);
	applyThemeAttribute(resolved);
	navCollapsed.set(readSession(RAIL_KEY, false));
}

export function toggleNav() {
	navCollapsed.update((value) => !value);
}

/**
 * Flip the theme with a circular reveal that blooms out of the pressed
 * control — the new register is "poured" over the old one from the toggle,
 * like turning the passbook to reveal a different page. Uses the View
 * Transitions API where available; falls back to an instant swap when the
 * browser lacks it or the user asked for reduced motion.
 */
export function toggleTheme(event) {
	const next = get(theme) === 'dark' ? 'light' : 'dark';

	const apply = () => {
		theme.set(next);
		applyThemeAttribute(next);
	};

	const doc = typeof document !== 'undefined' ? document : null;
	if (!doc || typeof doc.startViewTransition !== 'function' || prefersReducedMotion()) {
		apply();
		return;
	}

	// Origin of the reveal = the centre of the control that was pressed.
	const target = event && event.currentTarget;
	const rect =
		target && typeof target.getBoundingClientRect === 'function'
			? target.getBoundingClientRect()
			: null;
	const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
	const y = rect ? rect.top + rect.height / 2 : 40;
	const endRadius = Math.hypot(
		Math.max(x, window.innerWidth - x),
		Math.max(y, window.innerHeight - y)
	);

	const transition = doc.startViewTransition(apply);
	transition.ready
		.then(() => {
			doc.documentElement.animate(
				{
					clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
				},
				{
					duration: 560,
					easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
					pseudoElement: '::view-transition-new(root)'
				}
			);
		})
		.catch(() => {});
}
