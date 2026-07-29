<script>
	import { sampleUsers } from '$data/mockUsers';
</script>

<section class="space-y-6">
	<div class="hero-band p-6">
		<h1 class="ledger-font text-3xl font-semibold sm:text-4xl">Sample Users</h1>
		<p class="mt-2 text-sm text-[var(--color-cream-muted)]">
			Open a user POV path like <span class="mono-font text-[var(--color-cream-text)]"
				>/users/amina-khan</span
			> and buy credits from the Community Energy Pool.
		</p>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each sampleUsers as user (user.slug)}
			<a
				href={`/users/${user.slug}`}
				class="card-surface block p-5 transition hover:-translate-y-0.5 hover:border-[var(--color-brass)]"
			>
				<p class="text-lg font-semibold text-[var(--color-ink)]">{user.name}</p>
				<p class="mt-1 text-xs text-[var(--color-ink-soft)]">{user.area}</p>
				<p class="mt-3 text-sm text-[var(--color-ink-soft)]">
					Starting wallet: <span class="ledger-font font-semibold text-[var(--color-purple-accent)]"
						>{user.walletCredits.toFixed(1)} credits</span
					>
				</p>
				<p class="mt-4 text-sm font-semibold text-[var(--color-brass)]">Open POV →</p>
			</a>
		{/each}
	</div>
</section>
