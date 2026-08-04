<script lang="ts">
	import { onMount } from 'svelte';
	import ArrowRight from 'lucide-svelte/icons/arrow-right';
	import Check from 'lucide-svelte/icons/check';
	import { seedContracts } from '$data/mockTransactions';

	let contracts = $state(seedContracts.map((contract) => ({ ...contract })));

	const sealedStatuses = ['Confirmed', 'Executed'];

	// The mockup's "Executing Smart Contract" panel: follow one in-flight
	// agreement and light up each verification step as its progress climbs.
	const verificationSteps = [
		{ label: 'Credit Ownership Verified', threshold: 20 },
		{ label: 'Sender Verified', threshold: 40 },
		{ label: 'Receiver Verified', threshold: 60 },
		{ label: 'Credits Available', threshold: 80 },
		{ label: 'Contract Executed', threshold: 100 }
	];

	const activeContract = $derived(
		contracts.find((contract) => contract.status === 'Pending') ?? contracts[0]
	);

	function isSealed(status: string) {
		return sealedStatuses.includes(status);
	}

	function statusClasses(status: string) {
		if (isSealed(status)) {
			return 'border-transparent bg-[var(--color-brass)] text-[var(--color-cover-deep)]';
		}

		if (status === 'Pending') {
			return 'border-[rgba(121,81,216,0.4)] bg-[rgba(121,81,216,0.08)] text-[var(--color-purple-accent)]';
		}

		return 'border-[var(--color-rule)] bg-[var(--color-page-muted)] text-[var(--color-ink-soft)]';
	}

	function progressBarClasses(status: string) {
		return isSealed(status) ? 'bg-[var(--color-brass)]' : 'bg-[var(--color-purple-accent)]';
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
	<div class="hero-band p-6">
		<h1 class="text-hero">Smart Contract Status</h1>
		<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
			Monitor trust automation for Community Energy Pool credit agreements.
		</p>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		{#each contracts as contract (contract.id)}
			<article class="card-surface p-5">
				<div class="mb-3 flex flex-wrap items-center justify-between gap-2">
					<p class="mono-font text-sm text-[var(--color-ink-soft)]">Contract ID: {contract.id}</p>
					<span class="flex items-center gap-1.5">
						{#if isSealed(contract.status)}
							<span class="seal h-5 w-5 text-[0.6rem]">✓</span>
						{/if}
						<span
							class={`rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses(contract.status)}`}
						>
							{contract.status}
						</span>
					</span>
				</div>
				<p class="text-sm font-medium text-[var(--color-ink)]">{contract.parties}</p>
				<div
					class="mt-4 h-2.5 w-full rounded-full bg-[var(--color-page-muted)]"
					role="progressbar"
					aria-label={`Contract ${contract.id} progress`}
					aria-valuenow={contract.progress}
					aria-valuemin="0"
					aria-valuemax="100"
				>
					<div
						class={`h-full rounded-full ${progressBarClasses(contract.status)}`}
						style={`width: ${contract.progress}%; transition: width var(--duration-fill) var(--ease-in-out);`}
					></div>
				</div>
				<p class="ledger-font mt-2 text-xs text-[var(--color-ink-soft)]">
					Progress: {contract.progress}%
				</p>
			</article>
		{/each}
	</div>

	{#if activeContract}
		<div class="card-surface p-5">
			<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
				<h2 class="text-card-title text-[var(--color-ink)]">Executing Smart Contract</h2>
				<span class="mono-font text-xs text-[var(--color-ink-soft)]">{activeContract.id}</span>
			</div>
			<p class="mb-4 text-sm text-[var(--color-ink)]">{activeContract.parties}</p>

			<ul class="space-y-2">
				{#each verificationSteps as step (step.label)}
					{@const done = activeContract.progress >= step.threshold}
					<li
						class={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition ${
							done
								? 'border-[rgba(252,169,33,0.4)] bg-[rgba(252,169,33,0.08)]'
								: 'border-[var(--color-rule)] bg-[var(--color-page-muted)]'
						}`}
					>
						<span
							class={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
								done
									? 'bg-[var(--color-brass)] text-[var(--color-cover-deep)]'
									: 'border border-[var(--color-rule)] text-[var(--color-ink-soft)]'
							}`}
						>
							{#if done}<Check size={13} strokeWidth={3} />{/if}
						</span>
						<span class={done ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-soft)]'}>
							{step.label}
						</span>
					</li>
				{/each}
			</ul>

			<div
				class="mt-4 h-2.5 w-full rounded-full bg-[var(--color-page-muted)]"
				role="progressbar"
				aria-label="Smart contract execution progress"
				aria-valuenow={activeContract.progress}
				aria-valuemin="0"
				aria-valuemax="100"
			>
				<div
					class="h-full rounded-full bg-[var(--color-brass)]"
					style={`width: ${activeContract.progress}%; transition: width var(--duration-fill) var(--ease-in-out);`}
				></div>
			</div>
			<p class="ledger-font mt-2 text-right text-xs text-[var(--color-ink-soft)]">
				{activeContract.progress}%
			</p>
		</div>
	{/if}

	<div class="card-surface p-5">
		<h2 class="text-card-title text-[var(--color-ink)]">Contract Flow</h2>
		<div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
			<div
				class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-4 py-2 text-sm text-[var(--color-ink)]"
			>
				Initiate
			</div>
			<div class="flex items-center justify-center text-[var(--color-ink-soft)]">
				<ArrowRight size={16} />
			</div>
			<div
				class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-4 py-2 text-sm text-[var(--color-ink)]"
			>
				Validate
			</div>
			<div class="flex items-center justify-center text-[var(--color-ink-soft)]">
				<ArrowRight size={16} />
			</div>
			<div
				class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-4 py-2 text-sm text-[var(--color-ink)]"
			>
				Execute
			</div>
			<div class="flex items-center justify-center text-[var(--color-ink-soft)]">
				<ArrowRight size={16} />
			</div>
			<div
				class="rounded-lg border border-transparent bg-[var(--color-brass)] px-4 py-2 text-sm font-semibold text-[var(--color-cover-deep)]"
			>
				Confirmed
			</div>
		</div>
	</div>
</section>
