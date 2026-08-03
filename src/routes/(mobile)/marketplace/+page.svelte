<script>
	// @ts-nocheck
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import Search from 'lucide-svelte/icons/search';
	import House from 'lucide-svelte/icons/house';
	import School from 'lucide-svelte/icons/school';
	import Store from 'lucide-svelte/icons/store';
	import Building2 from 'lucide-svelte/icons/building-2';
	import Users from 'lucide-svelte/icons/users';
	import MapPin from 'lucide-svelte/icons/map-pin';
	import { goto } from '$app/navigation';
	import { walletCredits, communityMembers } from '$stores/simulation';
	import { logActivity } from '$stores/mobile';

	const TYPE_ICON = {
		household: House,
		school: School,
		business: Store,
		barangay: Building2,
		boarding_house: Users
	};

	function hashDistance(slug) {
		let hash = 0;
		for (const char of slug) hash += char.charCodeAt(0);
		return 150 + ((hash * 37) % 650);
	}

	function needsFor(member) {
		return Math.max(1, Math.min(10, Math.round(8 - member.walletCredits)));
	}

	function demandLevel(needs) {
		if (needs >= 6) return 'HIGH';
		if (needs >= 3) return 'MEDIUM';
		return 'LOW';
	}

	let query = $state('');
	let activeFilter = $state('nearest');
	let feedback = $state('');

	const filters = [
		{ id: 'nearest', label: 'Nearest' },
		{ id: 'most-needed', label: 'Most Needed' },
		{ id: 'businesses', label: 'Businesses' },
		{ id: 'schools', label: 'Schools' }
	];

	const rows = $derived(
		$communityMembers.map((member) => ({
			...member,
			distanceM: hashDistance(member.slug),
			needs: needsFor(member)
		}))
	);

	const filteredRows = $derived(
		rows
			.filter((row) => row.name.toLowerCase().includes(query.trim().toLowerCase()))
			.filter((row) => {
				if (activeFilter === 'businesses') return row.type === 'business';
				if (activeFilter === 'schools') return row.type === 'school';
				return true;
			})
			.sort((a, b) => {
				if (activeFilter === 'most-needed') return b.needs - a.needs;
				return a.distanceM - b.distanceM;
			})
	);

	function allocate(member) {
		if ($walletCredits < member.needs) {
			feedback = `Not enough credits to allocate ${member.needs} to ${member.name}.`;
			setTimeout(() => (feedback = ''), 3000);
			return;
		}

		walletCredits.update((credits) => +(credits - member.needs).toFixed(1));
		communityMembers.update((members) =>
			members.map((entry) =>
				entry.slug === member.slug
					? { ...entry, walletCredits: +(entry.walletCredits + member.needs).toFixed(1) }
					: entry
			)
		);
		logActivity(`Allocated ${member.needs} credits to ${member.name}.`);
		feedback = `Allocated ${member.needs} credits to ${member.name}.`;
		setTimeout(() => (feedback = ''), 3000);
	}
</script>

<div class="px-5 pt-6 pb-4 sm:px-8 lg:px-10">
	<div class="flex items-center gap-3">
		<button
			type="button"
			onclick={() => goto('/home')}
			aria-label="Back"
			class="grid h-9 w-9 place-items-center rounded-full border border-[var(--color-rule)] text-[var(--color-ink)]"
		>
			<ArrowLeft size={18} />
		</button>
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Community Marketplace</h1>
	</div>

	<label
		class="mt-5 flex items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2.5"
	>
		<Search size={16} class="shrink-0 text-[var(--color-ink-soft)]" />
		<input
			type="search"
			bind:value={query}
			placeholder="Search households..."
			class="w-full bg-transparent text-sm text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-soft)]"
		/>
	</label>

	<div class="mt-3 flex gap-2 overflow-x-auto pb-1">
		{#each filters as filter (filter.id)}
			<button
				type="button"
				onclick={() => (activeFilter = filter.id)}
				class={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
					activeFilter === filter.id
						? 'border-[var(--color-purple-accent)] bg-[var(--color-purple-accent)] text-white'
						: 'border-[var(--color-rule)] text-[var(--color-ink-soft)]'
				}`}
			>
				{filter.label}
			</button>
		{/each}
	</div>

	{#if feedback}
		<p
			class="mt-3 rounded-lg bg-[var(--color-brass)] px-3 py-2 text-sm font-medium text-[var(--color-cover-deep)]"
		>
			{feedback}
		</p>
	{/if}

	<div class="mt-4 grid gap-3 md:grid-cols-2">
		{#each filteredRows as row (row.slug)}
			{@const TypeIcon = TYPE_ICON[row.type] ?? House}
			<div class="card-surface p-4">
				<div class="flex items-start justify-between gap-3">
					<div class="flex items-start gap-3">
						<div
							class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-page-muted)] text-[var(--color-purple-accent)]"
						>
							<TypeIcon size={20} />
						</div>
						<div>
							<p class="text-sm font-semibold text-[var(--color-ink)]">{row.name}</p>
							<p class="text-xs text-[var(--color-ink-soft)]">
								Needs: <span class="font-semibold text-[var(--color-brass)]"
									>{row.needs} Credits</span
								>
							</p>
							<p class="mt-0.5 flex items-center gap-1 text-xs text-[var(--color-ink-soft)]">
								<MapPin size={12} />
								{row.distanceM}m · {row.area}
							</p>
							<p class="mt-0.5 text-xs font-semibold">
								Demand:
								<span
									class={demandLevel(row.needs) === 'HIGH'
										? 'text-[var(--color-brass)]'
										: demandLevel(row.needs) === 'MEDIUM'
											? 'text-[var(--color-purple-accent)]'
											: 'text-[var(--color-ink-soft)]'}
								>
									{demandLevel(row.needs)}
								</span>
							</p>
						</div>
					</div>
					<button
						type="button"
						onclick={() => allocate(row)}
						class="shrink-0 rounded-full bg-[var(--color-purple-accent)] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)]"
					>
						Allocate
					</button>
				</div>
			</div>
		{:else}
			<p class="py-8 text-center text-sm text-[var(--color-ink-soft)]">
				No members match this search.
			</p>
		{/each}
	</div>
</div>
