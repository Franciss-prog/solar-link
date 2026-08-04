<script>
	// @ts-nocheck
	import { goto } from '$app/navigation';
	import User from 'lucide-svelte/icons/user';
	import Mail from 'lucide-svelte/icons/mail';
	import Lock from 'lucide-svelte/icons/lock';
	import Eye from 'lucide-svelte/icons/eye';
	import EyeOff from 'lucide-svelte/icons/eye-off';
	import Sun from 'lucide-svelte/icons/sun';
	import Users from 'lucide-svelte/icons/users';
	import { registerUser } from '$stores/auth';

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let role = $state('producer');
	let showPassword = $state(false);
	let error = $state('');

	function handleRegister(event) {
		event.preventDefault();

		if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
			error = 'Fill in every field to create an account.';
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

<div class="flex flex-col justify-center py-10">
	<h1 class="ledger-font text-3xl font-bold text-[var(--color-ink)]">Create Account</h1>
	<p class="mt-2 text-sm text-[var(--color-ink-soft)]">Join the SolarLink community</p>

	<form class="mt-6 space-y-4" onsubmit={handleRegister}>
		<label class="block text-sm">
			<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Full Name</span>
			<div
				class="flex items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2.5"
			>
				<User size={16} class="shrink-0 text-[var(--color-ink-soft)]" />
				<input
					type="text"
					bind:value={name}
					placeholder="Enter your name"
					class="w-full bg-transparent text-sm text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-soft)]"
				/>
			</div>
		</label>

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
					placeholder="Create password"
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

		<label class="block text-sm">
			<span class="mb-1.5 block font-medium text-[var(--color-ink)]">Confirm Password</span>
			<div
				class="flex items-center gap-2 rounded-lg border border-[var(--color-rule)] bg-[var(--color-page-muted)] px-3 py-2.5"
			>
				<Lock size={16} class="shrink-0 text-[var(--color-ink-soft)]" />
				<input
					type={showPassword ? 'text' : 'password'}
					bind:value={confirmPassword}
					placeholder="Confirm password"
					class="w-full bg-transparent text-sm text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-soft)]"
				/>
			</div>
		</label>

		<div>
			<span class="mb-1.5 block text-sm font-medium text-[var(--color-ink)]">I am a</span>
			<div class="grid grid-cols-2 gap-3">
				<button
					type="button"
					onclick={() => (role = 'producer')}
					class={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition ${
						role === 'producer'
							? 'border-[var(--color-purple-accent)] bg-[var(--color-page-muted)] text-[var(--color-purple-accent)]'
							: 'border-[var(--color-rule)] text-[var(--color-ink-soft)]'
					}`}
				>
					<Sun size={20} />
					Solar Producer
				</button>
				<button
					type="button"
					onclick={() => (role = 'consumer')}
					class={`flex flex-col items-center gap-1.5 rounded-lg border px-3 py-3 text-xs font-semibold transition ${
						role === 'consumer'
							? 'border-[var(--color-purple-accent)] bg-[var(--color-page-muted)] text-[var(--color-purple-accent)]'
							: 'border-[var(--color-rule)] text-[var(--color-ink-soft)]'
					}`}
				>
					<Users size={20} />
					Community Consumer
				</button>
			</div>
		</div>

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
			Register
		</button>
	</form>

	<p class="mt-6 text-center text-sm text-[var(--color-ink-soft)]">
		Already have an account?
		<a href="/login" class="font-semibold text-[var(--color-purple-accent)] hover:underline">
			Login
		</a>
	</p>
</div>
