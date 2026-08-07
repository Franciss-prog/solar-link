<script>
	// @ts-nocheck
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import House from 'lucide-svelte/icons/house';
	import Store from 'lucide-svelte/icons/store';
	import FileText from 'lucide-svelte/icons/file-text';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import UserRound from 'lucide-svelte/icons/user-round';
	import logo from '$lib/assets/logo.png';
	import { motionFade } from '$lib/utils/motion';

	let { children } = $props();

	const AUTH_ROUTES = new Set(['/', '/onboarding', '/login', '/register']);
	const TAB_ROUTES = new Set([
		'/home',
		'/generate',
		'/marketplace',
		'/ai-matching',
		'/forecast-mobile',
		'/community-mobile',
		'/insights-mobile',
		'/transactions-mobile',
		'/ledger-mobile',
		'/contracts-mobile',
		'/profile-mobile'
	]);

	// Both hubs (History/Ledger/Contracts and Forecast/Community/Insights)
	// share the SegmentedTabs strip. When switching between hub pages the
	// page-level fade is skipped (duration 0) so the pill's own glide is the
	// only motion on screen — otherwise the whole-page fade swallows it.
	const HUB_ROUTES = new Set([
		'/transactions-mobile',
		'/ledger-mobile',
		'/contracts-mobile',
		'/forecast-mobile',
		'/community-mobile',
		'/insights-mobile'
	]);
	let hubToHubSwitch = $state(false);

	// Set *before* the route change lands (onNavigate fires at navigation
	// start), so the keyed wrapper below re-mounts with the 0ms fade.
	onNavigate((navigation) => {
		const from = navigation.from?.url.pathname ?? '';
		const to = navigation.to?.url.pathname ?? '';
		hubToHubSwitch = HUB_ROUTES.has(from) && HUB_ROUTES.has(to);
	});

	const isAuthScreen = $derived(AUTH_ROUTES.has(page.url.pathname));
	const showNav = $derived(TAB_ROUTES.has(page.url.pathname));
	// The home screen's content is short, so it keeps a tight bottom gutter and
	// the Recent Activity list sits right above the tab bar (no empty gray band).
	const isHome = $derived(page.url.pathname === '/home');

	// "Transactions" and "Insights" are hubs: each covers a few related
	// screens (screen 10-14) reached via an in-page SegmentedTabs strip, so
	// the tab stays highlighted across all of them, not just its own href.
	const tabs = [
		{ href: '/home', label: 'Home', icon: House },
		{ href: '/marketplace', label: 'Marketplace', icon: Store },
		{
			href: '/transactions-mobile',
			label: 'Transactions',
			icon: FileText,
			hub: ['/transactions-mobile', '/ledger-mobile', '/contracts-mobile']
		},
		{
			href: '/forecast-mobile',
			label: 'Insights',
			icon: TrendingUp,
			hub: ['/forecast-mobile', '/community-mobile', '/insights-mobile']
		},
		{ href: '/profile-mobile', label: 'Profile', icon: UserRound }
	];

	function isActive(tab) {
		return tab.hub ? tab.hub.includes(page.url.pathname) : page.url.pathname === tab.href;
	}
</script>

{#if page.url.pathname === '/onboarding' || page.url.pathname === '/'}
	<!-- Landing + Onboarding: my new designs are full-bleed on mobile; on
	     desktop (lg+) the original split is restored — lavender left column
	     with the page content, brand panel on the right half. -->
	<div class="flex min-h-screen w-full flex-col lg:flex-row">
		<div
			class="w-full lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:bg-(--color-page-muted) lg:px-20 xl:px-28"
		>
			{#key page.url.pathname}
				<div in:motionFade={{ duration: 240 }} out:motionFade={{ duration: 180 }}>
					{@render children()}
				</div>
			{/key}
		</div>
		<div class="brand-panel relative hidden w-1/2 items-center justify-center lg:flex">
			<div class="max-w-sm px-10 text-center">
				<img src={logo} alt="SolarLink" class="mx-auto h-24 w-24 object-contain" />
				<h2 class="ledger-font mt-6 text-3xl font-bold text-(--color-cream-text)">SolarLink</h2>
				<p class="mt-3 text-sm text-(--color-cream-muted)">
					Generate solar, earn transferable Energy Credits, and trade with your neighborhood co-op.
				</p>
			</div>
		</div>
	</div>
{:else if isAuthScreen}
	<!-- Splash/Onboarding/Login/Register: centered form on mobile, form + brand
	     panel split on wide viewports instead of a narrow column in empty space. -->
	<div class="flex min-h-screen w-full bg-(--color-page)">
		<div class="flex w-full flex-col justify-center px-6 py-10 sm:px-12 lg:w-1/2 lg:px-20 xl:px-28">
			<div class="mx-auto w-full max-w-sm">
				{#key page.url.pathname}
					<div in:motionFade={{ duration: 240 }} out:motionFade={{ duration: 180 }}>
						{@render children()}
					</div>
				{/key}
			</div>
		</div>
		<div class="brand-panel relative hidden w-1/2 items-center justify-center lg:flex">
			<div class="max-w-sm px-10 text-center">
				<img src={logo} alt="SolarLink" class="mx-auto h-24 w-24 object-contain" />
				<h2 class="ledger-font mt-6 text-3xl font-bold text-(--color-cream-text)">SolarLink</h2>
				<p class="mt-3 text-sm text-(--color-cream-muted)">
					Generate solar, earn transferable Energy Credits, and trade with your neighborhood co-op.
				</p>
			</div>
		</div>
	</div>
{:else}
	<!-- Dashboard/Generate/Marketplace/AI Matching/Forecast: sidebar nav on
	     desktop, bottom tab bar on mobile, content column widens with viewport. -->
	<div class="mobile-outer flex min-h-screen w-full">
		<nav
			class="mobile-sidebar sticky top-0 hidden h-screen w-56 shrink-0 flex-col gap-1 p-4 md:flex"
		>
			<div class="mb-6 flex items-center gap-2 px-2">
				<img src={logo} alt="SolarLink" class="h-8 w-8 object-contain" />
				<span class="ledger-font text-sm font-bold text-(--color-ink)">SolarLink</span>
			</div>
			{#each tabs as tab (tab.label)}
				<a
					href={tab.href}
					class={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
						isActive(tab)
							? 'bg-(--color-page-muted) text-(--color-purple-accent)'
							: 'text-(--color-ink-soft) hover:bg-(--color-page-muted) hover:text-(--color-ink)'
					}`}
				>
					<tab.icon size={18} strokeWidth={isActive(tab) ? 2.4 : 2} />
					{tab.label}
				</a>
			{/each}
		</nav>

		<div class="flex min-h-screen min-w-0 flex-1 flex-col">
			<div class="mx-auto w-full max-w-5xl min-w-0 flex-1 md:pb-10 {isHome ? 'pb-6' : 'pb-24'}">
				{#key page.url.pathname}
					<div
						in:motionFade={{ duration: hubToHubSwitch ? 0 : 240 }}
						out:motionFade={{ duration: hubToHubSwitch ? 0 : 180 }}
					>
						{@render children()}
					</div>
				{/key}
			</div>

			{#if showNav}
				<nav class="ios-tab-bar md:hidden" aria-label="Main navigation">
					{#each tabs as tab (tab.label)}
						{@const active = isActive(tab)}
						<a
							href={tab.href}
							class="ios-tab"
							class:ios-tab-active={active}
							aria-current={active ? 'page' : undefined}
						>
							<tab.icon
								size={28}
								strokeWidth={active ? 2 : 1.8}
								fill={active ? 'currentColor' : 'none'}
							/>
						</a>
					{/each}
				</nav>
			{/if}
		</div>
	</div>
{/if}

<style>
	/* ─── iOS Cupertino Tab Bar ─────────────────────────────────────────────────
	   Faithful UITabBar reproduction for the web.
	   - White frosted glass with 0.5px hairline top separator
	   - Label-free, icon-only tabs (iPhone style)
	   - Active: brand purple tint
	   - Inactive: system gray
	   - 44pt minimum touch target per row
	   - Instant opacity feedback on press-down (Apple §1: respond on pointer-down)
	   ─────────────────────────────────────────────────────────────────────────── */

	.ios-tab-bar {
		position: sticky;
		bottom: 0;
		display: flex;
		align-items: stretch;
		justify-content: space-around;
		/* Label-free bar: taller than the 49pt iOS default so the larger
		   icons sit comfortably centered. */
		padding-top: 10px;
		padding-bottom: max(env(safe-area-inset-bottom, 12px), 12px);
		padding-left: 0;
		padding-right: 0;
		min-height: 64px;
		/* Frosted glass — iOS UITabBar material */
		background: rgba(255, 255, 255, 0.85);
		backdrop-filter: blur(20px) saturate(180%);
		-webkit-backdrop-filter: blur(20px) saturate(180%);
		/* Hairline top separator — iOS uses 0.5px at device pixel density */
		border-top: 0.5px solid rgba(60, 60, 67, 0.2);
		z-index: 10;
	}

	/* Each tab — single centered icon, full-height tap area */
	.ios-tab {
		display: flex;
		flex: 1;
		min-width: 0; /* let tabs shrink below their icon width on narrow screens */
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 6px 4px;
		text-decoration: none;
		/* Inactive: iOS systemGray2 */
		color: #8e8e93;
		-webkit-tap-highlight-color: transparent;
		/* Instant opacity on press — Apple: respond on pointer-down */
		transition: opacity 100ms ease-out;
	}

	.ios-tab:active {
		opacity: 0.4;
		transition: none; /* immediate, not animated */
	}

	/* Active: brand purple */
	.ios-tab.ios-tab-active {
		color: #7951d8;
	}

	@media (prefers-reduced-motion: reduce) {
		.ios-tab {
			transition: none;
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		.ios-tab-bar {
			background: #ffffff;
			backdrop-filter: none;
			-webkit-backdrop-filter: none;
		}
	}
</style>
