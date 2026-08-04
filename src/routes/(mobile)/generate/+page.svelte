<script>
	import ArrowLeft from 'lucide-svelte/icons/arrow-left';
	import Sun from 'lucide-svelte/icons/sun';
	import House from 'lucide-svelte/icons/house';
	import Zap from 'lucide-svelte/icons/zap';
	import CircleCheckBig from 'lucide-svelte/icons/circle-check-big';
	import { goto } from '$app/navigation';
	import { baseEnergyState, getNextEnergyState } from '$data/mockEnergy';
	import { walletCredits } from '$stores/simulation';
	import { logActivity } from '$stores/mobile';

	let energyState = $state({ ...baseEnergyState });
	let feedback = $state('');

	function convertToCredits() {
		const amount = energyState.excessCredits;
		walletCredits.update((credits) => +(credits + amount).toFixed(1));
		logActivity(`You generated ${amount.toFixed(1)} credits today.`);
		feedback = `+${amount.toFixed(1)} credits added to your wallet.`;
		energyState = getNextEnergyState(energyState);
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
		<h1 class="text-lg font-semibold text-[var(--color-ink)]">Generate Energy Credits</h1>
	</div>

	<div class="mt-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
		<div>
			<div class="flex justify-center lg:justify-start">
				<div class="grid h-28 w-28 place-items-center rounded-full bg-[rgba(252,169,33,0.12)]">
					<Sun size={52} class="text-[var(--color-brass)]" strokeWidth={1.5} />
				</div>
			</div>

			<div class="mt-6 grid grid-cols-2 gap-3">
				<div class="card-surface p-4">
					<p class="text-xs text-[var(--color-ink-soft)]">Today's Production</p>
					<p class="ledger-font mt-1 text-xl font-bold text-[var(--color-ink)]">
						{energyState.solarGenerated} <span class="text-xs font-medium">kWh</span>
					</p>
				</div>
				<div class="card-surface p-4">
					<p class="text-xs text-[var(--color-ink-soft)]">Household Usage</p>
					<p class="ledger-font mt-1 text-xl font-bold text-[var(--color-ink)]">
						{energyState.householdConsumed} <span class="text-xs font-medium">kWh</span>
					</p>
				</div>
			</div>
		</div>

		<div class="mt-3 lg:mt-0">
			<div class="card-surface p-4">
				<div class="flex items-center gap-2">
					<House size={16} class="text-[var(--color-purple-accent)]" />
					<p class="text-xs text-[var(--color-ink-soft)]">Excess Energy</p>
				</div>
				<p class="ledger-font mt-1 text-2xl font-bold text-[var(--color-purple-accent)]">
					{energyState.excessCredits} <span class="text-sm font-medium">kWh</span>
				</p>
			</div>

			<div
				class="mt-4 flex items-center justify-between rounded-lg border border-[rgba(252,169,33,0.35)] bg-[rgba(252,169,33,0.1)] p-4"
			>
				<div class="flex items-center gap-3">
					<div class="grid h-11 w-11 place-items-center rounded-full bg-[var(--color-brass)]">
						<Zap size={20} class="text-[var(--color-cover-deep)]" />
					</div>
					<div>
						<p class="text-xs text-[var(--color-ink-soft)]">Generated Credits</p>
						<p class="ledger-font text-2xl font-bold text-[var(--color-brass)]">
							{energyState.excessCredits} <span class="text-sm font-medium">Credits</span>
						</p>
					</div>
				</div>
			</div>

			{#if feedback}
				<p
					class="mt-4 flex items-center gap-2 rounded-lg bg-[var(--color-brass)] px-3 py-2.5 text-sm font-medium text-[var(--color-cover-deep)]"
				>
					<CircleCheckBig size={16} />
					{feedback}
				</p>
			{/if}

			<button
				type="button"
				onclick={convertToCredits}
				class="mt-5 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] active:scale-[0.98]"
			>
				Convert to Credits
			</button>
		</div>
	</div>
</div>
