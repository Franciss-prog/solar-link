<script lang="ts">
	import { onMount } from 'svelte';
	import { seedContracts } from '$data/mockTransactions';

	let contracts = $state(seedContracts.map((contract) => ({ ...contract })));

	function statusClasses(status: string) {
		if (status === 'Confirmed') {
			return 'border-[rgba(121,81,216,0.5)] bg-[rgba(121,81,216,0.1)] text-[var(--color-leaf)] shadow-[0_0_20px_rgba(121,81,216,0.18)]';
		}

		if (status === 'Pending') {
			return 'border-[rgba(252,169,33,0.5)] bg-[rgba(252,169,33,0.1)] text-[var(--color-solar)]';
		}

		return 'border-[var(--color-muted-border)] bg-[rgba(148,163,184,0.08)] text-[var(--color-text-muted)]';
	}

	onMount(() => {
		const interval = setInterval(() => {
			contracts = contracts.map((contract) => {
				if (contract.status !== 'Pending') return contract;

				const nextProgress = Math.min(100, contract.progress + Math.floor(Math.random() * 18 + 6));
				return {
					...contract,
					progress: nextProgress,
					status: nextProgress >= 100 ? 'Confirmed' : 'Pending'
				};
			});
		}, 5000);

		return () => clearInterval(interval);
	});
</script>

<section class="space-y-6">
	<div class="card-surface p-6">
		<h1 class="text-3xl font-extrabold sm:text-4xl">Smart Contract Status</h1>
		<p class="mt-2 text-sm text-[var(--color-text-muted)]">
			Monitor trust automation for centralized energy credit agreements.
		</p>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		{#each contracts as contract (contract.id)}
			<article class="card-surface p-5">
				<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
					<p class="text-sm text-[var(--color-text-muted)]">Contract ID: {contract.id}</p>
					<span
						class={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses(contract.status)}`}
					>
						{contract.status}
					</span>
				</div>
				<p class="text-sm font-medium text-[var(--color-text-primary)]">{contract.parties}</p>
				<div class="mt-4 h-2.5 w-full rounded-full bg-[rgba(74,53,128,0.75)]">
					<div
						class="h-full rounded-full bg-[var(--color-leaf)] transition-all duration-500"
						style={`width: ${contract.progress}%`}
					></div>
				</div>
				<p class="mt-2 text-xs text-[var(--color-text-muted)]">Progress: {contract.progress}%</p>
			</article>
		{/each}
	</div>

	<div class="card-surface p-5">
		<h2 class="text-lg font-semibold">Contract Flow</h2>
		<div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
			<div
				class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(252,169,33,0.12)] px-4 py-2 text-sm"
			>
				Initiate
			</div>
			<div class="text-center text-[var(--color-text-muted)]">→</div>
			<div
				class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(145,109,225,0.12)] px-4 py-2 text-sm"
			>
				Validate
			</div>
			<div class="text-center text-[var(--color-text-muted)]">→</div>
			<div
				class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(148,163,184,0.12)] px-4 py-2 text-sm"
			>
				Execute
			</div>
			<div class="text-center text-[var(--color-text-muted)]">→</div>
			<div
				class="rounded-lg border border-[rgba(121,81,216,0.5)] bg-[rgba(121,81,216,0.12)] px-4 py-2 text-sm text-[var(--color-leaf)]"
			>
				Confirmed
			</div>
		</div>
	</div>
</section>
