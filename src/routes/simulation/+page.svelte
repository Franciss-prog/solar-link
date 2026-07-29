<script lang="ts">
	import { onMount } from 'svelte';
	import { formatPhp } from '$lib/utils/currency';
	import { sampleUsers } from '$data/mockUsers';
	import { buyCreditsForMember, sellers, transactions, walletCredits } from '$stores/simulation';

	type CommunityMember = {
		id: string;
		name: string;
		area: string;
		x: number;
		y: number;
		consumption: number;
		walletCredits: number;
	};

	type Seller = {
		id: string;
		name: string;
		credits: number;
		price: number;
		distanceKm: number;
	};

	function randomDemand() {
		return +(Math.random() * 3.2 + 0.8).toFixed(1);
	}

	function positionForNewMember(index: number) {
		const angle = ((index * 47) % 360) * (Math.PI / 180);
		const radius = 38 + (index % 4) * 4;
		const rawX = 50 + Math.cos(angle) * radius;
		const rawY = 50 + Math.sin(angle) * radius;

		return {
			x: Math.max(8, Math.min(92, +rawX.toFixed(1))),
			y: Math.max(8, Math.min(92, +rawY.toFixed(1)))
		};
	}

	function positionForContributor(index: number, total: number) {
		const angle = (index / Math.max(total, 1)) * 2 * Math.PI - Math.PI / 2;
		const radius = 20;
		return {
			x: +(50 + Math.cos(angle) * radius).toFixed(1),
			y: +(50 + Math.sin(angle) * radius).toFixed(1)
		};
	}

	function buildMemberFromUser(user: (typeof sampleUsers)[number], index: number): CommunityMember {
		const pos = positionForNewMember(index + 1);
		return {
			id: user.slug,
			name: user.name,
			area: user.area,
			x: pos.x,
			y: pos.y,
			consumption: randomDemand(),
			walletCredits: user.walletCredits
		};
	}

	let members = $state(sampleUsers.map((user, index) => buildMemberFromUser(user, index)));
	let lastUpdate = $state(new Date().toLocaleTimeString());
	let selectedBuyerId = $state('');
	let selectedSellerId = $state('');
	let buyQuantity = $state(1);
	let demoFeedback = $state('');
	let autoDemoRunning = $state(false);
	let autoDemoStatus = $state('');

	const totalDemand = $derived(members.reduce((sum, member) => sum + member.consumption, 0));
	const averageDemand = $derived(members.length ? totalDemand / members.length : 0);
	const highestConsumer = $derived(
		[...members].sort((a, b) => b.consumption - a.consumption)[0] ?? null
	);
	const walletCoverage = $derived(
		totalDemand > 0 ? Math.min(100, ($walletCredits / totalDemand) * 100) : 0
	);
	const selectedBuyer = $derived(members.find((member) => member.id === selectedBuyerId) ?? null);
	const selectedSeller = $derived(
		(($sellers as Seller[]).find((seller) => seller.id === selectedSellerId) as
			| Seller
			| undefined) ?? null
	);
	const latestBuys = $derived(
		$transactions.filter((tx: { type: string }) => tx.type === 'BUY').slice(0, 4)
	);
	const poolReferencePrice = $derived(
		($sellers as Seller[]).length
			? ($sellers as Seller[]).reduce((sum, seller) => sum + seller.price, 0) /
					($sellers as Seller[]).length
			: 1.3
	);
	const poolTotalCredits = $derived(
		($sellers as Seller[]).reduce((sum, seller) => sum + seller.credits, 0)
	);
	const contributorPositions = $derived(
		($sellers as Seller[]).map((seller, index) => ({
			...seller,
			...positionForContributor(index, ($sellers as Seller[]).length)
		}))
	);
	const selectedSellerPrice = $derived(selectedSeller?.price ?? poolReferencePrice);
	const estimatedEnergyImpact = $derived(
		+(buyQuantity * (selectedSellerPrice / poolReferencePrice)).toFixed(1)
	);

	$effect(() => {
		if (!selectedBuyerId && members[0]) {
			selectedBuyerId = members[0].id;
		}

		if (!selectedSellerId && $sellers[0]) {
			selectedSellerId = $sellers[0].id;
		}
	});

	function updateConsumption() {
		members = members.map((member) => {
			const change = Math.random() * 1.4 - 0.7;
			const next = Math.max(0.6, Math.min(5.2, member.consumption + change));
			return { ...member, consumption: +next.toFixed(1) };
		});

		sellers.update((items: Seller[]) =>
			items.map((seller: Seller) => {
				const priceSwing = Math.random() * 0.18 - 0.05;
				const nextPrice = Math.max(1.05, Math.min(2.4, seller.price + priceSwing));
				return { ...seller, price: +nextPrice.toFixed(2) };
			})
		);

		lastUpdate = new Date().toLocaleTimeString();
	}

	function executePurchase(
		buyerId: string,
		sellerId: string,
		quantity: number,
		withFeedback = true
	) {
		const buyer = members.find((member) => member.id === buyerId);
		if (!buyer) {
			return { ok: false, reason: 'Select a buyer before simulating a purchase.' };
		}

		const seller = ($sellers as Seller[]).find((entry) => entry.id === sellerId);
		if (!seller) {
			return { ok: false, reason: 'Select a pool contributor before simulating a purchase.' };
		}

		const normalizedQuantity = +Math.max(0.5, quantity).toFixed(1);
		const result = buyCreditsForMember(seller.id, normalizedQuantity, buyer.name);
		if (!result.ok) {
			return { ok: false, reason: result.reason ?? 'Purchase failed.' };
		}

		const priceAdjustedImpact = normalizedQuantity * (seller.price / poolReferencePrice);

		members = members.map((member) => {
			if (member.id !== buyer.id) return member;
			const reducedDemand = Math.max(0.6, member.consumption - priceAdjustedImpact * 0.22);
			return { ...member, consumption: +reducedDemand.toFixed(1) };
		});

		if (withFeedback) {
			demoFeedback = `${buyer.name} bought ${normalizedQuantity.toFixed(1)} credits at ${formatPhp(seller.price)} per credit, impacting about ${priceAdjustedImpact.toFixed(1)} kWh.`;
		}

		return { ok: true };
	}

	function simulateUserPurchase() {
		const result = executePurchase(selectedBuyerId, selectedSellerId, buyQuantity);
		if (!result.ok) {
			demoFeedback = result.reason ?? 'Purchase failed.';
		}
	}

	function delay(ms: number) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	async function runAutoDemo() {
		if (autoDemoRunning) return;

		autoDemoRunning = true;
		autoDemoStatus = 'Starting auto demo...';

		const demoBuyer = members[0];
		if (!demoBuyer) {
			autoDemoStatus = '';
			autoDemoRunning = false;
			return;
		}

		demoFeedback = `Using ${demoBuyer.name} for the scripted purchase demo...`;
		await delay(700);

		const sellerOptions = ($sellers as Seller[]).filter((seller) => seller.credits >= 0.5);
		if (sellerOptions.length === 0) {
			demoFeedback = 'The Community Energy Pool has no available credits for demo purchases.';
			autoDemoStatus = '';
			autoDemoRunning = false;
			return;
		}

		const firstSeller = sellerOptions[0];
		selectedBuyerId = demoBuyer.id;
		selectedSellerId = firstSeller.id;
		buyQuantity = +Math.min(2, Math.max(0.5, firstSeller.credits)).toFixed(1);
		autoDemoStatus = `Step 1: ${demoBuyer.name} buying from ${firstSeller.name} at ${formatPhp(firstSeller.price)} per credit...`;
		const firstBuy = executePurchase(demoBuyer.id, firstSeller.id, buyQuantity, false);
		if (!firstBuy.ok) {
			demoFeedback = firstBuy.reason ?? 'Auto demo step 1 failed.';
			autoDemoStatus = '';
			autoDemoRunning = false;
			return;
		}

		await delay(900);

		const secondSeller = sellerOptions[1] ?? firstSeller;
		selectedSellerId = secondSeller.id;
		buyQuantity = +Math.min(1.5, Math.max(0.5, secondSeller.credits)).toFixed(1);
		autoDemoStatus = `Step 2: ${demoBuyer.name} buying from ${secondSeller.name} at ${formatPhp(secondSeller.price)} per credit...`;
		const secondBuy = executePurchase(demoBuyer.id, secondSeller.id, buyQuantity, false);
		if (!secondBuy.ok) {
			demoFeedback = secondBuy.reason ?? 'Auto demo step 2 failed.';
			autoDemoStatus = '';
			autoDemoRunning = false;
			return;
		}

		demoFeedback = `Auto demo complete: ${demoBuyer.name} bought from ${sellerOptions.length > 1 ? 'two different pool contributors' : firstSeller.name}.`;
		autoDemoStatus = '';
		autoDemoRunning = false;
	}

	onMount(() => {
		const interval = setInterval(updateConsumption, 3500);
		return () => clearInterval(interval);
	});
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h1 class="ledger-font text-3xl font-semibold sm:text-4xl">
					Community Energy Pool Simulation
				</h1>
				<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
					Live model of how households draw shared credits from the Community Energy Pool, fed by
					multiple local contributors.
				</p>
			</div>
			<div class="cover-chip px-4 py-3 text-sm">
				<p class="text-[var(--color-cream-muted)]">Last update</p>
				<p class="ledger-font font-semibold text-[var(--color-brass)]">{lastUpdate}</p>
			</div>
		</div>
	</div>

	<div class="grid gap-4 lg:grid-cols-[1.35fr,0.85fr]">
		<div class="card-surface p-4 sm:p-6">
			<div class="relative mx-auto h-[520px] w-full max-w-[760px]">
				<svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full" aria-hidden="true">
					<defs>
						<marker id="flowArrow" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
							<path d="M0,0 L0,8 L8,4 z" fill="rgba(107,98,144,0.7)"></path>
						</marker>
					</defs>

					<circle
						cx="50"
						cy="50"
						r="20"
						fill="none"
						stroke="rgba(121,81,216,0.16)"
						stroke-width="0.25"
						stroke-dasharray="0.8 1.4"
					></circle>
					<circle
						cx="50"
						cy="50"
						r="38"
						fill="none"
						stroke="rgba(252,169,33,0.35)"
						stroke-width="0.2"
						stroke-dasharray="0.6 1.2"
					></circle>

					{#each contributorPositions as contributor, i (contributor.id)}
						<line
							x1={contributor.x}
							y1={contributor.y}
							x2="50"
							y2="50"
							marker-end="url(#flowArrow)"
							class="contribution-path"
						></line>
						<circle r="0.9" fill="var(--color-brass)" stroke="var(--color-page)" stroke-width="0.3">
							<animateMotion
								dur="1.9s"
								repeatCount="indefinite"
								begin={`${i * 0.2}s`}
								path={`M ${contributor.x} ${contributor.y} L 50 50`}
							></animateMotion>
						</circle>
					{/each}

					{#each members as member, i (member.id)}
						<line
							x1="50"
							y1="50"
							x2={member.x}
							y2={member.y}
							marker-end="url(#flowArrow)"
							class="consumption-path"
						></line>
						<circle
							r="1"
							fill="var(--color-purple-accent)"
							stroke="var(--color-page)"
							stroke-width="0.3"
						>
							<animateMotion
								dur="2.3s"
								repeatCount="indefinite"
								begin={`${i * 0.24}s`}
								path={`M 50 50 L ${member.x} ${member.y}`}
							></animateMotion>
						</circle>
					{/each}
				</svg>

				<div class="pool-node">
					<p class="text-sm text-[var(--color-cream-muted)]">Community Energy Pool</p>
					<p class="ledger-font text-lg font-bold text-[var(--color-brass)]">POOL</p>
					<p class="text-xs text-[var(--color-cream-muted)]">
						{poolTotalCredits.toFixed(1)} credits pooled · serving {totalDemand.toFixed(1)} kWh demand
					</p>
				</div>

				{#each contributorPositions as contributor (contributor.id)}
					<div class="contributor-node" style={`left:${contributor.x}%; top:${contributor.y}%;`}>
						<div class="contributor-dot">{contributor.name.slice(0, 1)}</div>
						<div class="contributor-label">
							<p class="contributor-name">{contributor.name}</p>
							<p class="contributor-credits">{contributor.credits.toFixed(1)} cr</p>
						</div>
					</div>
				{/each}

				{#each members as member (member.id)}
					<div class="member-node" style={`left:${member.x}%; top:${member.y}%;`}>
						<div class="member-dot">{member.name.slice(0, 1)}</div>
						<div class="member-label">
							<p class="member-name">{member.name}</p>
							<p class="member-demand">{member.area}</p>
							<p class="member-wallet">{member.walletCredits.toFixed(1)} credits</p>
							<p class="member-demand">{member.consumption.toFixed(1)} kWh</p>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="space-y-4">
			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">Demand Snapshot</h2>
				<div class="mt-4 grid grid-cols-2 gap-3 text-sm">
					<div
						class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3"
					>
						<p class="text-[var(--color-ink-soft)]">Total demand</p>
						<p class="ledger-font mt-1 text-xl font-bold text-[var(--color-ink)]">
							{totalDemand.toFixed(1)} kWh
						</p>
					</div>
					<div
						class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3"
					>
						<p class="text-[var(--color-ink-soft)]">Average/member</p>
						<p class="ledger-font mt-1 text-xl font-bold text-[var(--color-brass)]">
							{averageDemand.toFixed(1)} kWh
						</p>
					</div>
				</div>
				<div
					class="mt-4 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] p-3 text-sm"
				>
					<p class="text-[var(--color-ink-soft)]">Live pool price</p>
					<p class="ledger-font mt-1 text-xl font-bold text-[var(--color-brass)]">
						{formatPhp(selectedSellerPrice)} / credit
					</p>
				</div>
				{#if highestConsumer}
					<p class="mt-4 text-sm text-[var(--color-ink-soft)]">
						Current peak consumer:
						<span class="font-semibold text-[var(--color-ink)]"> {highestConsumer.name}</span>
						at
						<span class="font-semibold text-[var(--color-danger)]">
							{highestConsumer.consumption.toFixed(1)} kWh</span
						>
					</p>
				{/if}
			</div>

			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">
					Demo: Buy Energy as a Listed User
				</h2>
				<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
					Use one of the listed mock users to simulate a purchase from the Community Energy Pool.
				</p>
				<p class="mt-1 text-xs text-[var(--color-ink-soft)]">
					Use Auto Demo for a one-click scripted showcase.
				</p>

				<div class="mt-4 space-y-3">
					<label class="block text-sm">
						<span class="mb-1 block text-[var(--color-ink-soft)]">Buyer</span>
						<select
							bind:value={selectedBuyerId}
							class="w-full rounded-md border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-[var(--color-ink)]"
						>
							{#each members as member (member.id)}
								<option value={member.id} class="bg-[var(--color-page)] text-[var(--color-ink)]"
									>{member.name}</option
								>
							{/each}
						</select>
					</label>

					<label class="block text-sm">
						<span class="mb-1 block text-[var(--color-ink-soft)]">Pool Contributor</span>
						<select
							bind:value={selectedSellerId}
							class="w-full rounded-md border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-[var(--color-ink)]"
						>
							{#each $sellers as seller (seller.id)}
								<option value={seller.id} class="bg-[var(--color-page)] text-[var(--color-ink)]">
									{seller.name} ({seller.credits.toFixed(1)} credits @ {formatPhp(seller.price)})
								</option>
							{/each}
						</select>
					</label>

					<label class="block text-sm">
						<div class="mb-1 flex items-center justify-between text-[var(--color-ink-soft)]">
							<span>Purchase amount</span>
							<span class="ledger-font font-semibold text-[var(--color-ink)]"
								>{buyQuantity.toFixed(1)} credits</span
							>
						</div>
						<input
							type="range"
							min="0.5"
							max={Math.max(1, selectedSeller?.credits ?? 1)}
							step="0.5"
							bind:value={buyQuantity}
							class="w-full accent-[var(--color-brass)]"
						/>
						<p class="mt-2 text-xs text-[var(--color-ink-soft)]">
							Estimated energy consumed at current price: {estimatedEnergyImpact.toFixed(1)} kWh
						</p>
					</label>

					<button
						type="button"
						onclick={simulateUserPurchase}
						disabled={autoDemoRunning}
						class="w-full rounded-md bg-[var(--color-brass)] px-4 py-2 text-sm font-semibold text-[var(--color-cover-deep)] hover:bg-[var(--color-brass-bright)] disabled:opacity-60"
					>
						Simulate Purchase
					</button>

					<button
						type="button"
						onclick={runAutoDemo}
						disabled={autoDemoRunning}
						class="w-full rounded-md border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-brass)] disabled:opacity-60"
					>
						{autoDemoRunning ? 'Running Auto Demo...' : 'Run Auto Demo'}
					</button>

					{#if autoDemoStatus}
						<p
							class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-sm text-[var(--color-ink-soft)]"
						>
							{autoDemoStatus}
						</p>
					{/if}

					{#if demoFeedback}
						<p
							class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-sm text-[var(--color-ink-soft)]"
						>
							{demoFeedback}
						</p>
					{/if}
				</div>
			</div>

			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">Wallet Coverage</h2>
				<p class="mt-2 text-sm text-[var(--color-ink-soft)]">
					How much of this cycle's demand your current credits can support.
				</p>
				<div
					class="mt-4 h-3 w-full rounded-full bg-[var(--color-page-muted)]"
					role="progressbar"
					aria-label="Wallet coverage of community demand"
					aria-valuenow={Math.round(walletCoverage)}
					aria-valuemin="0"
					aria-valuemax="100"
				>
					<div
						class="h-full rounded-full bg-[var(--color-purple-accent)] transition-all duration-500"
						style={`width:${walletCoverage.toFixed(1)}%`}
					></div>
				</div>
				<p class="mt-3 text-sm text-[var(--color-ink-soft)]">
					<span class="ledger-font font-semibold text-[var(--color-purple-accent)]"
						>{$walletCredits.toFixed(1)} credits</span
					>
					covers approximately
					<span class="font-semibold text-[var(--color-ink)]"> {walletCoverage.toFixed(1)}%</span>
					of current community demand.
				</p>
			</div>

			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold text-[var(--color-ink)]">Recent Demo Purchases</h2>
				<div class="mt-3 space-y-2">
					{#if latestBuys.length === 0}
						<p class="text-sm text-[var(--color-ink-soft)]">No purchases yet.</p>
					{:else}
						{#each latestBuys as tx (tx.id)}
							<div
								class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2"
							>
								<p class="text-sm text-[var(--color-ink)]">{tx.sender} -> {tx.receiver}</p>
								<p class="mono-font text-xs text-[var(--color-ink-soft)]">
									{tx.credits} credits at {formatPhp(tx.pricePerCredit)} each
								</p>
							</div>
						{/each}
					{/if}
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.consumption-path {
		stroke: rgba(121, 81, 216, 0.55);
		stroke-width: 0.35;
		stroke-dasharray: 1.5 1.8;
		animation: flowPulse 2.4s linear infinite;
	}

	.contribution-path {
		stroke: rgba(252, 169, 33, 0.55);
		stroke-width: 0.35;
		stroke-dasharray: 1.2 1.4;
		animation: flowPulse 2.4s linear infinite;
	}

	.pool-node {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		border: 1px solid rgba(252, 169, 33, 0.35);
		border-radius: 1rem;
		padding: 0.9rem 1.2rem;
		background: var(--color-cover);
		min-width: 8.6rem;
		text-align: center;
		box-shadow: 0 14px 36px rgba(23, 10, 56, 0.4);
	}

	.contributor-node {
		position: absolute;
		transform: translate(-50%, -50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.3rem;
	}

	.contributor-dot {
		height: 1.5rem;
		width: 1.5rem;
		border-radius: 9999px;
		display: grid;
		place-items: center;
		font-size: 0.62rem;
		font-weight: 700;
		color: var(--color-cover-deep);
		border: 1px solid rgba(252, 169, 33, 0.85);
		background: var(--color-brass);
		box-shadow: 0 0 0 4px var(--color-page);
	}

	.contributor-label {
		border-radius: 0.6rem;
		border: 1px solid rgba(252, 169, 33, 0.3);
		padding: 0.2rem 0.42rem;
		background: var(--color-cover);
		min-width: 4.6rem;
		text-align: center;
	}

	.contributor-name {
		font-size: 0.62rem;
		line-height: 0.85rem;
		color: var(--color-cream-muted);
	}

	.contributor-credits {
		font-size: 0.68rem;
		line-height: 0.9rem;
		font-weight: 700;
		color: var(--color-brass);
	}

	.member-node {
		position: absolute;
		transform: translate(-50%, -50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.38rem;
	}

	.member-dot {
		height: 2rem;
		width: 2rem;
		border-radius: 9999px;
		display: grid;
		place-items: center;
		font-size: 0.72rem;
		font-weight: 700;
		color: var(--color-cream-text);
		border: 1px solid rgba(121, 81, 216, 0.7);
		background: var(--color-cover-raised);
		box-shadow: 0 0 0 6px var(--color-page);
	}

	.member-label {
		border-radius: 0.8rem;
		border: 1px solid rgba(121, 81, 216, 0.3);
		padding: 0.4rem 0.62rem;
		background: var(--color-cover);
		min-width: 5.4rem;
		text-align: center;
	}

	.member-name {
		font-size: 0.74rem;
		line-height: 1rem;
		color: var(--color-cream-muted);
	}

	.member-demand {
		font-size: 0.82rem;
		line-height: 1.1rem;
		font-weight: 700;
		color: var(--color-cream-text);
	}

	.member-wallet {
		font-size: 0.72rem;
		line-height: 1rem;
		color: var(--color-cream-muted);
	}

	@media (max-width: 640px) {
		.member-label {
			padding: 0.3rem 0.45rem;
			min-width: 4.7rem;
		}

		.member-name {
			font-size: 0.68rem;
		}

		.member-demand {
			font-size: 0.72rem;
		}

		.member-wallet {
			font-size: 0.66rem;
		}
	}

	@keyframes flowPulse {
		0% {
			opacity: 0.42;
		}

		50% {
			opacity: 0.9;
		}

		100% {
			opacity: 0.42;
		}
	}
</style>
