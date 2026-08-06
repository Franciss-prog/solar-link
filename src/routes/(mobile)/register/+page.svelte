<script>
	// @ts-nocheck
	import { goto } from '$app/navigation';
	import Mail from 'lucide-svelte/icons/mail';
	import Lock from 'lucide-svelte/icons/lock';
	import Eye from 'lucide-svelte/icons/eye';
	import EyeOff from 'lucide-svelte/icons/eye-off';
	import Sun from 'lucide-svelte/icons/sun';
	import Users from 'lucide-svelte/icons/users';
	import { registerUser } from '$stores/auth';
	import logo from '$lib/assets/logo.png';

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let role = $state('producer');
	let showPassword = $state(false);
	let showConfirmPassword = $state(false);
	let error = $state('');

	function handleRegister(event) {
		event.preventDefault();

		if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
			error = 'Complete every field to create your account.';
			return;
		}
		if (password !== confirmPassword) {
			error = 'Passwords do not match.';
			return;
		}

		error = '';
		registerUser({ name, email, role });
		goto('/home');
	}
</script>

<div class="flex w-full flex-col justify-center bg-[var(--color-page)] py-8">
	<header class="mb-8 flex flex-col items-center text-center">
		<img src={logo} alt="SolarLink" class="h-16 w-16 object-contain" />
		<h1 class="ledger-font mt-5 text-2xl font-bold text-[var(--color-ink)]">Create your account</h1>
		<p class="mt-1.5 text-sm text-[var(--color-ink-soft)]">Join the SolarLink community</p>
	</header>

	<div class="mx-auto w-full max-w-xs">
		<form onsubmit={handleRegister}>
			<div class="space-y-4">
				<label class="block text-sm">
					<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Full name</span>
					<input
						type="text"
						autocomplete="name"
						bind:value={name}
						placeholder="Enter your name"
						class="w-full rounded-lg border border-[var(--color-rule)] bg-[var(--color-page)] px-4 py-3 text-sm text-[var(--color-ink)] transition-colors outline-none placeholder:text-[var(--color-ink-soft)] focus:border-[var(--color-purple-accent)]"
					/>
				</label>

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
							autocomplete="new-password"
							bind:value={password}
							placeholder="Create password"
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
					<span class="mt-1.5 block text-xs text-[var(--color-ink-soft)]"
						>Use at least 8 characters.</span
					>
				</label>

				<label class="block text-sm">
					<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Confirm password</span>
					<div class="relative">
						<input
							type={showConfirmPassword ? 'text' : 'password'}
							autocomplete="new-password"
							bind:value={confirmPassword}
							placeholder="Confirm password"
							class="w-full rounded-lg border border-[var(--color-rule)] bg-[var(--color-page)] px-4 py-3 pr-11 text-sm text-[var(--color-ink)] transition-colors outline-none placeholder:text-[var(--color-ink-soft)] focus:border-[var(--color-purple-accent)]"
						/>
						<button
							type="button"
							onclick={() => (showConfirmPassword = !showConfirmPassword)}
							class="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
							aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
						>
							{#if showConfirmPassword}<EyeOff size={18} />{:else}<Eye size={18} />{/if}
						</button>
					</div>
				</label>

				<div>
					<span class="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">I am a</span>
					<div class="grid grid-cols-2 gap-3">
						<button
							type="button"
							onclick={() => (role = 'producer')}
							class={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors ${
								role === 'producer'
									? 'border-[var(--color-purple-accent)] text-[var(--color-purple-accent)]'
									: 'border-[var(--color-rule)] text-[var(--color-ink-soft)] hover:border-[var(--color-purple-accent)]'
							}`}
							aria-pressed={role === 'producer'}
						>
							<Sun size={20} strokeWidth={2} />
							Solar Producer
						</button>
						<button
							type="button"
							onclick={() => (role = 'consumer')}
							class={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition-colors ${
								role === 'consumer'
									? 'border-[var(--color-purple-accent)] text-[var(--color-purple-accent)]'
									: 'border-[var(--color-rule)] text-[var(--color-ink-soft)] hover:border-[var(--color-purple-accent)]'
							}`}
							aria-pressed={role === 'consumer'}
						>
							<Users size={20} strokeWidth={2} />
							Community Consumer
						</button>
					</div>
				</div>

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
					Create account
				</button>
			</div>
		</form>
	</div>

	<p class="mt-6 text-center text-sm text-[var(--color-ink-soft)]">
		Already have an account?
		<a href="/login" class="font-semibold text-[var(--color-purple-accent)] hover:underline">
			Log in
		</a>
	</p>
</div>
