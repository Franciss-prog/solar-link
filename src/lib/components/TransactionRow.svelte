<script>
	let { tx } = $props();
</script>

<div class="flex items-center justify-between border-b border-[var(--color-muted-border)] py-3">
	<div>
		<p class="text-sm font-medium text-[var(--color-text-primary)]">{tx.sender} → {tx.receiver}</p>
		<p class="text-xs text-[var(--color-text-muted)]">{tx.timestamp}</p>
	</div>
	<div class="text-right">
		<p
			class={`text-sm font-semibold ${tx.type === 'BUY' ? 'text-[var(--color-leaf)]' : 'text-[var(--color-solar)]'}`}
		>
			{tx.type === 'BUY' ? '+' : '-'}{tx.credits} credits
		</p>
		<p class="text-xs text-[var(--color-text-muted)]">{tx.type}</p>
	</div>
</div>
