<script>
	// @ts-nocheck
	import { goto } from '$app/navigation';
	import Mail from 'lucide-svelte/icons/mail';
	import Lock from 'lucide-svelte/icons/lock';
	import Eye from 'lucide-svelte/icons/eye';
	import EyeOff from 'lucide-svelte/icons/eye-off';
	import { login, continueAsGuest } from '$stores/auth';
	import logo from '$lib/assets/logo.png';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let error = $state('');
	let forgotPasswordNotice = $state(false);

	function handleLogin(event) {
		event.preventDefault();
		if (!email.trim() || !password.trim()) {
			error = 'Enter your email and password to continue.';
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

<div class="flex w-full flex-col justify-center bg-[var(--color-page)] py-8">
	<header class="mb-8 flex flex-col items-center text-center">
		<img src={logo} alt="SolarLink" class="h-16 w-16 object-contain" />
		<h1 class="ledger-font mt-5 text-2xl font-bold text-[var(--color-ink)]">Welcome back</h1>
		<p class="mt-1.5 text-sm text-[var(--color-ink-soft)]">Log in to your account</p>
	</header>

	<div class="mx-auto w-full max-w-xs">
		<form onsubmit={handleLogin}>
			<div class="space-y-4">
				<label class="block text-sm">
					<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Email</span>
					<input
						type="email"
						autocomplete="email"
						bind:value={email}
						placeholder="name@example.com"
						class="w-full rounded-lg border border-[var(--color-rule)] bg-[var(--color-page)] px-4 py-3 text-sm text-[var(--color-ink)] transition-colors outline-none placeholder:text-[var(--color-ink-soft)] focus:border-[var(--color-purple-accent)]"
					/>
				</label>

				<label class="block text-sm">
					<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Password</span>
					<div class="relative">
						<input
							type={showPassword ? 'text' : 'password'}
							autocomplete="current-password"
							bind:value={password}
							placeholder="Enter your password"
							class="w-full rounded-lg border border-[var(--color-rule)] bg-[var(--color-page)] px-4 py-3 pr-11 text-sm text-[var(--color-ink)] transition-colors outline-none placeholder:text-[var(--color-ink-soft)] focus:border-[var(--color-purple-accent)]"
						/>
						<button
							type="button"
							onclick={() => (showPassword = !showPassword)}
							class="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
							aria-label={showPassword ? 'Hide password' : 'Show password'}
						>
							{#if showPassword}<EyeOff size={18} />{:else}<Eye size={18} />{/if}
						</button>
					</div>
				</label>

				<div class="flex justify-end">
					<a
						href="/login"
						onclick={handleForgotPassword}
						class="text-xs font-medium text-[var(--color-purple-accent)] hover:underline"
					>
						Forgot password?
					</a>
				</div>

				{#if forgotPasswordNotice}
					<p
						role="status"
						class="rounded-lg bg-[var(--color-page-muted)] px-3 py-2 text-xs text-[var(--color-ink-soft)]"
					>
						Password reset isn't wired up in this prototype — this is a simulated demo.
					</p>
				{/if}

				{#if error}
					<p
						role="alert"
						class="rounded-lg bg-[rgba(179,38,30,0.08)] px-3 py-2 text-xs text-[var(--color-danger)]"
					>
						{error}
					</p>
				{/if}

				<button
					type="submit"
					class="w-full rounded-lg bg-[var(--color-purple-accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-purple-accent-light)]"
				>
					Log in
				</button>
			</div>
		</form>

		<div class="my-6 flex items-center gap-3">
			<div class="h-px flex-1 bg-[var(--color-rule)]"></div>
			<span class="text-xs text-[var(--color-ink-soft)]">or</span>
			<div class="h-px flex-1 bg-[var(--color-rule)]"></div>
		</div>

		<button
			type="button"
			onclick={handleGuest}
			class="w-full rounded-lg border border-[var(--color-rule)] bg-[var(--color-page)] px-6 py-3 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-page-muted)]"
		>
			Continue as Guest (Demo)
		</button>
	</div>

	<p class="mt-6 text-center text-sm text-[var(--color-ink-soft)]">
		Don't have an account?
		<a href="/register" class="font-semibold text-[var(--color-purple-accent)] hover:underline">
			Sign up
		</a>
	</p>
</div>
