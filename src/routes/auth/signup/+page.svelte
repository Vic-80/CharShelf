<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';

	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');

	let isLoading = $state(false);
	let errorMessage = $state('');
	let successMessage = $state('');
	let fieldErrors = $state<{
		email?: string;
		password?: string;
		confirmPassword?: string;
	}>({});
	let translate = $state<(key: string) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	function validateEmail(value: string): string | null {
		if (!value.trim()) return 'auth.validation.emailRequired';
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(value)) return 'auth.validation.emailInvalid';
		return null;
	}

	function validatePassword(value: string): string | null {
		if (!value) return 'auth.validation.passwordRequired';
		if (value.length < 8) return 'auth.validation.passwordMin';
		if (!/[A-Z]/.test(value)) return 'auth.validation.passwordUppercase';
		if (!/[a-z]/.test(value)) return 'auth.validation.passwordLowercase';
		if (!/[0-9]/.test(value)) return 'auth.validation.passwordNumber';
		return null;
	}

	function validateConfirmPassword(value: string): string | null {
		if (!value) return 'auth.validation.confirmPasswordRequired';
		if (value !== password) return 'auth.validation.confirmPasswordMismatch';
		return null;
	}

	function validateForm(): boolean {
		fieldErrors = {
			email: validateEmail(email) ?? undefined,
			password: validatePassword(password) ?? undefined,
			confirmPassword: validateConfirmPassword(confirmPassword) ?? undefined
		};
		return !fieldErrors.email && !fieldErrors.password && !fieldErrors.confirmPassword;
	}

	async function handleSignup(event: Event) {
		event.preventDefault();
		errorMessage = '';
		successMessage = '';

		if (!validateForm()) return;

		isLoading = true;

		try {
			const origin = typeof window !== 'undefined' ? window.location.origin : '';
			const { data, error } = await supabase.auth.signUp({
				email: email.trim().toLowerCase(),
				password,
				options: {
					emailRedirectTo: `${origin}/auth/callback`
				}
			});

			if (error) {
				if (error.message.includes('already registered')) {
					errorMessage = 'auth.signup.errors.alreadyRegistered';
				} else if (error.message.includes('rate limit')) {
					errorMessage = 'auth.signup.errors.rateLimit';
				} else {
					errorMessage = error.message;
				}
				return;
			}

			if (data?.user) {
				if (data.user.identities?.length === 0) {
					errorMessage = 'auth.signup.errors.otherProvider';
					return;
				}

				if (data.user.email_confirmed_at) {
					successMessage = 'auth.signup.successRedirect';
					setTimeout(() => goto(resolve('/auth/login')), 1500);
				} else {
					successMessage = 'auth.signup.successConfirm';
				}
			}
		} catch (err) {
			errorMessage = 'auth.errors.unexpected';
			console.error('Signup error:', err);
		} finally {
			isLoading = false;
		}
	}

	function handleEmailBlur() {
		if (email) fieldErrors.email = validateEmail(email) ?? undefined;
	}

	function handlePasswordBlur() {
		if (password) fieldErrors.password = validatePassword(password) ?? undefined;
	}

	function handleConfirmBlur() {
		if (confirmPassword)
			fieldErrors.confirmPassword = validateConfirmPassword(confirmPassword) ?? undefined;
	}
</script>

<svelte:head>
	<title>{translate('auth.signup.metaTitle')}</title>
</svelte:head>

<div class="signup-content">
	<h1 class="page-title">{translate('auth.signup.title')}</h1>
	<p class="page-subtitle">{translate('auth.signup.subtitle')}</p>

	{#if successMessage}
		<div class="alert alert-success" role="alert">
			<span class="alert-icon">✓</span>
			<span>{translate(successMessage)}</span>
		</div>
	{/if}

	{#if errorMessage}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{translate(errorMessage)}</span>
		</div>
	{/if}

	<form onsubmit={handleSignup} class="stack-form" novalidate>
		<div class="form-group">
			<label for="email" class="form-label">{translate('auth.common.email')}</label>
			<input
				type="email"
				id="email"
				name="email"
				bind:value={email}
				onblur={handleEmailBlur}
				class="form-input"
				class:input-error={fieldErrors.email}
				placeholder={translate('auth.common.emailPlaceholder')}
				autocomplete="email"
				required
				disabled={isLoading}
			/>
			{#if fieldErrors.email}
				<span class="field-error">{translate(fieldErrors.email)}</span>
			{/if}
		</div>

		<div class="form-group">
			<label for="password" class="form-label">{translate('auth.common.password')}</label>
			<input
				type="password"
				id="password"
				name="password"
				bind:value={password}
				onblur={handlePasswordBlur}
				class="form-input"
				class:input-error={fieldErrors.password}
				placeholder={translate('auth.common.passwordPlaceholder')}
				autocomplete="new-password"
				required
				disabled={isLoading}
			/>
			{#if fieldErrors.password}
				<span class="field-error">{translate(fieldErrors.password)}</span>
			{/if}
			<span class="field-hint">{translate('auth.signup.passwordHint')}</span>
		</div>

		<div class="form-group">
			<label for="confirmPassword" class="form-label">
				{translate('auth.common.confirmPassword')}
			</label>
			<input
				type="password"
				id="confirmPassword"
				name="confirmPassword"
				bind:value={confirmPassword}
				onblur={handleConfirmBlur}
				class="form-input"
				class:input-error={fieldErrors.confirmPassword}
				placeholder={translate('auth.common.passwordPlaceholder')}
				autocomplete="new-password"
				required
				disabled={isLoading}
			/>
			{#if fieldErrors.confirmPassword}
				<span class="field-error">{translate(fieldErrors.confirmPassword)}</span>
			{/if}
		</div>

		<button type="submit" class="btn-submit" disabled={isLoading}>
			{#if isLoading}
				<span class="btn-loading"
					><span class="spinner"></span>{translate('auth.signup.submitting')}</span
				>
			{:else}
				{translate('auth.signup.submit')}
			{/if}
		</button>
	</form>

	<div class="auth-switch">
		<p>
			{translate('auth.signup.switchText')}
			<a href={resolve('/auth/login')} class="auth-link">
				{translate('auth.signup.switchLink')}
			</a>
		</p>
	</div>
</div>

<style>
	.page-title {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.5rem;
	}

	.page-subtitle {
		font-family: var(--font-body);
		font-size: 0.9rem;
		color: var(--text-muted);
		font-style: italic;
		margin: 0 0 1.5rem;
		font-weight: 300;
	}

	.stack-form {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
</style>
