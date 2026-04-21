<script>
	import { sampleUsers } from '$data/mockUsers';
</script>

<section class="space-y-6">
	<div class="card-surface p-6">
		<h1 class="text-3xl font-extrabold text-[var(--color-text-primary)] sm:text-4xl">
			Sample Users
		</h1>
		<p class="mt-2 text-sm text-[var(--color-text-muted)]">
			Open a user POV path like <span class="font-semibold text-[var(--color-text-primary)]"
				>/users/amina-khan</span
			> and buy credits from the Main Solar Hub.
		</p>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each sampleUsers as user (user.slug)}
			<a
				href={`/users/${user.slug}`}
				class="card-surface block p-5 transition hover:-translate-y-0.5 hover:border-[var(--color-leaf)]"
			>
				<p class="text-lg font-semibold text-[var(--color-text-primary)]">{user.name}</p>
				<p class="mt-1 text-xs text-[var(--color-text-muted)]">{user.area}</p>
				<p class="mt-3 text-sm text-[var(--color-text-muted)]">
					Starting wallet: <span class="font-semibold text-[var(--color-leaf)]"
						>{user.walletCredits.toFixed(1)} credits</span
					>
				</p>
				<p class="mt-4 text-sm font-semibold text-[var(--color-solar)]">Open POV →</p>
			</a>
		{/each}
	</div>
</section>
