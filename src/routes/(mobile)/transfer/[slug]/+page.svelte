<script>
	// @ts-nocheck
	import { motionFly } from '$lib/utils/motion';
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import House from 'lucide-svelte/icons/house';
	import School from 'lucide-svelte/icons/school';
	import Store from 'lucide-svelte/icons/store';
	import Building2 from 'lucide-svelte/icons/building-2';
	import Users from 'lucide-svelte/icons/users';
	import Check from 'lucide-svelte/icons/check';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { communityMembers, walletCredits, allocateToMember } from '$stores/simulation';
	import { logActivity, lastTransfer } from '$stores/mobile';

	const TYPE_ICON = {
		household: House,
		school: School,
		business: Store,
		barangay: Building2,
		boarding_house: Users
	};

	const VERIFICATION_STEPS = [
		'Credit Ownership Verified',
		'Sender Verified',
		'Receiver Verified',
		'Credits Available',
		'Contract Executed'
	];

	const recipient = $derived(
		$communityMembers.find((member) => member.slug === page.params.slug) ?? null
	);
	const credits = $derived(+(page.url.searchParams.get('credits') ?? 5));

	let status = $state('pending'); // 'pending' | 'executing' | 'failed'
	let stepIndex = $state(0);
	let error = $state('');

	function confirmTransfer() {
		if (status === 'executing' || !recipient) return;
		if (credits > $walletCredits) {
			error = `Not enough wallet credits to transfer ${credits}.`;
			return;
		}

		error = '';
		status = 'executing';
		stepIndex = 0;

		const interval = setInterval(() => {
			stepIndex += 1;
			if (stepIndex < VERIFICATION_STEPS.length) return;

			clearInterval(interval);
			const result = allocateToMember(recipient.slug, credits);
			if (!result.ok) {
				status = 'failed';
				error = result.reason ?? 'Transfer failed.';
				return;
			}

			logActivity(`Allocated ${credits} credits to ${recipient.name}.`);
			lastTransfer.set({
				sender: 'You',
				receiver: recipient.name,
				credits,
				hash: result.block.hash,
				timestamp: result.block.timestamp
			});
			goto('/transaction-success');
		}, 280);
	}
</script>

<div class="px-5 pt-6 pb-4 sm:px-8 lg:px-10">
	<div class="flex items-center gap-3">
		<button
			type="button"
			onclick={() => goto('/marketplace')}
			aria-label="Back"
			class="grid h-9 w-9 place-items-center rounded-full border border-[var(--color-rule)] text-[var(--color-ink)]"
		>
			<ArrowLeft size={18} />
		</button>
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Transfer Credits</h1>
	</div>

	{#if !recipient}
		<div class="card-surface mt-5 p-5 text-center text-sm text-[var(--color-ink-soft)]">
			Couldn't find that community member. Head back to the Marketplace and try again.
		</div>
	{:else}
		{@const TypeIcon = TYPE_ICON[recipient.type] ?? House}
		<div class="card-surface mt-5 p-4">
			<p class="text-xs text-[var(--color-ink-soft)]">Recipient</p>
			<div class="mt-2 flex items-center gap-3">
				<div
					class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-page-muted)] text-[var(--color-purple-accent)]"
				>
					<TypeIcon size={20} />
				</div>
				<div>
					<p class="text-sm font-semibold text-[var(--color-ink)]">{recipient.name}</p>
					<p class="text-xs text-[var(--color-ink-soft)]">{recipient.area}</p>
				</div>
			</div>
		</div>

		<div class="card-surface mt-4 divide-y divide-[var(--color-rule)] p-0">
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-sm text-[var(--color-ink-soft)]">Credits</span>
				<span class="ledger-font text-sm font-semibold text-[var(--color-ink)]"
					>{credits} Credits</span
				>
			</div>
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-sm text-[var(--color-ink-soft)]">Fee</span>
				<span class="ledger-font text-sm font-semibold text-[var(--color-ink)]">0 Credits</span>
			</div>
			<div class="flex items-center justify-between px-4 py-3">
				<span class="text-sm text-[var(--color-ink-soft)]">Blockchain Status</span>
				{#if status === 'executing'}
					<span
						class="flex items-center gap-1.5 text-sm font-semibold text-[var(--color-purple-accent)]"
					>
						<span class="live-dot"></span> Pending
					</span>
				{:else}
					<span class="text-sm font-semibold text-[var(--color-ink-soft)]"
						>Awaiting Confirmation</span
					>
				{/if}
			</div>
		</div>

		{#if status === 'executing'}
			<div class="card-surface mt-4 p-4" in:motionFly={{ y: 10, duration: 220 }}>
				<h2 class="text-sm font-semibold text-[var(--color-ink)]">Executing Smart Contract</h2>
				<ul class="mt-3 space-y-2">
					{#each VERIFICATION_STEPS as step, i (step)}
						{@const done = i < stepIndex}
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
								{step}
							</span>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if error}
			<p class="mt-4 rounded-lg bg-[var(--color-danger)] px-3 py-2 text-sm font-medium text-white">
				{error}
			</p>
		{/if}

		<button
			type="button"
			onclick={confirmTransfer}
			disabled={status === 'executing'}
			class="mt-5 w-full rounded-full bg-[var(--color-brass)] px-6 py-3.5 text-sm font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)] active:scale-[0.98] disabled:opacity-60"
		>
			{status === 'executing' ? 'Confirming…' : 'Confirm Transfer'}
		</button>
	{/if}
</div>
