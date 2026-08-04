<script>
	// @ts-nocheck
	import { goto } from '$app/navigation';
	import Sun from 'lucide-svelte/icons/sun';
	import Zap from 'lucide-svelte/icons/zap';
	import Users from 'lucide-svelte/icons/users';
	import { completeOnboarding } from '$stores/auth';

	const slides = [
		{
			icon: Sun,
			title: 'Generate Renewable Energy',
			body: 'Harness your rooftop solar panels to produce clean energy for your home and community.'
		},
		{
			icon: Zap,
			title: 'Turn Excess Power into Credits',
			body: "Any energy you don't use gets converted into transferable Energy Credits, automatically."
		},
		{
			icon: Users,
			title: 'Share With Your Community',
			body: 'Trade credits with neighbors, schools, and small businesses through the SolarLink marketplace.'
		}
	];

	let index = $state(0);
	let dragStartX = $state(0);
	let dragDeltaX = $state(0);
	let dragging = $state(false);

	const isLast = $derived(index === slides.length - 1);

	function goToSlide(next) {
		index = Math.max(0, Math.min(slides.length - 1, next));
	}

	function handleNext() {
		if (isLast) {
			completeOnboarding();
			goto('/login');
			return;
		}
		goToSlide(index + 1);
	}

	function handlePointerDown(event) {
		dragging = true;
		dragStartX = event.clientX;
		dragDeltaX = 0;
	}

	function handlePointerMove(event) {
		if (!dragging) return;
		dragDeltaX = event.clientX - dragStartX;
	}

	function handlePointerUp() {
		if (!dragging) return;
		dragging = false;
		if (dragDeltaX < -50) goToSlide(index + 1);
		else if (dragDeltaX > 50) goToSlide(index - 1);
		dragDeltaX = 0;
	}
</script>

<div class="flex flex-col py-12">
	<div
		class="relative flex touch-pan-y flex-col items-center justify-center overflow-hidden text-center"
		onpointerdown={handlePointerDown}
		onpointermove={handlePointerMove}
		onpointerup={handlePointerUp}
		onpointercancel={handlePointerUp}
		role="group"
		aria-label="Onboarding carousel"
	>
		{#each slides as slide, slideIndex (slide.title)}
			{#if slideIndex === index}
				<div class="flex flex-col items-center">
					<div
						class="flex h-40 w-40 items-center justify-center rounded-full bg-[var(--color-page-muted)]"
					>
						<slide.icon size={64} class="text-[var(--color-brass)]" strokeWidth={1.5} />
					</div>
					<h1 class="ledger-font mt-8 text-2xl font-bold text-[var(--color-ink)]">
						{slide.title}
					</h1>
					<p class="mt-3 max-w-xs text-sm text-[var(--color-ink-soft)]">{slide.body}</p>
				</div>
			{/if}
		{/each}
	</div>

	<div class="mt-8 flex items-center justify-center gap-2">
		{#each slides as slide, slideIndex (slide.title)}
			<button
				type="button"
				aria-label={`Go to slide ${slideIndex + 1}`}
				onclick={() => goToSlide(slideIndex)}
				class={`h-2 rounded-full transition-all ${
					slideIndex === index
						? 'w-6 bg-[var(--color-purple-accent)]'
						: 'w-2 bg-[var(--color-rule)]'
				}`}
			></button>
		{/each}
	</div>

	<button
		type="button"
		onclick={handleNext}
		class="mt-8 w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] active:scale-[0.98]"
	>
		{isLast ? 'Get Started' : 'Next'}
	</button>
</div>
