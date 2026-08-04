<script>
	// @ts-nocheck
	import { page } from '$app/state';
	import House from 'lucide-svelte/icons/house';
	import Store from 'lucide-svelte/icons/store';
	import FileText from 'lucide-svelte/icons/file-text';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import UserRound from 'lucide-svelte/icons/user-round';
	import logo from '$lib/assets/logo.png';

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

	const isAuthScreen = $derived(AUTH_ROUTES.has(page.url.pathname));
	const showNav = $derived(TAB_ROUTES.has(page.url.pathname));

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

{#if isAuthScreen}
	<!-- Splash/Onboarding/Login/Register: centered form on mobile, form + brand
	     panel split on wide viewports instead of a narrow column in empty space. -->
	<div class="mobile-outer flex min-h-screen w-full">
		<div class="flex w-full flex-col justify-center px-6 py-10 sm:px-12 lg:w-1/2 lg:px-20 xl:px-28">
			<div class="mx-auto w-full max-w-sm">
				{@render children()}
			</div>
		</div>
		<div class="brand-panel relative hidden w-1/2 items-center justify-center lg:flex">
			<div class="max-w-sm px-10 text-center">
				<img src={logo} alt="SolarLink" class="mx-auto h-24 w-24 object-contain" />
				<h2 class="ledger-font mt-6 text-3xl font-bold text-[var(--color-cream-text)]">
					SolarLink
				</h2>
				<p class="mt-3 text-sm text-[var(--color-cream-muted)]">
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
				<span class="ledger-font text-sm font-bold text-[var(--color-ink)]">SolarLink</span>
			</div>
			{#each tabs as tab (tab.label)}
				<a
					href={tab.href}
					class={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
						isActive(tab)
							? 'bg-[var(--color-page-muted)] text-[var(--color-purple-accent)]'
							: 'text-[var(--color-ink-soft)] hover:bg-[var(--color-page-muted)] hover:text-[var(--color-ink)]'
					}`}
				>
					<tab.icon size={18} strokeWidth={isActive(tab) ? 2.4 : 2} />
					{tab.label}
				</a>
			{/each}
		</nav>

		<div class="flex min-h-screen flex-1 flex-col">
			<div class="mx-auto w-full max-w-5xl flex-1 pb-24 md:pb-10">
				{@render children()}
			</div>

			{#if showNav}
				<nav
					class="mobile-bottom-nav sticky bottom-0 flex items-stretch justify-between px-1 py-2 md:hidden"
				>
					{#each tabs as tab (tab.label)}
						<a
							href={tab.href}
							class={`flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[0.65rem] font-medium transition ${
								isActive(tab)
									? 'text-[var(--color-purple-accent)]'
									: 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
							}`}
						>
							<tab.icon size={20} strokeWidth={isActive(tab) ? 2.4 : 2} />
							{tab.label}
						</a>
					{/each}
				</nav>
			{/if}
		</div>
	</div>
{/if}
