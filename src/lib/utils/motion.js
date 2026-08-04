// @ts-nocheck
import { fly as svelteFly, fade as svelteFade } from 'svelte/transition';

/**
 * Mirrors the reduced-motion check already used for the theme-toggle
 * view transition in src/lib/stores/theme.js — kept here too so motion
 * utilities don't need to import from the theme store.
 */
export function prefersReducedMotion() {
	return (
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

/**
 * Drop-in replacement for svelte/transition's fly. Under reduced motion,
 * drops the position change and falls back to a short opacity-only fade
 * (150ms) so the element still announces itself without moving.
 */
export function motionFly(node, params = {}) {
	if (prefersReducedMotion()) {
		return svelteFade(node, { delay: params.delay ?? 0, duration: 150 });
	}
	return svelteFly(node, params);
}

/**
 * Drop-in replacement for svelte/transition's fade. Under reduced motion,
 * caps duration at 150ms instead of removing the fade outright.
 */
export function motionFade(node, params = {}) {
	if (prefersReducedMotion()) {
		return svelteFade(node, { delay: params.delay ?? 0, duration: 150 });
	}
	return svelteFade(node, params);
}
