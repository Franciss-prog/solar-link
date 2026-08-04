<script>
	// @ts-nocheck
	import { goto } from '$app/navigation';
	import Mail from 'lucide-svelte/icons/mail';
	import Lock from 'lucide-svelte/icons/lock';
	import Eye from 'lucide-svelte/icons/eye';
	import EyeOff from 'lucide-svelte/icons/eye-off';
	import { login, continueAsGuest } from '$stores/auth';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let error = $state('');
	let forgotPasswordNotice = $state(false);

	function handleLogin(event) {
		event.preventDefault();
		if (!email.trim() || !password.trim()) {
			error = 'Enter both email and password to continue.';
			return;
		}
		error = '';
		login(email);
		goto('/home');
	}

	function handleGuest() {
		continueAsGuest();
		goto('/home');
	}

	function handleForgotPassword(event) {
		event.preventDefault();
		forgotPasswordNotice = true;
		setTimeout(() => (forgotPasswordNotice = false), 2500);
	}
</script>

<div class="flex flex-col justify-center py-12">
	<h1 class="ledger-font text-3xl font-bold text-[var(--color-ink)]">Welcome Back!</h1>
	<p class="mt-2 text-sm text-[var(--color-ink-soft)]">Login to continue</p>

	<form class="mt-8 space-y-4" onsubmit={handleLogin}>
		<label class="block text-sm">
			<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Email</span>
			<div
				class="flex items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2.5"
			>
				<Mail size={16} class="shrink-0 text-[var(--color-ink-soft)]" />
				<input
					type="email"
					bind:value={email}
					placeholder="Enter your email"
					class="w-full bg-transparent text-sm text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-soft)]"
				/>
			</div>
		</label>

		<label class="block text-sm">
			<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Password</span>
			<div
				class="flex items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2.5"
			>
				<Lock size={16} class="shrink-0 text-[var(--color-ink-soft)]" />
				<input
					type={showPassword ? 'text' : 'password'}
					bind:value={password}
					placeholder="Enter your password"
					class="w-full bg-transparent text-sm text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-soft)]"
				/>
				<button
					type="button"
					onclick={() => (showPassword = !showPassword)}
					class="shrink-0 text-[var(--color-ink-soft)]"
					aria-label={showPassword ? 'Hide password' : 'Show password'}
				>
					{#if showPassword}<EyeOff size={16} />{:else}<Eye size={16} />{/if}
				</button>
			</div>
		</label>

		<div class="flex justify-end">
			<a
				href="/login"
				onclick={handleForgotPassword}
				class="text-xs font-medium text-[var(--color-purple-accent)] hover:underline"
			>
				Forgot Password?
			</a>
		</div>

		{#if forgotPasswordNotice}
			<p
				class="rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2 text-xs text-[var(--color-ink-soft)]"
			>
				Password reset isn't wired up in this prototype — this is a simulated demo.
			</p>
		{/if}

		{#if error}
			<p
				class="rounded-lg border border-[rgba(179,38,30,0.4)] bg-[rgba(179,38,30,0.08)] px-3 py-2 text-xs text-[var(--color-danger)]"
			>
				{error}
			</p>
		{/if}

		<button
			type="submit"
			class="w-full rounded-full bg-[var(--color-purple-accent)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--color-purple-accent-light)] active:scale-[0.98]"
		>
			Login
		</button>
	</form>

	<div class="my-5 flex items-center gap-3">
		<div class="h-px flex-1 bg-[var(--color-rule)]"></div>
		<span class="text-xs text-[var(--color-ink-soft)]">or</span>
		<div class="h-px flex-1 bg-[var(--color-rule)]"></div>
	</div>

	<button
		type="button"
		onclick={handleGuest}
		class="w-full rounded-full border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-6 py-3.5 text-sm font-semibold text-[var(--color-ink)] transition hover:border-[var(--color-purple-accent)]"
	>
		Continue as Guest (Demo)
	</button>

	<p class="mt-6 text-center text-sm text-[var(--color-ink-soft)]">
		Don't have an account?
		<a href="/register" class="font-semibold text-[var(--color-purple-accent)] hover:underline">
			Sign Up
		</a>
	</p>
</div>
