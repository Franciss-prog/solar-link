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

	const hubBasePrice = 1.3;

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
	const selectedSellerPrice = $derived(selectedSeller?.price ?? hubBasePrice);
	const estimatedEnergyImpact = $derived(
		+(buyQuantity * (selectedSellerPrice / hubBasePrice)).toFixed(1)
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
				if (seller.id !== 'seller-main') return seller;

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
			return { ok: false, reason: 'Select the Main Solar Hub before simulating a purchase.' };
		}

		const normalizedQuantity = +Math.max(0.5, quantity).toFixed(1);
		const result = buyCreditsForMember(seller.id, normalizedQuantity, buyer.name);
		if (!result.ok) {
			return { ok: false, reason: result.reason ?? 'Purchase failed.' };
		}

		const priceAdjustedImpact = normalizedQuantity * (seller.price / hubBasePrice);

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
			demoFeedback = 'The Main Solar Hub has no available credits for demo purchases.';
			autoDemoStatus = '';
			autoDemoRunning = false;
			return;
		}

		const firstSeller = sellerOptions[0];
		selectedBuyerId = demoBuyer.id;
		selectedSellerId = firstSeller.id;
		buyQuantity = +Math.min(2, Math.max(0.5, firstSeller.credits)).toFixed(1);
		autoDemoStatus = `Step 1: ${demoBuyer.name} buying at ${formatPhp(firstSeller.price)} per credit...`;
		const firstBuy = executePurchase(demoBuyer.id, firstSeller.id, buyQuantity, false);
		if (!firstBuy.ok) {
			demoFeedback = firstBuy.reason ?? 'Auto demo step 1 failed.';
			autoDemoStatus = '';
			autoDemoRunning = false;
			return;
		}

		await delay(900);

		selectedSellerId = firstSeller.id;
		buyQuantity = +Math.min(1.5, Math.max(0.5, firstSeller.credits)).toFixed(1);
		autoDemoStatus = `Step 2: ${demoBuyer.name} buying again at ${formatPhp(firstSeller.price)} per credit...`;
		const secondBuy = executePurchase(demoBuyer.id, firstSeller.id, buyQuantity, false);
		if (!secondBuy.ok) {
			demoFeedback = secondBuy.reason ?? 'Auto demo step 2 failed.';
			autoDemoStatus = '';
			autoDemoRunning = false;
			return;
		}

		demoFeedback = `Auto demo complete: ${demoBuyer.name} completed purchases.`;
		autoDemoStatus = '';
		autoDemoRunning = false;
	}

	onMount(() => {
		const interval = setInterval(updateConsumption, 3500);
		return () => clearInterval(interval);
	});
</script>

<section class="space-y-6">
	<div class="card-surface p-6">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div>
				<h1 class="text-3xl font-extrabold sm:text-4xl">Centralized Consumption Simulation</h1>
				<p class="mt-2 text-sm text-[var(--color-text-muted)]">
					Live model of how households consume energy from the Main Solar Hub.
				</p>
			</div>
			<div
				class="rounded-xl border border-[var(--color-muted-border)] bg-[rgba(121,81,216,0.08)] px-4 py-3 text-sm"
			>
				<p class="text-[var(--color-text-muted)]">Last update</p>
				<p class="font-semibold text-[var(--color-leaf)]">{lastUpdate}</p>
			</div>
		</div>
	</div>

	<div class="grid gap-4 lg:grid-cols-[1.35fr,0.85fr]">
		<div class="card-surface relative overflow-hidden p-4 sm:p-6">
			<div
				class="absolute -top-18 -left-16 h-56 w-56 rounded-full bg-[rgba(252,169,33,0.1)] blur-3xl"
			></div>
			<div
				class="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-[rgba(121,81,216,0.08)] blur-3xl"
			></div>

			<div class="relative mx-auto h-[520px] w-full max-w-[760px]">
				<svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full" aria-hidden="true">
					<defs>
						<marker id="flowArrow" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
							<path d="M0,0 L0,8 L8,4 z" fill="rgba(148,163,184,0.85)"></path>
						</marker>
					</defs>

					{#each members as member, i (member.id)}
						<line
							x1="50"
							y1="50"
							x2={member.x}
							y2={member.y}
							marker-end="url(#flowArrow)"
							class="consumption-path"
						></line>
						<circle r="0.9" fill="rgba(121,81,216,0.95)">
							<animateMotion
								dur="2.3s"
								repeatCount="indefinite"
								begin={`${i * 0.24}s`}
								path={`M 50 50 L ${member.x} ${member.y}`}
							></animateMotion>
						</circle>
					{/each}
				</svg>

				<div class="hub-node">
					<p class="text-sm text-[var(--color-text-muted)]">Main Solar Hub</p>
					<p class="text-lg font-bold text-[var(--color-solar)]">HUB</p>
					<p class="text-xs text-[var(--color-text-muted)]">
						Serving {totalDemand.toFixed(1)} kWh of local demand
					</p>
				</div>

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
				<h2 class="text-lg font-semibold">Demand Snapshot</h2>
				<div class="mt-4 grid grid-cols-2 gap-3 text-sm">
					<div
						class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(148,163,184,0.08)] p-3"
					>
						<p class="text-[var(--color-text-muted)]">Total demand</p>
						<p class="mt-1 text-xl font-bold text-[var(--color-text-primary)]">
							{totalDemand.toFixed(1)} kWh
						</p>
					</div>
					<div
						class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(252,169,33,0.1)] p-3"
					>
						<p class="text-[var(--color-text-muted)]">Average/member</p>
						<p class="mt-1 text-xl font-bold text-[var(--color-solar)]">
							{averageDemand.toFixed(1)} kWh
						</p>
					</div>
				</div>
				<div
					class="mt-4 rounded-lg border border-[var(--color-muted-border)] bg-[rgba(23,11,54,0.55)] p-3 text-sm"
				>
					<p class="text-[var(--color-text-muted)]">Live hub price</p>
					<p class="mt-1 text-xl font-bold text-[var(--color-solar)]">
						{formatPhp(selectedSellerPrice)} / credit
					</p>
				</div>
				{#if highestConsumer}
					<p class="mt-4 text-sm text-[var(--color-text-muted)]">
						Current peak consumer:
						<span class="font-semibold text-[var(--color-text-primary)]">
							{highestConsumer.name}</span
						>
						at
						<span class="font-semibold text-[var(--color-danger)]">
							{highestConsumer.consumption.toFixed(1)} kWh</span
						>
					</p>
				{/if}
			</div>

			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold">Demo: Buy Energy as a Listed User</h2>
				<p class="mt-2 text-sm text-[var(--color-text-muted)]">
					Use one of the listed mock users to simulate a purchase from the centralized hub.
				</p>
				<p class="mt-1 text-xs text-[var(--color-text-muted)]">
					Use Auto Demo for a one-click scripted showcase.
				</p>

				<div class="mt-4 space-y-3">
					<label class="block text-sm">
						<span class="mb-1 block text-[var(--color-text-muted)]">Buyer</span>
						<select
							bind:value={selectedBuyerId}
							class="w-full rounded-lg border border-[var(--color-muted-border)] bg-[rgba(23,11,54,0.65)] px-3 py-2 text-[var(--color-text-primary)]"
						>
							{#each members as member (member.id)}
								<option value={member.id} class="bg-[var(--color-surface)] text-[var(--color-text-primary)]"
									>{member.name}</option
								>
							{/each}
						</select>
					</label>

					<label class="block text-sm">
						<span class="mb-1 block text-[var(--color-text-muted)]">Main Solar Hub</span>
						<select
							bind:value={selectedSellerId}
							class="w-full rounded-lg border border-[var(--color-muted-border)] bg-[rgba(23,11,54,0.65)] px-3 py-2 text-[var(--color-text-primary)]"
						>
							{#each $sellers as seller (seller.id)}
								<option
									value={seller.id}
									class="bg-[var(--color-surface)] text-[var(--color-text-primary)]"
								>
									{seller.name} ({seller.credits.toFixed(1)} credits @ {formatPhp(seller.price)})
								</option>
							{/each}
						</select>
					</label>

					<label class="block text-sm">
						<div class="mb-1 flex items-center justify-between text-[var(--color-text-muted)]">
							<span>Purchase amount</span>
							<span class="font-semibold text-[var(--color-text-primary)]"
								>{buyQuantity.toFixed(1)} credits</span
							>
						</div>
						<input
							type="range"
							min="0.5"
							max={Math.max(1, selectedSeller?.credits ?? 1)}
							step="0.5"
							bind:value={buyQuantity}
							class="w-full accent-[var(--color-leaf)]"
						/>
						<p class="mt-2 text-xs text-[var(--color-text-muted)]">
							Estimated energy consumed at current price: {estimatedEnergyImpact.toFixed(1)} kWh
						</p>
					</label>

					<button
						type="button"
						onclick={simulateUserPurchase}
						disabled={autoDemoRunning}
						class="w-full rounded-lg bg-[var(--color-leaf)] px-4 py-2 text-sm font-semibold text-[var(--color-night)] hover:brightness-110"
					>
						Simulate Purchase
					</button>

					<button
						type="button"
						onclick={runAutoDemo}
						disabled={autoDemoRunning}
						class="w-full rounded-lg border border-[var(--color-muted-border)] bg-[rgba(145,109,225,0.16)] px-4 py-2 text-sm font-semibold text-[var(--color-text-primary)] hover:brightness-110 disabled:opacity-60"
					>
						{autoDemoRunning ? 'Running Auto Demo...' : 'Run Auto Demo'}
					</button>

					{#if autoDemoStatus}
						<p
							class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(145,109,225,0.1)] px-3 py-2 text-sm text-[var(--color-text-muted)]"
						>
							{autoDemoStatus}
						</p>
					{/if}

					{#if demoFeedback}
						<p
							class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(23,11,54,0.5)] px-3 py-2 text-sm text-[var(--color-text-muted)]"
						>
							{demoFeedback}
						</p>
					{/if}
				</div>
			</div>

			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold">Wallet Coverage</h2>
				<p class="mt-2 text-sm text-[var(--color-text-muted)]">
					How much of this cycle's demand your current credits can support.
				</p>
				<div class="mt-4 h-3 w-full rounded-full bg-[rgba(74,53,128,0.8)]">
					<div
						class="h-full rounded-full bg-[var(--color-leaf)] transition-all duration-500"
						style={`width:${walletCoverage.toFixed(1)}%`}
					></div>
				</div>
				<p class="mt-3 text-sm text-[var(--color-text-muted)]">
					<span class="font-semibold text-[var(--color-leaf)]"
						>{$walletCredits.toFixed(1)} credits</span
					>
					covers approximately
					<span class="font-semibold text-[var(--color-text-primary)]">
						{walletCoverage.toFixed(1)}%</span
					>
					of current community demand.
				</p>
			</div>

			<div class="card-surface p-5">
				<h2 class="text-lg font-semibold">Recent Demo Purchases</h2>
				<div class="mt-3 space-y-2">
					{#if latestBuys.length === 0}
						<p class="text-sm text-[var(--color-text-muted)]">No purchases yet.</p>
					{:else}
						{#each latestBuys as tx (tx.id)}
							<div
								class="rounded-lg border border-[var(--color-muted-border)] bg-[rgba(23,11,54,0.55)] px-3 py-2"
							>
								<p class="text-sm text-[var(--color-text-primary)]">{tx.sender} -> {tx.receiver}</p>
								<p class="text-xs text-[var(--color-text-muted)]">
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
		stroke: rgba(148,163,184, 0.75);
		stroke-width: 0.35;
		stroke-dasharray: 1.5 1.8;
		animation: flowPulse 2.4s linear infinite;
	}

	.hub-node {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		border: 1px solid var(--color-muted-border);
		border-radius: 1rem;
		padding: 0.9rem 1.2rem;
		background: rgba(23,11,54, 0.94);
		min-width: 8.6rem;
		text-align: center;
		box-shadow: 0 14px 36px rgba(23,11,54, 0.6);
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
		color: var(--color-text-primary);
		border: 1px solid rgba(148,163,184, 0.75);
		background: rgba(23,11,54, 0.92);
		box-shadow: 0 0 0 6px rgba(23,11,54, 0.46);
	}

	.member-label {
		border-radius: 0.8rem;
		border: 1px solid var(--color-muted-border);
		padding: 0.4rem 0.62rem;
		background: rgba(38,19,74, 0.9);
		min-width: 5.4rem;
		text-align: center;
	}

	.member-name {
		font-size: 0.74rem;
		line-height: 1rem;
		color: var(--color-text-muted);
	}

	.member-demand {
		font-size: 0.82rem;
		line-height: 1.1rem;
		font-weight: 700;
		color: var(--color-text-primary);
	}

	.member-wallet {
		font-size: 0.72rem;
		line-height: 1rem;
		color: var(--color-text-muted);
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
