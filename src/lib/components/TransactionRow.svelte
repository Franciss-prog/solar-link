<script>
	let { tx } = $props();
</script>

<div
	class="flex items-center justify-between border-b border-[var(--color-rule)] py-3 last:border-b-0"
>
	<div>
		<p class="text-sm font-medium text-[var(--color-ink)]">{tx.sender} → {tx.receiver}</p>
		<p class="mono-font text-xs text-[var(--color-ink-soft)]">{tx.timestamp}</p>
	</div>
	<div class="text-right">
		<p
			class={`ledger-font text-sm font-semibold ${tx.type === 'BUY' || tx.type === 'SHARE' ? 'text-[var(--color-purple-accent)]' : 'text-[var(--color-brass)]'}`}
		>
			{tx.type === 'BUY' || tx.type === 'SHARE' ? '+' : '-'}{tx.credits} credits
		</p>
		<p class="text-xs text-[var(--color-ink-soft)]">{tx.type}</p>
	</div>
</div>
