<script>
	// @ts-nocheck
	import { onMount } from 'svelte';
	import { motionFly } from '$lib/utils/motion';
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import ArrowRight from 'lucide-svelte/icons/arrow-right';
	import Check from 'lucide-svelte/icons/check';
	import { goto } from '$app/navigation';
	import SegmentedTabs from '$components/SegmentedTabs.svelte';
	import { seedContracts } from '$data/mockTransactions';

	const TX_HUB = [
		{ label: 'History', href: '/transactions-mobile' },
		{ label: 'Ledger', href: '/ledger-mobile' },
		{ label: 'Contracts', href: '/contracts-mobile' }
	];

	const sealedStatuses = ['Confirmed', 'Executed'];

	const verificationSteps = [
		{ label: 'Credit Ownership Verified', threshold: 20 },
		{ label: 'Sender Verified', threshold: 40 },
		{ label: 'Receiver Verified', threshold: 60 },
		{ label: 'Credits Available', threshold: 80 },
		{ label: 'Contract Executed', threshold: 100 }
	];

	let contracts = $state(seedContracts.map((contract) => ({ ...contract })));

	const activeContract = $derived(
		contracts.find((contract) => contract.status === 'Pending') ?? contracts[0]
	);

	function isSealed(status) {
		return sealedStatuses.includes(status);
	}

	function statusClasses(status) {
		if (isSealed(status)) {
			return 'border-transparent bg-[var(--color-brass)] text-[var(--color-cover-deep)]';
		}
		if (status === 'Pending') {
			return 'border-[rgba(121,81,216,0.4)] bg-[rgba(121,81,216,0.08)] text-[var(--color-purple-accent)]';
		}
		return 'border-[var(--color-rule)] bg-[var(--color-page-muted)] text-[var(--color-ink-soft)]';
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
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Smart Contract Status</h1>
	</div>

	<SegmentedTabs items={TX_HUB} />

	{#if activeContract}
		<div class="card-surface mt-4 p-4" in:motionFly={{ y: 10, duration: 240 }}>
			<div class="mb-3 flex items-center justify-between gap-2">
				<h2 class="text-sm font-semibold text-[var(--color-ink)]">Executing Smart Contract</h2>
				<span class="mono-font text-xs text-[var(--color-ink-soft)]">{activeContract.id}</span>
			</div>
			<p class="mb-3 text-sm text-[var(--color-ink)]">{activeContract.parties}</p>

			<ul class="space-y-2">
				{#each verificationSteps as step (step.label)}
					{@const done = activeContract.progress >= step.threshold}
					<li
						class={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm transition ${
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
				class="mt-3 h-2.5 w-full rounded-full bg-[var(--color-page-muted)]"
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
			<p class="ledger-font mt-1 text-right text-xs text-[var(--color-ink-soft)]">
				{activeContract.progress}%
			</p>
		</div>
	{/if}

	<div class="mt-4 space-y-3">
		{#each contracts as contract, i (contract.id)}
			<article class="card-surface p-4" in:motionFly={{ y: 10, duration: 240, delay: i * 50 }}>
				<div class="mb-2 flex flex-wrap items-center justify-between gap-2">
					<p class="mono-font text-xs text-[var(--color-ink-soft)]">{contract.id}</p>
					<span class="flex items-center gap-1.5">
						{#if isSealed(contract.status)}
							<span class="seal h-5 w-5 text-[0.6rem]">✓</span>
						{/if}
						<span
							class={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClasses(contract.status)}`}
						>
							{contract.status}
						</span>
					</span>
				</div>
				<p class="text-sm font-medium text-[var(--color-ink)]">{contract.parties}</p>
				<div class="mt-3 h-2 w-full rounded-full bg-[var(--color-page-muted)]">
					<div
						class={`h-full rounded-full ${isSealed(contract.status) ? 'bg-[var(--color-brass)]' : 'bg-[var(--color-purple-accent)]'}`}
						style={`width: ${contract.progress}%; transition: width var(--duration-fill) var(--ease-in-out);`}
					></div>
				</div>
			</article>
		{/each}
	</div>

	<div class="card-surface mt-4 p-4">
		<h2 class="text-sm font-semibold text-[var(--color-ink)]">Contract Flow</h2>
		<div class="mt-3 flex flex-wrap items-center gap-2">
			<div
				class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-1.5 text-xs text-[var(--color-ink)]"
			>
				Initiate
			</div>
			<ArrowRight size={14} class="text-[var(--color-ink-soft)]" />
			<div
				class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-1.5 text-xs text-[var(--color-ink)]"
			>
				Validate
			</div>
			<ArrowRight size={14} class="text-[var(--color-ink-soft)]" />
			<div
				class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-1.5 text-xs text-[var(--color-ink)]"
			>
				Execute
			</div>
			<ArrowRight size={14} class="text-[var(--color-ink-soft)]" />
			<div
				class="rounded-lg border border-transparent bg-[var(--color-brass)] px-3 py-1.5 text-xs font-semibold text-[var(--color-cover-deep)]"
			>
				Confirmed
			</div>
		</div>
	</div>
</div>
