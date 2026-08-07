<script>
	// @ts-nocheck
	import Check from 'lucide-svelte/icons/check';
	import ShieldCheck from 'lucide-svelte/icons/shield-check';
	import Copy from 'lucide-svelte/icons/copy';
	import { goto } from '$app/navigation';
	import { lastTransfer } from '$stores/mobile';
	import { verifyBlock } from '$data/mockLedger';

	const transfer = $derived($lastTransfer);
	const verified = $derived(transfer ? verifyBlock(transfer) : false);

	let copied = $state(false);

	// Hidden-textarea fallback — used when the clipboard API is missing or
	// rejects (e.g. permissions denied in an insecure context).
	function fallbackCopy(text) {
		const ta = document.createElement('textarea');
		ta.value = text;
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.appendChild(ta);
		ta.select();
		try {
			document.execCommand('copy');
		} catch {
			/* ignore */
		}
		document.body.removeChild(ta);
	}

	function copyHash() {
		if (!transfer) return;
		const text = transfer.hash;
		if (navigator.clipboard?.writeText) {
			navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
		} else {
			fallbackCopy(text);
		}
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<!-- Apple-style canvas, same colors as the home and marketplace screens -->
<div class="ios-page">
	<!-- Original centered layout, untouched — only the colors changed -->
	<div
		class="flex min-h-[calc(100dvh-56px)] flex-col items-center justify-center px-6 py-10 text-center"
	>
		{#if transfer}
			<span class="seal h-20 w-20">
				<Check size={36} strokeWidth={3} />
			</span>

			<h1 class="ios-title">Transaction Completed!</h1>
			<p class="ios-subtitle">
				{transfer.credits} Energy Credits successfully transferred to {transfer.receiver}.
			</p>

			<div class="ios-card">
				<div class="ios-card-head">
					<p class="ios-card-label">Transaction Hash</p>
					<button
						type="button"
						class="ios-copy-btn"
						class:ios-copy-btn-copied={copied}
						aria-label={copied ? 'Hash copied' : 'Copy transaction hash'}
						onclick={copyHash}
					>
						{#if copied}<Check size={14} strokeWidth={2.6} />
						{:else}<Copy size={14} strokeWidth={2.2} />{/if}
					</button>
				</div>
				<p class="ios-hash mono-font">{transfer.hash}</p>
				<p class="ios-status">
					<ShieldCheck size={14} />
					{verified ? 'Blockchain Verified — credits added to wallet.' : 'Verifying on chain…'}
				</p>
			</div>

			<div class="mt-6 flex w-full max-w-xs flex-col gap-3">
				<button type="button" onclick={() => goto('/ledger')} class="ios-primary-btn">
					View Ledger
				</button>
				<button type="button" onclick={() => goto('/home')} class="ios-secondary-btn">
					Return Home
				</button>
			</div>
		{:else}
			<p class="ios-subtitle">No recent transaction to show.</p>
			<button type="button" onclick={() => goto('/home')} class="ios-primary-btn ios-empty-btn">
				Return Home
			</button>
		{/if}
	</div>
</div>

<style>
	/* ─── Apple-style palette — matches the home and marketplace screens ────── */
	.ios-page {
		/* systemGroupedBackground — soft cool gray canvas */
		background: #f8f9fc;
		min-height: 100dvh;
		/* System font — SF Pro on Apple, Inter elsewhere */
		font-family: -apple-system, 'SF Pro Text', 'Inter', system-ui, sans-serif;
		-webkit-font-smoothing: antialiased;

		/* Cupertino palette — brand purple + yellow accent (the gold seal stays) */
		--ios-purple: #534ab7;
		--ios-yellow: #fca921;
		--ios-label: #000000;
		--ios-label-secondary: rgba(60, 60, 67, 0.6);
		--ios-fill: #e5e5ea;
		--ios-group: #f2f2f7;
		--ios-hairline: rgba(60, 60, 67, 0.08);
	}

	/* Title — iOS large-style, tight tracking */
	.ios-title {
		margin-top: 24px;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--ios-label);
	}

	.ios-subtitle {
		margin: 8px auto 0;
		max-width: 300px;
		font-size: 15px;
		line-height: 1.5;
		color: var(--ios-label-secondary);
	}

	/* Hash card — white iOS surface with a hairline edge */
	.ios-card {
		margin-top: 24px;
		width: 100%;
		max-width: 320px;
		background: #ffffff;
		border: 0.5px solid var(--ios-hairline);
		border-radius: 14px;
		padding: 16px;
		text-align: left;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
	}

	/* Label row — title on the left, copy icon on the right */
	.ios-card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}

	.ios-card-label {
		margin: 0;
		font-size: 13px;
		color: var(--ios-label-secondary);
	}

	.ios-hash {
		width: 100%;
		margin: 8px 0 0;
		background: var(--ios-group);
		border-radius: 8px;
		padding: 10px 12px;
		font-size: 12px;
		line-height: 1.5;
		word-break: break-all;
		color: var(--ios-label);
	}

	/* Small icon-only copy button beside the title — one tap, auto-copy */
	.ios-copy-btn {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		flex-shrink: 0;
		border: none;
		border-radius: 7px;
		background: var(--ios-fill);
		color: var(--ios-purple);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			background 100ms ease-out,
			color 100ms ease-out,
			opacity 100ms ease-out;
	}

	.ios-copy-btn:active {
		opacity: 0.6;
		transition: none;
	}

	.ios-copy-btn-copied {
		background: var(--ios-yellow);
		color: #170a38;
	}

	.ios-status {
		display: flex;
		align-items: center;
		gap: 6px;
		margin: 12px 0 0;
		font-size: 13px;
		color: var(--ios-label-secondary);
	}

	/* Keep the yellow — the status shield reads in the brand gold. Scoped
	   classes on icon components aren't visible to the compiler, so the icon
	   svg is targeted via :global like the home page does. */
	.ios-status :global(svg) {
		color: var(--ios-yellow);
		flex-shrink: 0;
	}

	/* Primary CTA — brand purple pill, flat (no shadow) */
	.ios-primary-btn {
		width: 100%;
		border: none;
		border-radius: 999px;
		background: var(--ios-purple);
		color: #ffffff;
		padding: 14px;
		font-size: 16px;
		font-weight: 600;
		font-family: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			opacity 100ms ease-out,
			transform 100ms ease-out;
	}

	.ios-primary-btn:active {
		opacity: 0.8;
		transform: scale(0.98);
		transition: none;
	}

	/* Secondary CTA — iOS light-gray filled */
	.ios-secondary-btn {
		width: 100%;
		border: none;
		border-radius: 999px;
		background: var(--ios-fill);
		color: var(--ios-label);
		padding: 14px;
		font-size: 16px;
		font-weight: 600;
		font-family: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			opacity 100ms ease-out,
			transform 100ms ease-out;
	}

	.ios-secondary-btn:active {
		opacity: 0.6;
		transform: scale(0.98);
		transition: none;
	}

	.ios-empty-btn {
		margin-top: 20px;
	}

	/* ─── Reduced motion ────────────────────────────────────────────────────── */
	@media (prefers-reduced-motion: reduce) {
		.ios-primary-btn,
		.ios-secondary-btn,
		.ios-copy-btn {
			transition: none;
		}
	}

	/* ─── Mobile overscroll — gray like the other Apple-style pages ─────────── */
	@media (max-width: 767px) {
		:global(html),
		:global(body) {
			background: #f8f9fc;
		}
	}

	/* ─── Desktop passthrough — map onto the app's ledger tokens ────────────── */
	@media (min-width: 768px) {
		.ios-page {
			background: var(--color-page-muted);
			font-family: var(--font-ui);
		}

		.ios-title {
			color: var(--color-ink);
		}

		.ios-subtitle,
		.ios-card-label,
		.ios-status {
			color: var(--color-ink-soft);
		}

		.ios-card {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
		}

		.ios-hash {
			background: var(--color-page-muted);
			color: var(--color-ink);
		}

		.ios-copy-btn {
			background: var(--color-page-muted);
			border: 1px solid var(--color-rule);
			color: var(--color-purple-accent);
		}

		.ios-copy-btn-copied {
			background: var(--color-brass);
			border-color: var(--color-brass);
			color: var(--color-cover-deep);
		}

		.ios-status :global(svg) {
			color: var(--color-brass);
		}

		.ios-primary-btn {
			background: var(--color-purple-accent);
		}

		.ios-secondary-btn {
			background: var(--color-page);
			border: 1px solid var(--color-rule);
			color: var(--color-ink);
		}
	}

	/* Desktop — already a centered flex column; just give the seal, title
	   and card more room. */
	@media (min-width: 1024px) {
		.seal {
			height: 96px;
			width: 96px;
		}

		.ios-title {
			font-size: 28px;
		}

		.ios-subtitle {
			max-width: 380px;
			font-size: 16px;
		}

		.ios-card {
			max-width: 400px;
		}
	}
</style>
