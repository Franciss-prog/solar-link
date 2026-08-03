<script>
	// @ts-nocheck
	import UserRound from 'lucide-svelte/icons/user-round';
	import Sun from 'lucide-svelte/icons/sun';
	import Share2 from 'lucide-svelte/icons/share-2';
	import Leaf from 'lucide-svelte/icons/leaf';
	import Pencil from 'lucide-svelte/icons/pencil';
	import Bell from 'lucide-svelte/icons/bell';
	import LifeBuoy from 'lucide-svelte/icons/life-buoy';
	import LogOut from 'lucide-svelte/icons/log-out';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import EnergyCard from '$components/EnergyCard.svelte';
	import { transactions, walletCredits } from '$stores/simulation';

	// Primary account is the "You" wallet. Lifetime figures are stable mock
	// values; wallet-linked ones read live from the store.
	const creditsGenerated = 245;
	const creditsShared = $derived(
		+(210 + $transactions.reduce((sum, tx) => sum + tx.credits, 0)).toFixed(1)
	);
	const renewableContribution = 96;

	const menuItems = [
		{ icon: Pencil, label: 'Edit Profile', hint: 'Name, area, and account type' },
		{ icon: Bell, label: 'Notification Settings', hint: 'Peak alerts and trade updates' },
		{ icon: LifeBuoy, label: 'Help & Support', hint: 'Guides and contact' },
		{ icon: LogOut, label: 'Log Out', hint: 'End this demo session' }
	];
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<div class="flex flex-wrap items-center gap-4">
			<div
				class="flex h-16 w-16 items-center justify-center rounded-full border border-[rgba(252,169,33,0.4)] bg-[var(--color-cover-raised)] text-[var(--color-brass)]"
			>
				<UserRound size={30} />
			</div>
			<div>
				<h1 class="ledger-font text-2xl font-semibold sm:text-3xl">Juan Dela Cruz</h1>
				<span
					class="mt-2 inline-block rounded-full border border-[rgba(252,169,33,0.35)] bg-[var(--color-cover-raised)] px-3 py-0.5 text-xs font-semibold text-[var(--color-brass)]"
					>Solar Producer</span
				>
			</div>
			<div class="cover-chip ml-auto px-4 py-3 text-right">
				<p class="text-xs text-[var(--color-cream-muted)]">Wallet balance</p>
				<p class="ledger-font text-lg font-semibold text-[var(--color-brass)]">
					{$walletCredits.toFixed(1)} credits
				</p>
			</div>
		</div>
	</div>

	<div class="ledger-strip">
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

	<div class="card-surface overflow-hidden">
		<div class="border-b border-[var(--color-rule)] px-5 py-3">
			<h2 class="text-lg font-semibold text-[var(--color-ink)]">Account</h2>
			<p class="text-xs text-[var(--color-ink-soft)]">
				Settings are illustrative — this is a frontend simulation with no real account.
			</p>
		</div>
		{#each menuItems as item (item.label)}
			<button
				type="button"
				class="flex w-full items-center gap-3 border-b border-[var(--color-rule)] px-5 py-4 text-left transition last:border-b-0 hover:bg-[var(--color-page-muted)]"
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
</section>
