<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import LayoutDashboard from 'lucide-svelte/icons/layout-dashboard';
	import Network from 'lucide-svelte/icons/network';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import UsersRound from 'lucide-svelte/icons/users-round';
	import Sparkles from 'lucide-svelte/icons/sparkles';
	import Contact from 'lucide-svelte/icons/contact';
	import BookText from 'lucide-svelte/icons/book-text';
	import FileSignature from 'lucide-svelte/icons/file-signature';
	import History from 'lucide-svelte/icons/history';
	import UserRound from 'lucide-svelte/icons/user-round';
	import Zap from 'lucide-svelte/icons/zap';
	import Sun from 'lucide-svelte/icons/sun';
	import Moon from 'lucide-svelte/icons/moon';
	import Menu from 'lucide-svelte/icons/menu';
	import X from 'lucide-svelte/icons/x';
	import PanelLeftClose from 'lucide-svelte/icons/panel-left-close';
	import PanelLeftOpen from 'lucide-svelte/icons/panel-left-open';

	import { walletCredits, reservedCredits } from '$stores/simulation';
	import { theme, navCollapsed, toggleTheme, toggleNav } from '$stores/theme';
	import logo from '$lib/assets/logo.png';

	const navItems = [
		{ href: '/', label: 'Dashboard', icon: LayoutDashboard },
		{ href: '/simulation', label: 'Simulation', icon: Network },
		{ href: '/forecast', label: 'Forecast', icon: TrendingUp },
		{ href: '/community', label: 'Community', icon: UsersRound },
		{ href: '/insights', label: 'Insights', icon: Sparkles },
		{ href: '/users', label: 'Users', icon: Contact },
		{ href: '/ledger', label: 'Ledger', icon: BookText },
		{ href: '/contracts', label: 'Contracts', icon: FileSignature },
		{ href: '/transactions', label: 'History', icon: History }
	];

	let mobileOpen = $state(false);

	// The collapse-to-rail feature is desktop-only. Below the lg breakpoint the
	// sidebar is an off-canvas drawer that must always render fully expanded, so
	// the persisted `navCollapsed` preference only takes effect on wide screens.
	let isDesktop = $state(false);
	const collapsed = $derived(isDesktop && $navCollapsed);

	onMount(() => {
		const mq = window.matchMedia('(min-width: 1024px)');
		const sync = () => (isDesktop = mq.matches);
		sync();
		mq.addEventListener('change', sync);
		return () => mq.removeEventListener('change', sync);
	});

	const isActive = (/** @type {string} */ href) =>
		page.url.pathname === href || (href !== '/' && page.url.pathname.startsWith(href + '/'));

	function closeMobile() {
		mobileOpen = false;
	}
</script>

<!-- Mobile top bar (below lg) -->
<div class="mobile-bar">
	<button class="icon-btn" onclick={() => (mobileOpen = true)} aria-label="Open navigation">
		<Menu size={20} />
	</button>
	<a href="/" class="mobile-brand" onclick={closeMobile}>
		<img src={logo} alt="" class="brand-mark" />
		<span>SolarLink</span>
	</a>
	<button
		class="icon-btn"
		onclick={toggleTheme}
		aria-label="Switch to {$theme === 'dark' ? 'light' : 'dark'} mode"
	>
		{#if $theme === 'dark'}<Sun size={20} />{:else}<Moon size={20} />{/if}
	</button>
</div>

{#if mobileOpen}
	<button class="scrim" aria-label="Close navigation" onclick={closeMobile}></button>
{/if}

<aside class="sidebar" class:collapsed class:open={mobileOpen} aria-label="Primary">
	<div class="rail-head">
		<a href="/" class="brand" onclick={closeMobile} title="SolarLink">
			<img src={logo} alt="" class="brand-mark" />
			{#if !collapsed}
				<span class="brand-text">
					<span class="brand-name">SolarLink</span>
					<span class="brand-sub">Community Credit Network</span>
				</span>
			{/if}
		</a>
		<button class="icon-btn mobile-close" onclick={closeMobile} aria-label="Close navigation">
			<X size={18} />
		</button>
	</div>

	<nav class="rail-nav" aria-label="Sections">
		{#each navItems as item}
			{@const Icon = item.icon}
			{@const active = isActive(item.href)}
			<a
				href={item.href}
				class="nav-item"
				class:active
				aria-current={active ? 'page' : undefined}
				title={collapsed ? item.label : undefined}
				onclick={closeMobile}
			>
				<span class="nav-ribbon" aria-hidden="true"></span>
				<Icon size={20} />
				{#if !collapsed}<span class="nav-label">{item.label}</span>{/if}
			</a>
		{/each}
	</nav>

	<div class="rail-foot">
		<button
			class="foot-btn"
			onclick={toggleTheme}
			title={collapsed ? ($theme === 'dark' ? 'Light mode' : 'Dark mode') : undefined}
		>
			{#if $theme === 'dark'}<Sun size={20} />{:else}<Moon size={20} />{/if}
			{#if !collapsed}<span class="foot-label"
					>{$theme === 'dark' ? 'Light mode' : 'Dark mode'}</span
				>{/if}
		</button>

		{#if collapsed}
			<div class="wallet-token" title={`${$walletCredits.toFixed(1)} credits`}>
				<Zap size={16} />
				<span class="ledger-font">{$walletCredits.toFixed(1)}</span>
			</div>
		{:else}
			<div class="wallet-chip">
				<span class="wallet-label">Wallet balance</span>
				<p class="wallet-amount ledger-font">
					<Zap size={16} />
					{$walletCredits.toFixed(1)} credits
				</p>
				{#if $reservedCredits > 0}
					<p class="wallet-reserved">{$reservedCredits.toFixed(1)} reserved</p>
				{/if}
			</div>
		{/if}

		<a
			href="/profile"
			class="nav-item"
			class:active={isActive('/profile')}
			aria-current={isActive('/profile') ? 'page' : undefined}
			title={collapsed ? 'Profile' : undefined}
			onclick={closeMobile}
		>
			<span class="nav-ribbon" aria-hidden="true"></span>
			<UserRound size={20} />
			{#if !collapsed}<span class="nav-label">Profile</span>{/if}
		</a>

		<button
			class="collapse-btn"
			onclick={toggleNav}
			aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
		>
			{#if collapsed}
				<PanelLeftOpen size={18} />
			{:else}
				<PanelLeftClose size={18} />
				<span class="foot-label">Collapse</span>
			{/if}
		</button>
	</div>
</aside>

<style>
	.sidebar {
		position: fixed;
		inset: 0 auto 0 0;
		width: 264px;
		display: flex;
		flex-direction: column;
		background: var(--color-sidebar);
		border-right: 1px solid var(--color-sidebar-border);
		overflow: hidden;
		transform: translateX(-100%);
		transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
		z-index: 60;
	}

	.sidebar.open {
		transform: translateX(0);
	}

	/* Gilt page-edge seam — the passbook's gold-leafed spine. */
	.sidebar::after {
		content: '';
		position: absolute;
		inset: 0 0 0 auto;
		width: 2px;
		background: linear-gradient(
			180deg,
			rgba(252, 169, 33, 0) 0%,
			var(--color-sidebar-seam) 16%,
			var(--color-sidebar-seam) 84%,
			rgba(252, 169, 33, 0) 100%
		);
		pointer-events: none;
	}

	.rail-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		padding: 1rem 0.9rem;
		min-height: 4.25rem;
		border-bottom: 1px solid var(--color-sidebar-border);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		min-width: 0;
		text-decoration: none;
		color: var(--color-sidebar-ink-strong);
	}

	.brand-mark {
		width: 2rem;
		height: 2rem;
		object-fit: contain;
		flex: none;
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1.15;
		min-width: 0;
	}

	.brand-name {
		font-weight: 700;
		font-size: 1.05rem;
		letter-spacing: 0.01em;
		white-space: nowrap;
	}

	.brand-sub {
		font-size: 0.68rem;
		color: var(--color-sidebar-ink);
		white-space: nowrap;
	}

	.rail-nav {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		padding: 0.6rem;
		overflow-y: auto;
		overflow-x: hidden;
	}

	.nav-item {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.85rem;
		padding: 0.6rem 0.75rem;
		border-radius: 0.375rem;
		color: var(--color-sidebar-ink);
		font-size: 0.9rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
		transition:
			color 0.15s ease,
			background-color 0.15s ease;
	}

	.nav-item:hover {
		color: var(--color-sidebar-ink-strong);
		background: var(--color-sidebar-raised);
	}

	.nav-item.active {
		color: var(--color-brass);
		background: var(--color-sidebar-active-wash);
	}

	.nav-label,
	.foot-label {
		min-width: 0;
	}

	/* Bookmark-ribbon tab on the spine, not a filled pill. */
	.nav-ribbon {
		position: absolute;
		left: -0.6rem;
		top: 50%;
		width: 3px;
		height: 60%;
		border-radius: 0 3px 3px 0;
		background: var(--color-brass);
		transform: translateY(-50%) scaleY(0);
		transition: transform 0.18s ease;
	}

	.nav-item.active .nav-ribbon {
		transform: translateY(-50%) scaleY(1);
	}

	.rail-foot {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.6rem;
		border-top: 1px solid var(--color-sidebar-border);
	}

	.foot-btn,
	.collapse-btn {
		display: flex;
		align-items: center;
		gap: 0.85rem;
		width: 100%;
		padding: 0.55rem 0.75rem;
		border: none;
		border-radius: 0.375rem;
		background: transparent;
		color: var(--color-sidebar-ink);
		font-family: inherit;
		font-size: 0.85rem;
		font-weight: 500;
		text-align: left;
		white-space: nowrap;
		cursor: pointer;
		transition:
			color 0.15s ease,
			background-color 0.15s ease;
	}

	.foot-btn:hover,
	.collapse-btn:hover {
		color: var(--color-sidebar-ink-strong);
		background: var(--color-sidebar-raised);
	}

	.wallet-chip {
		margin: 0.15rem 0.1rem;
		padding: 0.6rem 0.75rem;
		border-radius: 0.625rem;
		background: var(--color-sidebar-raised);
		border: 1px solid var(--color-sidebar-border);
	}

	.wallet-label {
		font-size: 0.7rem;
		color: var(--color-sidebar-ink);
	}

	.wallet-amount {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		margin-top: 0.15rem;
		font-size: 1rem;
		font-weight: 600;
		color: var(--color-brass);
	}

	.wallet-reserved {
		margin-top: 0.15rem;
		font-size: 0.65rem;
		color: var(--color-purple-accent-light);
	}

	.wallet-token {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.1rem;
		margin: 0.15rem 0.35rem;
		padding: 0.45rem 0;
		border-radius: 0.625rem;
		background: var(--color-sidebar-raised);
		border: 1px solid var(--color-sidebar-border);
		color: var(--color-brass);
		font-size: 0.72rem;
		font-weight: 600;
	}

	.icon-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border: 1px solid transparent;
		border-radius: 0.375rem;
		background: transparent;
		color: var(--color-sidebar-ink-strong);
		cursor: pointer;
		transition: background-color 0.15s ease;
	}

	.icon-btn:hover {
		background: var(--color-sidebar-raised);
	}

	.mobile-bar {
		position: fixed;
		inset: 0 0 auto 0;
		height: 56px;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0 0.8rem;
		background: var(--color-sidebar);
		border-bottom: 1px solid var(--color-sidebar-border);
		z-index: 50;
	}

	.mobile-brand {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-right: auto;
		color: var(--color-sidebar-ink-strong);
		font-weight: 600;
		text-decoration: none;
	}

	.mobile-brand .brand-mark {
		width: 1.75rem;
		height: 1.75rem;
	}

	.scrim {
		position: fixed;
		inset: 0;
		border: none;
		background: var(--color-scrim);
		cursor: pointer;
		z-index: 55;
	}

	.mobile-close {
		flex: none;
	}

	/* Collapse-to-rail is a desktop affordance; the mobile drawer is always full. */
	.collapse-btn {
		display: none;
	}

	.nav-item:focus-visible,
	.foot-btn:focus-visible,
	.collapse-btn:focus-visible,
	.icon-btn:focus-visible,
	.brand:focus-visible {
		outline: 2px solid var(--color-brass);
		outline-offset: 2px;
	}

	/* Desktop: static rail, collapsible to icon-only. */
	@media (min-width: 1024px) {
		.mobile-bar,
		.scrim,
		.mobile-close {
			display: none;
		}

		.collapse-btn {
			display: flex;
		}

		.sidebar {
			width: var(--rail-w, 248px);
			transform: none;
			transition: width 0.28s cubic-bezier(0.22, 1, 0.36, 1);
		}

		.sidebar.collapsed .rail-head {
			justify-content: center;
			padding-left: 0;
			padding-right: 0;
		}

		.sidebar.collapsed .brand {
			gap: 0;
		}

		.sidebar.collapsed .nav-item,
		.sidebar.collapsed .foot-btn,
		.sidebar.collapsed .collapse-btn {
			justify-content: center;
			gap: 0;
			padding-left: 0;
			padding-right: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sidebar,
		.nav-ribbon {
			transition: none;
		}
	}
</style>
