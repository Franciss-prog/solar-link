<script>
	import { goto } from '$app/navigation';
	import logo from '$lib/assets/logo.png';
	import { authSession } from '$stores/auth';

	function continueToNext() {
		goto($authSession.isAuthenticated ? '/home' : '/onboarding');
	}
</script>

<!-- Mobile: full-bleed white splash, content centered on screen -->
<div
	class="flex min-h-screen flex-col items-center justify-center bg-[var(--color-page)] px-6 py-16 text-center lg:hidden"
>
	<img src={logo} alt="SolarLink" class="h-44 w-44 object-contain" />
	<p class="mt-3 text-sm text-[var(--color-ink-soft)]">Community Renewable Energy Sharing</p>

	<button
		type="button"
		onclick={continueToNext}
		class="mt-8 w-64 rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] active:scale-[0.98]"
	>
		Get Started
	</button>
</div>

<!-- Desktop: original splash, centered in the auth column -->
<div class="mx-auto hidden w-full max-w-sm flex-col items-center py-16 text-center lg:flex">
	<img src={logo} alt="SolarLink" class="h-28 w-28 object-contain" />
	<h1 class="ledger-font mt-6 text-3xl font-bold text-[var(--color-ink)]">SolarLink</h1>
	<p class="mt-3 text-sm text-[var(--color-ink-soft)]">Community Renewable Energy Sharing</p>

	<button
		type="button"
		onclick={continueToNext}
		class="mt-16 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] active:scale-[0.98]"
	>
		Get Started
	</button>
</div>
