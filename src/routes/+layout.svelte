<script>
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import TriangleAlert from 'lucide-svelte/icons/triangle-alert';
	import { page } from '$app/state';
	import favicon from '$lib/assets/favicon.svg';
	import Navbar from '$components/Navbar.svelte';
	import { initializeSimulationStores } from '$stores/simulation';
	import '../app.css';

	let { children } = $props();

	onMount(() => {
		initializeSimulationStores();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="app-shell">
	<Navbar />

	<div class="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
		<div
			class="flex items-center gap-2 rounded-xl border border-[var(--color-muted-border)] bg-[rgba(239,68,68,0.1)] px-4 py-2 text-xs text-[var(--color-text-muted)] sm:text-sm"
		>
			<TriangleAlert size={16} class="shrink-0 text-[var(--color-danger)]" />
			This is a frontend simulation. No real energy or blockchain data is used.
		</div>
	</div>

	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
		{#key page.url.pathname}
			<div in:fade={{ duration: 240 }} out:fade={{ duration: 180 }} class="soft-entrance">
				{@render children()}
			</div>
		{/key}
	</main>

	<footer
		class="border-t border-[var(--color-muted-border)] bg-[rgba(30,41,59,0.7)] px-4 py-4 text-center text-xs text-[var(--color-text-muted)] sm:text-sm"
	>
		SolarLink © 2025 — Powering Communities Through Clean Energy
	</footer>
</div>
