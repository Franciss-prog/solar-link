<script lang="ts">
	import { page } from '$app/state';
	import Sparkles from 'lucide-svelte/icons/sparkles';
	import Send from 'lucide-svelte/icons/send';
	import ShieldCheck from 'lucide-svelte/icons/shield-check';
	import LoaderCircle from 'lucide-svelte/icons/loader-circle';
	import Share2 from 'lucide-svelte/icons/share-2';
	import { computeSmartMatches } from '$data/mockMatching';
	import { verifyBlock } from '$data/mockLedger';
	import { communityMembers, shareBlocks, shareCredits } from '$stores/simulation';

	type Member = { slug: string; name: string; area: string; type: string; walletCredits: number };
	type ShareBlock = {
		id: string;
		timestamp: string;
		sender: string;
		receiver: string;
		credits: number;
		hash: string;
	};

	const typeLabels: Record<string, string> = {
		household: 'Household',
		school: 'School',
		barangay: 'Barangay',
		business: 'Small Business',
		boarding_house: 'Boarding House'
	};

	const matches = $derived(computeSmartMatches($communityMembers));

	const preselectedFrom = page.url.searchParams.get('from');
	let fromSlug = $state(
		preselectedFrom &&
			($communityMembers as Member[]).some((member) => member.slug === preselectedFrom)
			? preselectedFrom
			: ($communityMembers[0]?.slug ?? '')
	);
	let toSlug = $state(
		($communityMembers as Member[]).find((member) => member.slug !== fromSlug)?.slug ?? ''
	);
	let amount = $state(1);

	let successMessage = $state('');
	let errorMessage = $state('');

	const fromMember = $derived(
		($communityMembers as Member[]).find((member) => member.slug === fromSlug) ?? null
	);
	const maxAmount = $derived(fromMember ? Math.max(0.1, fromMember.walletCredits) : 0.1);

	$effect(() => {
		if (amount > maxAmount) {
			amount = +maxAmount.toFixed(1);
		}
	});

	function submitShare() {
		if (!fromSlug || !toSlug) return;
		const result = shareCredits(fromSlug, toSlug, amount);
		if (!result.ok || !result.block) {
			errorMessage = result.reason ?? 'Share could not be completed.';
			successMessage = '';
			return;
		}
		errorMessage = '';
		successMessage = `Sent ${amount} credits from ${result.block.sender} to ${result.block.receiver}. Block hash minted for verification below.`;
	}

	function sendSuggested(giverSlug: string, receiverSlug: string, suggestedAmount: number) {
		const result = shareCredits(giverSlug, receiverSlug, suggestedAmount);
		if (!result.ok || !result.block) {
			errorMessage = result.reason ?? 'Share could not be completed.';
			successMessage = '';
			return;
		}
		errorMessage = '';
		successMessage = `AI match sent: ${suggestedAmount} credits from ${result.block.sender} to ${result.block.receiver}.`;
	}

	let verifyingIds = $state(new Set<string>());
	let verifiedResults = $state<Record<string, boolean>>({});

	function verify(blockId: string) {
		const block = ($shareBlocks as ShareBlock[]).find((b) => b.id === blockId);
		if (!block) return;

		verifyingIds = new Set(verifyingIds).add(blockId);
		setTimeout(() => {
			verifiedResults = { ...verifiedResults, [blockId]: verifyBlock(block) };
			const next = new Set(verifyingIds);
			next.delete(blockId);
			verifyingIds = next;
		}, 700);
	}
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<h1 class="ledger-font text-3xl font-semibold sm:text-4xl">Share Credits</h1>
		<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
			Send credits directly to another community member. AI smart matching suggests who to help
			first, and every share mints a block whose hash can be recomputed and verified below.
		</p>
	</div>

	{#if successMessage}
		<p
			class="flex items-center gap-2 rounded-lg border border-transparent bg-[var(--color-brass)] px-4 py-2 text-sm font-medium text-[var(--color-cover-deep)]"
		>
			<span
				class="seal h-5 w-5 shrink-0 bg-[var(--color-cover-deep)] text-[0.6rem] text-[var(--color-brass)]"
				>✓</span
			>
			{successMessage}
		</p>
	{/if}

	{#if errorMessage}
		<p
			class="rounded-lg border border-[rgba(179,38,30,0.5)] bg-[rgba(179,38,30,0.1)] px-4 py-2 text-sm text-[var(--color-danger)]"
		>
			{errorMessage}
		</p>
	{/if}

	<div class="card-surface p-5">
		<div class="mb-3 flex items-center justify-between border-b border-[var(--color-rule)] pb-3">
			<h2 class="flex items-center gap-2 text-lg font-semibold text-[var(--color-ink)]">
				<Sparkles size={18} class="text-[var(--color-brass)]" />
				AI Smart Matches
			</h2>
			<span
				class="rounded-full border border-[var(--color-rule)] px-2 py-0.5 text-xs tracking-wider text-[var(--color-ink-soft)] uppercase"
				>AI Simulated</span
			>
		</div>

		{#if matches.length === 0}
			<p class="text-sm text-[var(--color-ink-soft)]">
				No strong surplus/need pairing right now — every member is within the community reserve
				band.
			</p>
		{:else}
			<div class="grid gap-3 md:grid-cols-2">
				{#each matches as match (match.giver.slug + match.receiver.slug)}
					<div
						class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-4"
					>
						<div class="flex items-center justify-between gap-2">
							<p class="text-sm font-semibold text-[var(--color-ink)]">
								{match.giver.name} → {match.receiver.name}
							</p>
							<span
								class="rounded-full border border-[rgba(121,81,216,0.4)] bg-[rgba(121,81,216,0.08)] px-2 py-0.5 text-xs font-semibold text-[var(--color-purple-accent)]"
								>Match {match.score}</span
							>
						</div>
						<p class="mt-2 text-xs text-[var(--color-ink-soft)]">{match.reason}</p>
						<div class="mt-3 flex items-center justify-between gap-2">
							<p class="ledger-font text-sm font-semibold text-[var(--color-brass)]">
								{match.suggestedAmount.toFixed(1)} credits
							</p>
							<button
								class="flex items-center gap-1.5 rounded-md bg-[var(--color-brass)] px-3 py-1.5 text-xs font-semibold text-[var(--color-cover-deep)] transition hover:bg-[var(--color-brass-bright)]"
								onclick={() =>
									sendSuggested(match.giver.slug, match.receiver.slug, match.suggestedAmount)}
							>
								<Send size={13} />
								Send Suggested
							</button>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>

	<div class="grid gap-4 lg:grid-cols-[0.9fr,1.1fr]">
		<div class="card-surface h-fit p-5">
			<h2 class="flex items-center gap-2 text-lg font-semibold text-[var(--color-ink)]">
				<Share2 size={18} class="text-[var(--color-purple-accent)]" />
				Manual Share
			</h2>

			<label class="mt-4 block text-sm">
				<span class="mb-1 block text-[var(--color-ink-soft)]">From</span>
				<select
					bind:value={fromSlug}
					class="w-full rounded-md border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-[var(--color-ink)]"
				>
					{#each $communityMembers as member (member.slug)}
						<option value={member.slug} class="bg-[var(--color-page)] text-[var(--color-ink)]">
							{member.name} — {member.walletCredits.toFixed(1)} credits
						</option>
					{/each}
				</select>
			</label>

			<label class="mt-4 block text-sm">
				<span class="mb-1 block text-[var(--color-ink-soft)]">To</span>
				<select
					bind:value={toSlug}
					class="w-full rounded-md border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-[var(--color-ink)]"
				>
					{#each ($communityMembers as Member[]).filter((member) => member.slug !== fromSlug) as member (member.slug)}
						<option value={member.slug} class="bg-[var(--color-page)] text-[var(--color-ink)]">
							{member.name} — {typeLabels[member.type] ?? 'Household'}
						</option>
					{/each}
				</select>
			</label>

			<label class="mt-4 block text-sm">
				<span class="mb-1 block text-[var(--color-ink-soft)]">Amount</span>
				<input
					type="range"
					min="0.1"
					step="0.1"
					max={maxAmount}
					bind:value={amount}
					class="w-full accent-[var(--color-purple-accent)]"
				/>
				<span class="ledger-font mt-1 block font-semibold text-[var(--color-ink)]"
					>{amount.toFixed(1)} credits</span
				>
				<p class="mt-1 text-xs text-[var(--color-ink-soft)]">
					{fromMember?.name ?? 'Sender'} has {maxAmount.toFixed(1)} credits available.
				</p>
			</label>

			<button
				class="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[var(--color-purple-accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] disabled:cursor-not-allowed disabled:opacity-50"
				onclick={submitShare}
				disabled={!fromSlug || !toSlug || fromSlug === toSlug}
			>
				<Send size={15} />
				Share Credits
			</button>
		</div>

		<div class="card-surface p-5">
			<h2 class="flex items-center gap-2 text-lg font-semibold text-[var(--color-ink)]">
				<ShieldCheck size={18} class="text-[var(--color-purple-accent)]" />
				Share Blocks & Verification
			</h2>
			<p class="mt-1 mb-3 text-xs text-[var(--color-ink-soft)]">
				Each share mints a block whose hash is derived from its contents. Verify recomputes the hash
				and checks it still matches — proof the record hasn't been tampered with.
			</p>

			{#if $shareBlocks.length === 0}
				<p
					class="rounded-lg border border-[var(--color-rule)] px-3 py-2 text-sm text-[var(--color-ink-soft)]"
				>
					No shares yet. Send credits above to mint the first block.
				</p>
			{:else}
				<div class="space-y-3">
					{#each $shareBlocks as block (block.id)}
						<div
							class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3"
						>
							<div class="flex flex-wrap items-center justify-between gap-2">
								<p class="text-sm font-medium text-[var(--color-ink)]">
									{block.sender} → {block.receiver}
								</p>
								<p class="ledger-font text-sm font-semibold text-[var(--color-brass)]">
									{block.credits.toFixed(1)} credits
								</p>
							</div>
							<p class="mono-font mt-1 text-xs break-all text-[var(--color-ink-soft)]">
								{block.hash}
							</p>
							<div class="mt-2 flex items-center justify-between gap-2">
								<p class="mono-font text-xs text-[var(--color-ink-soft)]">{block.timestamp}</p>
								{#if verifyingIds.has(block.id)}
									<span
										class="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-soft)]"
									>
										<LoaderCircle size={13} class="animate-spin" />
										Verifying…
									</span>
								{:else if verifiedResults[block.id] === true}
									<span
										class="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-purple-accent)]"
									>
										<span class="seal h-4 w-4 text-[0.55rem]">✓</span>
										Verified — hash matches
									</span>
								{:else if verifiedResults[block.id] === false}
									<span class="text-xs font-semibold text-[var(--color-danger)]">
										Hash mismatch
									</span>
								{:else}
									<button
										class="rounded-md border border-[var(--color-rule)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-purple-accent)]"
										onclick={() => verify(block.id)}
									>
										Verify on Chain
									</button>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</section>
