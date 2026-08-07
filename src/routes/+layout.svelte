<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { motionFade } from '$lib/utils/motion';
	import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
	import { page } from '$app/state';
	import favicon from '$lib/assets/favicon.svg';
	import Sidebar from '$components/Sidebar.svelte';
	import { initializeSimulationStores } from '$stores/simulation';
	import { initializeAuthStore } from '$stores/auth';
	import { initializeMobileStores } from '$stores/mobile';
	import { navCollapsed, initThemePreferences } from '$stores/theme';
	import { isDesktop, initializeViewportStore } from '$stores/viewport';
	import '../app.css';

	let { children } = $props();

	const AUTH_ROUTES = new Set(['/', '/onboarding', '/login', '/register']);

	/** @type {Record<string, string>} */
	const DESKTOP_REDIRECTS = {
		'/home': '/simulation',
		'/marketplace': '/simulation',
		'/generate': '/simulation',
		'/ai-matching': '/insights',
		'/forecast-mobile': '/forecast',
		'/community-mobile': '/community',
		'/insights-mobile': '/insights',
		'/transactions-mobile': '/transactions',
		'/ledger-mobile': '/ledger',
		'/contracts-mobile': '/contracts',
		'/profile-mobile': '/profile',
		'/transaction-success': '/transactions'
	};

	/** @param {string} pathname */
	function desktopRedirectTarget(pathname) {
		if (pathname in DESKTOP_REDIRECTS) return DESKTOP_REDIRECTS[pathname];
		if (pathname.startsWith('/transfer/')) return '/transactions';
		return null;
	}

	$effect(() => {
		if (!$isDesktop || AUTH_ROUTES.has(page.url.pathname)) return;
		const target = desktopRedirectTarget(page.url.pathname);
		if (target) goto(target, { replaceState: true });
	});

	// Routes owned by the new (mobile) route group render their own
	// phone-frame shell — this bare root layout only supplies fonts/favicon
	// for them, skipping the desktop Sidebar/disclaimer/footer chrome below.
	const MOBILE_FLOW_ROUTES = [
		'/',
		'/onboarding',
		'/login',
		'/register',
		'/home',
		'/generate',
		'/marketplace',
		'/ai-matching',
		'/forecast-mobile',
		'/community-mobile',
		'/insights-mobile',
		'/transfer',
		'/contracts-mobile',
		'/ledger-mobile',
		'/transaction-success',
		'/transactions-mobile',
		'/profile-mobile'
	];
	const isMobileFlow = $derived(
		MOBILE_FLOW_ROUTES.some(
			(route) => page.url.pathname === route || page.url.pathname.startsWith(route + '/')
		)
	);

	const isDesktopView = $derived(isMobileFlow && $isDesktop && !AUTH_ROUTES.has(page.url.pathname));

	onMount(() => {
		initializeSimulationStores();
		initializeAuthStore();
		initializeMobileStores();
		initThemePreferences();
		initializeViewportStore();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Fragment+Mono&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

{#if isMobileFlow && !isDesktopView}
	{@render children()}
{:else}
	<div class="app-shell" style="--rail-w: {$navCollapsed ? '76px' : '248px'}">
		<Sidebar />

		<div class="content-col">
			<div class="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
				<div
					class="flex items-center gap-2 rounded-lg border border-[rgba(252,169,33,0.3)] bg-(--color-cover-raised) px-4 py-2 text-xs text-(--color-cream-muted) sm:text-sm"
				>
					<TriangleAlert size={16} class="shrink-0 text-(--color-brass)" />
					This is a frontend simulation. No real energy or blockchain data is used.
				</div>
			</div>

			<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
				{#key page.url.pathname}
					<div
						in:motionFade={{ duration: 240 }}
						out:motionFade={{ duration: 180 }}
						class="soft-entrance"
					>
						{@render children()}
					</div>
				{/key}
			</main>

			<footer
				class="border-t border-(--color-cover-raised) bg-(--color-cover) px-4 py-4 text-center text-xs text-(--color-cream-muted) sm:text-sm"
			>
				SolarLink © 2026 — Powering Communities Through Clean Energy
			</footer>
		</div>
	</div>
{/if}

<style>
	.content-col {
		display: flex;
		min-height: 100dvh;
		flex-direction: column;
		padding-top: 56px; /* clears the fixed mobile top bar */
	}

	@media (min-width: 1024px) {
		.content-col {
			padding-top: 0;
			margin-left: var(--rail-w, 248px);
			transition: margin-left 0.28s cubic-bezier(0.22, 1, 0.36, 1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.content-col {
			transition: none;
		}
	}
</style>
