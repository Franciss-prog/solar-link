<script>
	import { page } from '$app/state';
	import Zap from 'lucide-svelte/icons/zap';
	import { reservedCredits, walletCredits } from '$stores/simulation';
	import logo from '$lib/assets/logo.png';

	const navItems = [
		{ href: '/simulation', label: 'Simulation' },
		{ href: '/forecast', label: 'Forecast' },
		{ href: '/community', label: 'Community' },
		{ href: '/share', label: 'Share' },
		{ href: '/users', label: 'Users' },
		{ href: '/ledger', label: 'Ledger' },
		{ href: '/contracts', label: 'Contracts' }
	];
</script>

<header
	class="sticky top-0 z-20 border-b border-[var(--color-cover-raised)] bg-[rgba(42,12,109,0.94)] backdrop-blur"
>
	<div
		class="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
	>
		<div class="flex items-center gap-3">
			<img src={logo} alt="SolarLink" class="h-10 w-10 object-contain" />
			<div>
				<p class="text-lg font-bold tracking-wide text-[var(--color-cream-text)]">SolarLink</p>
				<p class="text-xs text-[var(--color-cream-muted)]">Community Renewable Credit Network</p>
			</div>
		</div>

		<nav class="flex flex-wrap items-center gap-1 sm:gap-2">
			{#each navItems as item}
				<a
					href={item.href}
					class={`relative border-b-2 px-3 py-1.5 text-sm font-medium transition ${
						page.url.pathname === item.href
							? 'border-[var(--color-brass)] text-[var(--color-brass)]'
							: 'border-transparent text-[var(--color-cream-muted)] hover:border-[rgba(252,169,33,0.3)] hover:text-[var(--color-cream-text)]'
					}`}
				>
					{item.label}
				</a>
			{/each}
		</nav>

		<div class="cover-chip px-3 py-2 text-right">
			<p class="text-xs text-[var(--color-cream-muted)]">Wallet Balance</p>
			<p
				class="ledger-font flex items-center justify-end gap-1 text-sm font-semibold text-[var(--color-brass)]"
			>
				<Zap size={16} />
				{$walletCredits.toFixed(1)} credits
			</p>
			{#if $reservedCredits > 0}
				<p class="mt-0.5 text-[0.65rem] text-[var(--color-purple-accent-light)]">
					{$reservedCredits.toFixed(1)} reserved
				</p>
			{/if}
		</div>
	</div>
</header>
