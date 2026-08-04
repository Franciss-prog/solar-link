<script>
	// @ts-nocheck
	import Sun from 'lucide-svelte/icons/sun';
	import Share2 from 'lucide-svelte/icons/share-2';
	import Leaf from 'lucide-svelte/icons/leaf';
	import Pencil from 'lucide-svelte/icons/pencil';
	import Bell from 'lucide-svelte/icons/bell';
	import LifeBuoy from 'lucide-svelte/icons/life-buoy';
	import LogOut from 'lucide-svelte/icons/log-out';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import { goto } from '$app/navigation';
	import EnergyCard from '$components/EnergyCard.svelte';
	import { transactions, walletCredits } from '$stores/simulation';
	import { authSession, logout } from '$stores/auth';

	const ROLE_LABEL = {
		producer: 'Solar Producer',
		consumer: 'Community Consumer'
	};

	const user = $derived($authSession.user);

	// Lifetime figures are stable illustrative mock values, same convention
	// as the desktop /profile page — wallet-linked ones read live from the
	// store.
	const creditsGenerated = 245;
	const creditsShared = $derived(
		+(210 + $transactions.reduce((sum, tx) => sum + tx.credits, 0)).toFixed(1)
	);
	const renewableContribution = 96;

	const menuItems = [
		{ icon: Pencil, label: 'Edit Profile', hint: 'Name, area, and account type' },
		{ icon: Bell, label: 'Notification Settings', hint: 'Peak alerts and trade updates' },
		{ icon: LifeBuoy, label: 'Help & Support', hint: 'Guides and contact' },
		{ icon: LogOut, label: 'Log Out', hint: 'End this demo session', action: 'logout' }
	];

	function initials(name) {
		if (!name) return '?';
		return name
			.trim()
			.split(/\s+/)
			.map((part) => part[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}

	function handleMenuItem(item) {
		if (item.action === 'logout') {
			logout();
			goto('/login');
		}
	}
</script>

<div class="px-5 pt-6 pb-4 sm:px-8 lg:px-10">
	{#if user}
		<div class="hero-band p-5">
			<div class="flex flex-wrap items-center gap-4">
				<div
					class="ledger-font flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(252,169,33,0.4)] bg-[var(--color-cover-raised)] text-lg font-bold text-[var(--color-brass)]"
				>
					{initials(user.name)}
				</div>
				<div>
					<h1 class="text-lg font-bold text-[var(--color-cream-text)]">{user.name}</h1>
					<span
						class="mt-1 inline-block rounded-full border border-[rgba(252,169,33,0.35)] bg-[var(--color-cover-raised)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-brass)]"
						>{ROLE_LABEL[user.role] ?? 'Solar Producer'}</span
					>
				</div>
			</div>
			<div class="cover-chip mt-4 px-4 py-3 text-right">
				<p class="text-xs text-[var(--color-cream-muted)]">Wallet balance</p>
				<p class="ledger-font text-lg font-semibold text-[var(--color-brass)]">
					{$walletCredits.toFixed(1)} credits
				</p>
			</div>
		</div>

		<div class="ledger-strip mt-4">
			<EnergyCard
				title="Credits Generated"
				value={creditsGenerated.toFixed(0)}
				unit="credits"
				icon={Sun}
				accent="#FCA921"
				progress={80}
				subtitle="Lifetime solar output converted to credits"
			/>
			<EnergyCard
				title="Credits Shared"
				value={creditsShared.toFixed(0)}
				unit="credits"
				icon={Share2}
				accent="#7951D8"
				progress={70}
				subtitle="Passed on to the Community Energy Pool"
			/>
			<EnergyCard
				title="Renewable Contribution"
				value={renewableContribution}
				unit="%"
				icon={Leaf}
				accent="#FBC832"
				progress={renewableContribution}
				subtitle="Share of your energy that stayed renewable"
			/>
		</div>

		<div class="card-surface mt-4 overflow-hidden">
			<div class="border-b border-[var(--color-rule)] px-4 py-3">
				<h2 class="text-sm font-semibold text-[var(--color-ink)]">Account</h2>
				<p class="text-xs text-[var(--color-ink-soft)]">
					Settings are illustrative — this is a frontend simulation with no real account.
				</p>
			</div>
			{#each menuItems as item (item.label)}
				<button
					type="button"
					onclick={() => handleMenuItem(item)}
					class="flex w-full items-center gap-3 border-b border-[var(--color-rule)] px-4 py-3.5 text-left transition last:border-b-0 hover:bg-[var(--color-page-muted)]"
				>
					<span class="text-[var(--color-ink-soft)]"><item.icon size={18} /></span>
					<div class="flex-1">
						<p class="text-sm font-medium text-[var(--color-ink)]">{item.label}</p>
						<p class="text-xs text-[var(--color-ink-soft)]">{item.hint}</p>
					</div>
					<ChevronRight size={16} class="text-[var(--color-ink-soft)]" />
				</button>
			{/each}
		</div>
	{:else}
		<div class="card-surface p-6 text-center text-sm text-[var(--color-ink-soft)]">
			You're not signed in to this demo session.
		</div>
		<button
			type="button"
			onclick={() => goto('/login')}
			class="mt-4 w-full rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)] active:scale-[0.98]"
		>
			Log In
		</button>
	{/if}
</div>
