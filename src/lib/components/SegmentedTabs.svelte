<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { prefersReducedMotion } from '$lib/utils/motion';
	import Clock from 'lucide-svelte/icons/clock';
	import FileText from 'lucide-svelte/icons/file-text';
	import FileCheck2 from 'lucide-svelte/icons/file-check-2';

	/** @type {{ items: Array<{ label: string, href: string, icon?: any }> }} */
	let { items = [] } = $props();

	// Hub icons — keyed by route so the History / Ledger / Contracts switch
	// stays instantly recognizable on every hub page. Items may override with
	// their own `icon` prop.
	/** @type {Record<string, any>} */
	const HUB_ICONS = {
		'/transactions-mobile': Clock,
		'/ledger-mobile': FileText,
		'/contracts-mobile': FileCheck2
	};

	// Module-level so the pill can genuinely glide from the previously-active
	// hub when the route changes and this component remounts.
	let lastActiveHref = '';

	/** @type {HTMLElement | undefined} */
	let container;
	/** @type {HTMLElement | undefined} */
	let pillEl;
	/** @type {Record<string, HTMLElement>} */
	const segmentEls = {};
	let pill = $state({ x: 0, width: 0 });
	let animating = $state(false);

	/**
	 * @param {HTMLElement} el
	 */
	function measure(el) {
		if (!container || !el) return null;
		const cRect = container.getBoundingClientRect();
		const eRect = el.getBoundingClientRect();
		return {
			x: eRect.left - cRect.left - (container.clientLeft || 0),
			width: eRect.width
		};
	}

	/**
	 * @param {HTMLElement} el
	 * @param {boolean} animate
	 */
	function place(el, animate) {
		const m = measure(el);
		if (!m) return;
		animating = animate;
		pill = m;
	}

	$effect(() => {
		const href = page.url.pathname;
		const el = segmentEls[href] ?? segmentEls[items[0]?.href];
		if (!el) return;

		if (lastActiveHref && lastActiveHref !== href && segmentEls[lastActiveHref] && pillEl) {
			// Fresh mount after a hub switch: place the pill at the old segment
			// instantly, then glide to the new one with the Web Animations API.
			// WAAPI keyframes are deterministic — they can't be dropped by Svelte's
			// batched state flush or CSS-transition paint timing.
			const from = measure(segmentEls[lastActiveHref]);
			const to = measure(el);
			if (from && to) {
				animating = false; // transition off while we jump to the old spot
				pill = from;
				if (prefersReducedMotion()) {
					// No movement — just land on the new segment.
					animating = true;
					pill = to;
				} else {
					const glide = pillEl.animate(
						[
							{
								transform: `translateX(${from.x}px)`,
								width: `${from.width}px`
							},
							{
								transform: `translateX(${to.x}px)`,
								width: `${to.width}px`
							}
						],
						{
							duration: 260,
							easing: 'cubic-bezier(0.32, 0.72, 0, 1)'
						}
					);
					glide.onfinish = () => {
						animating = true;
						pill = to;
					};
				}
			}
		} else {
			place(el, false);
		}
		lastActiveHref = href;
	});

	// Keep the pill glued to its segment if the track resizes (font load,
	// rotation, viewport change).
	/** @type {ResizeObserver | undefined} */
	let observer;
	onMount(() => {
		if (typeof ResizeObserver === 'undefined') return;
		observer = new ResizeObserver(() => {
			const el = segmentEls[lastActiveHref];
			if (el) place(el, false);
		});
		if (container) observer.observe(container);
		return () => observer?.disconnect();
	});
</script>

<!-- Hub switch — History / Ledger / Contracts.
     Shared by the mobile hub pages, so the whole hub matches. -->
<div class="ios-segmented" bind:this={container}>
	<span
		bind:this={pillEl}
		class="ios-pill"
		class:ios-pill-instant={!animating}
		style="transform: translateX({pill.x}px); width: {pill.width}px;"
		aria-hidden="true"
	></span>
	{#each items as item (item.href)}
		{@const Icon = item.icon ?? HUB_ICONS[item.href]}
		{@const active = page.url.pathname === item.href}
		<a
			bind:this={segmentEls[item.href]}
			href={item.href}
			class:ios-segmented-active={active}
			aria-current={active ? 'page' : undefined}
		>
			{#if Icon}<Icon size={14} strokeWidth={2.2} aria-hidden="true" />{/if}
			<span>{item.label}</span>
		</a>
	{/each}
</div>

<style>
	/* ─── Elevated hub switch ──────────────────────────────────────────────────
	   Inset from the screen edges (16px gutters, matching the page sections),
	   rounder capsule corners, and a purple pill that glides behind the
	   active segment with a springy iOS ease. Icons make each hub instantly
	   recognizable: clock = history, document = ledger, check = contracts.  */
	.ios-segmented {
		position: relative;
		display: flex;
		gap: 4px;
		margin: 16px 16px 0;
		padding: 4px;
		background: rgba(120, 120, 128, 0.12); /* iOS fill tertiary */
		border: 0.5px solid rgba(60, 60, 67, 0.08);
		border-radius: 18px; /* rounder outer corners */
		box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
	}

	.ios-segmented a {
		position: relative;
		z-index: 1; /* text sits above the sliding pill */
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		flex: 1;
		min-width: 0;
		padding: 8px 10px;
		border-radius: 13px; /* rounder inner corners */
		font-size: 13px;
		font-weight: 500;
		line-height: 1.3;
		color: #3a3a3c;
		text-decoration: none;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		-webkit-tap-highlight-color: transparent;
		transition:
			color 180ms ease-out,
			opacity 100ms ease-out;
	}

	.ios-segmented a :global(svg) {
		flex-shrink: 0;
	}

	/* Active segment — white text over the gliding purple pill */
	.ios-segmented a.ios-segmented-active {
		color: #ffffff;
		font-weight: 600;
	}

	.ios-segmented a:active {
		opacity: 0.7;
		transition: none;
	}

	/* Sliding pill — absolutely positioned, translated behind the active
	   segment with a springy iOS ease curve. */
	.ios-pill {
		position: absolute;
		top: 4px;
		left: 0;
		height: calc(100% - 8px);
		border-radius: 13px;
		background: #534ab7;
		box-shadow: 0 2px 6px rgba(83, 74, 183, 0.35);
		pointer-events: none;
		transition:
			transform 260ms cubic-bezier(0.32, 0.72, 0, 1),
			width 260ms cubic-bezier(0.32, 0.72, 0, 1);
	}

	/* Jump placement (first paint / resize) — no transition */
	.ios-pill-instant {
		transition: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.ios-segmented a,
		.ios-pill {
			transition: none;
		}
	}

	/* Desktop — map onto the app's ledger tokens */
	@media (min-width: 768px) {
		.ios-segmented {
			background: var(--color-page-muted);
			border: 1px solid var(--color-rule);
			box-shadow: none;
		}

		.ios-segmented a {
			color: var(--color-ink-soft);
		}

		.ios-segmented a.ios-segmented-active {
			color: #ffffff;
		}

		.ios-pill {
			background: var(--color-purple-accent);
			box-shadow: none;
		}
	}
</style>
