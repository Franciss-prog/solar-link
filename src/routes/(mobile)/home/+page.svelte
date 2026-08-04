<script>
	// @ts-nocheck
	import Bell from 'lucide-svelte/icons/bell';
	import Zap from 'lucide-svelte/icons/zap';
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import Users from 'lucide-svelte/icons/users';
	import Leaf from 'lucide-svelte/icons/leaf';
	import Sun from 'lucide-svelte/icons/sun';
	import Store from 'lucide-svelte/icons/store';
	import Bot from 'lucide-svelte/icons/bot';
	import FileText from 'lucide-svelte/icons/file-text';
	import { walletCredits, communityMembers } from '$stores/simulation';
	import { authSession } from '$stores/auth';
	import { mobileActivityLog } from '$stores/mobile';
	import { generateHourlyForecast, classifyDemandLevel } from '$data/mockForecast';
	import { baseEnergyState } from '$data/mockEnergy';

	const hourlyForecast = generateHourlyForecast();
	const demand = classifyDemandLevel(hourlyForecast);
	const utilizationPct = Math.min(
		100,
		Math.round((baseEnergyState.householdConsumed / baseEnergyState.solarGenerated) * 100)
	);

	const greetingName = $derived($authSession.user?.name ?? 'Guest');
	const activeConsumers = $derived($communityMembers.length);

	function greetingPeriod() {
		const hour = new Date().getHours();
		if (hour < 12) return 'Good Morning';
		if (hour < 18) return 'Good Afternoon';
		return 'Good Evening';
	}

	function timeAgo(ts) {
		const mins = Math.floor((Date.now() - ts) / 60000);
		if (mins < 1) return 'just now';
		if (mins < 60) return `${mins}m ago`;
		const hours = Math.floor(mins / 60);
		if (hours < 24) return `${hours}h ago`;
		return `${Math.floor(hours / 24)}d ago`;
	}

	const demandTone = $derived(
		demand.label === 'Peak' || demand.label === 'High'
			? 'text-[var(--color-brass)]'
			: demand.label === 'Moderate'
				? 'text-[var(--color-purple-accent)]'
				: 'text-[var(--color-ink-soft)]'
	);

	const quickActions = [
		{ href: '/generate', label: 'Generate Credits', icon: Sun },
		{ href: '/marketplace', label: 'Marketplace', icon: Store },
		{ href: '/ai-matching', label: 'AI Recommendation', icon: Bot },
		{ href: '/ledger-mobile', label: 'Ledger', icon: FileText },
		{ href: '/forecast-mobile', label: 'Insights', icon: TrendingUp }
	];
</script>

<div class="px-5 pt-6 pb-4 sm:px-8 lg:px-10">
	<div class="flex items-center justify-between">
		<div>
			<p class="text-xs text-[var(--color-ink-soft)]">{greetingPeriod()},</p>
			<h1 class="ledger-font text-xl font-bold text-[var(--color-ink)] sm:text-2xl">
				{greetingName}! 👋
			</h1>
		</div>
		<button
			type="button"
			aria-label="Notifications"
			class="grid h-10 w-10 place-items-center rounded-full border border-[var(--color-rule)] text-[var(--color-ink-soft)]"
		>
			<Bell size={18} />
		</button>
	</div>

	<div class="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
		<div class="card-surface p-4">
			<div class="flex items-center gap-2">
				<div class="grid h-8 w-8 place-items-center rounded-full bg-[rgba(252,169,33,0.15)]">
					<Zap size={16} class="text-[var(--color-brass)]" />
				</div>
				<p class="text-xs text-[var(--color-ink-soft)]">Available Energy Credits</p>
			</div>
			<p class="ledger-font mt-2 text-2xl font-bold text-[var(--color-brass)]">
				{$walletCredits.toFixed(1)}
				<span class="text-xs font-medium text-[var(--color-ink-soft)]">Credits</span>
			</p>
		</div>

		<div class="card-surface p-4">
			<div class="flex items-center gap-2">
				<div class="grid h-8 w-8 place-items-center rounded-full bg-[rgba(121,81,216,0.12)]">
					<TrendingUp size={16} class="text-[var(--color-purple-accent)]" />
				</div>
				<p class="text-xs text-[var(--color-ink-soft)]">Community Demand</p>
			</div>
			<p class={`ledger-font mt-2 text-2xl font-bold uppercase ${demandTone}`}>{demand.label}</p>
		</div>

		<div class="card-surface p-4">
			<div class="flex items-center gap-2">
				<div class="grid h-8 w-8 place-items-center rounded-full bg-[rgba(121,81,216,0.12)]">
					<Users size={16} class="text-[var(--color-purple-accent)]" />
				</div>
				<p class="text-xs text-[var(--color-ink-soft)]">Active Consumers</p>
			</div>
			<p class="ledger-font mt-2 text-2xl font-bold text-[var(--color-ink)]">{activeConsumers}</p>
		</div>

		<div class="card-surface p-4">
			<div class="flex items-center gap-2">
				<div class="grid h-8 w-8 place-items-center rounded-full bg-[rgba(252,169,33,0.15)]">
					<Leaf size={16} class="text-[var(--color-brass)]" />
				</div>
				<p class="text-xs text-[var(--color-ink-soft)]">Renewable Utilization</p>
			</div>
			<p class="ledger-font mt-2 text-2xl font-bold text-[var(--color-ink)]">{utilizationPct}%</p>
		</div>
	</div>

	<div class="mt-6">
		<h2 class="text-sm font-semibold text-[var(--color-ink)]">Quick Actions</h2>
		<div class="mt-3 grid grid-cols-5 gap-2">
			{#each quickActions as action (action.href)}
				<a href={action.href} class="flex flex-col items-center gap-1.5 text-center">
					<span
						class="grid h-12 w-12 place-items-center rounded-full border border-[var(--color-rule)] bg-[var(--color-page-muted)] text-[var(--color-purple-accent)]"
					>
						<action.icon size={20} />
					</span>
					<span class="text-[0.6rem] leading-tight text-[var(--color-ink-soft)]"
						>{action.label}</span
					>
				</a>
			{/each}
		</div>
	</div>

	<div class="mt-6">
		<h2 class="text-sm font-semibold text-[var(--color-ink)]">Recent Activity</h2>
		<div class="mt-3 grid gap-2 md:grid-cols-2">
			{#if $mobileActivityLog.length === 0}
				<div class="card-surface flex items-center gap-3 p-3 text-sm text-[var(--color-ink-soft)]">
					<Zap size={16} class="shrink-0 text-[var(--color-brass)]" />
					No activity yet — try generating some credits.
				</div>
			{:else}
				{#each $mobileActivityLog as entry (entry.id)}
					<div class="card-surface flex items-center justify-between gap-3 p-3">
						<div class="flex items-center gap-3">
							<Zap size={16} class="shrink-0 text-[var(--color-brass)]" />
							<p class="text-sm text-[var(--color-ink)]">{entry.text}</p>
						</div>
						<p class="shrink-0 text-xs text-[var(--color-ink-soft)]">{timeAgo(entry.timestamp)}</p>
					</div>
				{/each}
			{/if}
		</div>
	</div>
</div>
