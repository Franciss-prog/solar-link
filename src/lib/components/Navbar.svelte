<script>
	import { page } from '$app/state';
	import Zap from 'lucide-svelte/icons/zap';
	import { walletCredits } from '$stores/simulation';
	import logo from '$lib/assets/logo.png';

	const navItems = [
		{ href: '/', label: 'Dashboard' },
		{ href: '/simulation', label: 'Simulation' },
		{ href: '/community', label: 'Community' },
		{ href: '/users', label: 'Users' },
		{ href: '/ledger', label: 'Ledger' },
		{ href: '/contracts', label: 'Contracts' }
	];
</script>

<header
	class="sticky top-0 z-20 border-b border-[var(--color-muted-border)] bg-[rgba(23,11,54,0.9)] backdrop-blur"
>
	<div
		class="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
	>
		<div class="flex items-center gap-3">
			<img src={logo} alt="SolarLink" class="h-10 w-10 object-contain" />
			<div>
				<p class="text-lg font-bold tracking-wide text-[var(--color-text-primary)]">SolarLink</p>
				<p class="text-xs text-[var(--color-text-muted)]">Community Renewable Credit Network</p>
			</div>
		</div>

		<nav class="flex flex-wrap items-center gap-2 sm:gap-3">
			{#each navItems as item}
				<a
					href={item.href}
					class={`rounded-lg border px-3 py-1.5 text-sm transition ${
						page.url.pathname === item.href
							? 'border-[var(--color-solar)] bg-[rgba(252,169,33,0.12)] text-[var(--color-text-primary)]'
							: 'border-[var(--color-muted-border)] text-[var(--color-text-muted)] hover:border-[var(--color-leaf)] hover:text-[var(--color-text-primary)]'
					}`}
				>
					{item.label}
				</a>
			{/each}
		</nav>

		<div
			class="rounded-xl border border-[var(--color-muted-border)] bg-[var(--color-surface)] px-3 py-2 text-right"
		>
			<p class="text-xs text-[var(--color-text-muted)]">Wallet Balance</p>
			<p class="flex items-center justify-end gap-1 text-sm font-semibold text-[var(--color-leaf)]">
				<Zap size={16} />
				{$walletCredits.toFixed(1)} credits
			</p>
		</div>
	</div>
</header>
