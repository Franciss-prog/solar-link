<script>
	// @ts-nocheck
	import { goto } from '$app/navigation';
	import { backOut, cubicOut } from 'svelte/easing';
	import Sun from 'lucide-svelte/icons/sun';
	import Zap from 'lucide-svelte/icons/zap';
	import Users from 'lucide-svelte/icons/users';
	import { completeOnboarding } from '$stores/auth';
	import { motionFly } from '$lib/utils/motion';
	import onboard1 from '$lib/assets/onboard1.png';
	import onboard2 from '$lib/assets/onboard2.png';
	import onboard3 from '$lib/assets/onboard3.png';

	const slides = [
		{
			icon: Sun,
			img: onboard1,
			title: 'Generate Renewable Energy',
			body: 'Harness your rooftop solar panels to produce clean energy for your home and community.'
		},
		{
			icon: Zap,
			img: onboard2,
			title: 'Turn Excess Power into Credits',
			body: "Any energy you don't use gets converted into transferable Energy Credits, automatically."
		},
		{
			icon: Users,
			img: onboard3,
			title: 'Share With Your Community',
			body: 'Trade credits with neighbors, schools, and small businesses through the SolarLink marketplace.'
		}
	];

	let index = $state(0);
	let direction = $state('next');
	let dragStartX = $state(0);
	let dragDeltaX = $state(0);
	let dragging = $state(false);

	const isLast = $derived(index === slides.length - 1);

	function goToSlide(next) {
		const clamped = Math.max(0, Math.min(slides.length - 1, next));
		direction = clamped > index ? 'next' : clamped < index ? 'prev' : direction;
		index = clamped;
	}

	function handleNext() {
		if (isLast) {
			completeOnboarding();
			goto('/login');
			return;
		}
		goToSlide(index + 1);
	}

	function handleSkip() {
		completeOnboarding();
		goto('/login');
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

<!-- Mobile: full-bleed phone screen with the sweeping blob + characters -->
<div class="lg:hidden">
	<div class="phone">
		<!-- Stage (top visual area): the blob sweeps right → center → left, with
		     the character standing on it. -->
		<div
			class="stage"
			data-slide={index}
			onpointerdown={handlePointerDown}
			onpointermove={handlePointerMove}
			onpointerup={handlePointerUp}
			onpointercancel={handlePointerUp}
			role="group"
			aria-label="Onboarding carousel"
		>
			<button type="button" class="skip" onclick={handleSkip}>Skip</button>
			<div class="blob"></div>

			{#each slides as slide, slideIndex (slide.title)}
				<img
					class="char {slideIndex === index ? 'active' : ''}"
					src={slide.img}
					alt={slide.title}
				/>
			{/each}
		</div>

		<!-- Content: animated yellow icon tile + title + description -->
		<section class="content" aria-live="polite">
			<div class="icon-wrap">
				{#each slides as slide, slideIndex (slide.title)}
					{#if slideIndex === index}
						<slide.icon class="icon-tile" color="#ffce1f" size={30} strokeWidth={1.8} />
					{/if}
				{/each}
			</div>
			{#key index}
				<h1 class="title">{slides[index].title}</h1>
				<p class="desc">{slides[index].body}</p>
			{/key}
		</section>

		<!-- Footer / nav: prev + dots + next -->
		<footer class="footer">
			<button
				type="button"
				class="nav-btn ghost"
				aria-label="Previous"
				disabled={index === 0}
				onclick={() => goToSlide(index - 1)}
			>
				<svg viewBox="0 0 24 24" fill="none">
					<path
						d="M15 18l-6-6 6-6"
						stroke="currentColor"
						stroke-width="2.4"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			</button>

			<div class="dots">
				{#each slides as slide, slideIndex (slide.title)}
					<button
						type="button"
						class={`dot ${slideIndex === index ? 'active' : ''}`}
						aria-label={`Go to slide ${slideIndex + 1}`}
						onclick={() => goToSlide(slideIndex)}
					></button>
				{/each}
			</div>

			<button
				type="button"
				class="nav-btn"
				aria-label={isLast ? 'Finish' : 'Next'}
				onclick={handleNext}
			>
				<svg viewBox="0 0 24 24" fill="none">
					<path
						d="M9 18l6-6-6-6"
						stroke="currentColor"
						stroke-width="2.4"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			</button>
		</footer>
	</div>
</div>

<!-- Desktop: original centered carousel, shares the same index/handlers -->
<div class="mx-auto hidden w-full max-w-sm flex-col py-12 lg:flex">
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

<style>
	/* Full-bleed phone screen — occupies the entire viewport edge to edge so
	   it reads as a real device screen, not a card nested in a page. */
	.phone {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 100vh;
		height: 100dvh;
		background: #ffffff;
		overflow: hidden;
	}

	/* ---------- Skip ---------- */
	.skip {
		position: absolute;
		top: 28px;
		right: 26px;
		z-index: 20;
		background: none;
		border: none;
		font-size: 14px;
		font-weight: 500;
		color: #ffffff;
		letter-spacing: 0.2px;
		cursor: pointer;
		opacity: 0.9;
		transition:
			opacity 0.3s ease,
			color 0.4s ease;
	}

	/* ---------- Stage (top visual area) ---------- */
	/* Must be tall enough that the blob's bottom arc sits INSIDE the stage
	   (like the reference HTML) instead of being sliced by overflow:hidden. */
	.stage {
		position: relative;
		width: 100%;
		height: clamp(300px, 50vh, 560px);
		overflow: hidden;
		z-index: 5;
		flex-shrink: 0;
	}

	/* Purple blob — one fixed-size true circle, repositioned per slide (never resized).
	   z-index above the content layer so it reads as standing on top. */
	.blob {
		position: absolute;
		width: 680px;
		height: 680px;
		border-radius: 50%;
		background: linear-gradient(to top, #8171d9 0%, #5c4dbe 55%, #4b3d9e 100%);
		z-index: 4;
		transition:
			top 0.7s cubic-bezier(0.65, 0, 0.35, 1),
			left 0.7s cubic-bezier(0.65, 0, 0.35, 1);
	}

	/* Per-slide circle position: right -> center (full coverage) -> left */
	.stage[data-slide='0'] .blob {
		top: calc(clamp(300px, 50vh, 560px) - 720px);
		left: 130px;
	}

	.stage[data-slide='1'] .blob {
		top: calc(clamp(300px, 50vh, 560px) - 700px);
		left: -145px;
	}

	.stage[data-slide='2'] .blob {
		top: calc(clamp(300px, 50vh, 560px) - 720px);
		left: -420px;
	}

	/* Character images — above the blob, below nothing, never clipped */
	.char {
		position: absolute;
		bottom: 26px;
		left: 50%;
		transform: translateX(-50%);
		max-width: 74%;
		width: auto;
		height: clamp(230px, 46vh, 320px);
		object-fit: contain;
		opacity: 0;
		pointer-events: none;
		z-index: 5;
		transition:
			opacity 0.45s ease,
			transform 0.55s cubic-bezier(0.34, 1.2, 0.64, 1);
	}

	.char.active {
		opacity: 1;
		transform: translateX(-50%) translateY(0);
	}

	.char:not(.active) {
		transform: translateX(-50%) translateY(24px);
	}

	/* ---------- Content ---------- */
	.content {
		position: relative;
		z-index: 1;
		flex: 1 1 auto;
		min-height: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 12px 28px;
		text-align: center;
		overflow-y: auto;
	}

	.icon-wrap {
		position: relative;
		width: 60px;
		height: 60px;
		margin: 0 auto 14px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	/* Only the active slide's icon is in the DOM — one icon per screen,
	   popped in with a springy rotate/scale. The yellow is passed straight
	   to lucide via the `color` prop (scoped CSS can't reach the child svg). */
	.icon-tile {
		width: 60px;
		height: 60px;
		padding: 15px;
		box-sizing: border-box;
		border-radius: 17px;
		background: #fff6d8;
		animation: iconPop 0.5s cubic-bezier(0.34, 1.4, 0.64, 1);
	}

	.icon-tile :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
	}

	@keyframes iconPop {
		from {
			opacity: 0;
			transform: scale(0.8) rotate(-8deg);
		}

		to {
			opacity: 1;
			transform: scale(1) rotate(0deg);
		}
	}

	.title {
		font-size: 21px;
		font-weight: 700;
		color: #1f1b2e;
		letter-spacing: 0.1px;
		line-height: 1.28;
		margin-bottom: 10px;
	}

	.desc {
		font-size: 14px;
		line-height: 1.5;
		color: #7a7688;
		padding: 0 4px;
	}

	.title,
	.desc {
		opacity: 0;
		transform: translateY(14px);
		animation: fadeSlideUp 0.55s cubic-bezier(0.22, 0.9, 0.35, 1) forwards;
	}

	.title {
		animation-delay: 0.06s;
	}

	.desc {
		animation-delay: 0.16s;
	}

	@keyframes fadeSlideUp {
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/* ---------- Footer / nav ---------- */
	.footer {
		position: relative;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 26px calc(24px + env(safe-area-inset-bottom, 0px));
		margin-top: 8px;
	}

	.nav-btn {
		width: 46px;
		height: 46px;
		border-radius: 50%;
		border: none;
		background: #5c4dbe;
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		flex-shrink: 0;
		transition:
			background 0.25s ease,
			opacity 0.25s ease,
			transform 0.15s ease;
	}

	.nav-btn:active {
		transform: scale(0.92);
	}

	.nav-btn.ghost {
		background: #f1eff9;
		color: #5c4dbe;
	}

	.nav-btn:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.nav-btn svg {
		width: 18px;
		height: 18px;
	}

	.dots {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.dot {
		width: 7px;
		height: 7px;
		padding: 0;
		border: none;
		border-radius: 50%;
		background: #e1deef;
		cursor: pointer;
		transition: all 0.35s ease;
	}

	.dot.active {
		width: 20px;
		background: #5c4dbe;
	}

	@media (prefers-reduced-motion: reduce) {
		.blob,
		.char,
		.icon-tile,
		.title,
		.desc {
			transition: none;
		}

		.icon-tile,
		.title,
		.desc {
			animation: none;
			opacity: 1;
			transform: none;
		}
	}
</style>
