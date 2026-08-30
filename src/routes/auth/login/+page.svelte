<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { redirectToAppropriatePage } from '$lib/utils/auth';
	import { page } from '$app/stores';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';

	let email = $state('');
	let password = $state('');
	let isLoading = $state(false);
	let errorMessage = $state('');
	let fieldErrors = $state<{ email?: string; password?: string }>({});
	let translate = $state<(key: string) => string>(get(t));
	let showPassword = $state(false);

	let confirmed = $derived($page.url.searchParams.get('confirmed') === 'true');
	let urlError = $derived($page.url.searchParams.get('error') !== null);

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});
		async function load() {
			const { data } = await supabase.auth.getSession();
			if (data.session) {
				const target = await redirectToAppropriatePage();
				if (target !== '/auth/login') {
					window.location.href = target;
				}
			}
		}
		load();
		return unsubscribe;
	});

	function validateEmail(value: string): string | null {
		if (!value.trim()) return 'auth.validation.emailRequired';
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(value)) return 'auth.validation.emailInvalid';
		return null;
	}

	function validateForm(): boolean {
		fieldErrors = {
			email: validateEmail(email) ?? undefined,
			password: password ? undefined : 'auth.validation.passwordRequired'
		};
		return !fieldErrors.email && !fieldErrors.password;
	}

	async function handleLogin(event: Event) {
		event.preventDefault();
		errorMessage = '';
		if (!validateForm()) return;
		isLoading = true;
		try {
			const { data, error } = await supabase.auth.signInWithPassword({
				email: email.trim().toLowerCase(),
				password
			});
			if (error) {
				if (error.message.includes('Invalid login credentials')) {
					errorMessage = 'auth.login.errors.invalidCredentials';
				} else if (error.message.includes('Email not confirmed')) {
					errorMessage = 'auth.login.errors.emailNotConfirmed';
				} else if (error.message.includes('rate limit')) {
					errorMessage = 'auth.login.errors.rateLimit';
				} else {
					errorMessage = error.message;
				}
				return;
			}
			if (data.session) {
				const target = await redirectToAppropriatePage();
				window.location.href = target;
			}
		} catch (err) {
			console.error('Login error:', err);
			errorMessage = 'auth.errors.unexpected';
		} finally {
			isLoading = false;
		}
	}
</script>

<svelte:head>
	<title>{translate('auth.login.metaTitle')}</title>
</svelte:head>
<div class="login-content">
	<h1 class="page-title">{translate('auth.login.title')}</h1>
	<p class="page-subtitle">{translate('auth.login.subtitle')}</p>
	{#if confirmed}
		<div class="alert alert-success" role="alert">
			<span class="alert-icon">✓</span>
			<span>{translate('auth.login.confirmed')}</span>
		</div>
	{/if}
	{#if urlError}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{translate('auth.login.confirmationFailed')}</span>
		</div>
	{/if}
	{#if errorMessage}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{translate(errorMessage)}</span>
		</div>
	{/if}
	<form onsubmit={handleLogin} class="stack-form" novalidate>
		<div class="form-group">
			<label for="email" class="form-label">{translate('auth.common.email')}</label>
			<input
				type="email"
				id="email"
				name="email"
				bind:value={email}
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
			<div class="password-wrapper">
				<input
					type={showPassword ? 'text' : 'password'}
					id="password"
					name="password"
					bind:value={password}
					class="form-input"
					class:input-error={fieldErrors.password}
					placeholder={translate('auth.common.passwordPlaceholder')}
					autocomplete="current-password"
					required
					disabled={isLoading}
				/>
				<button
					type="button"
					class="password-toggle"
					onclick={() => (showPassword = !showPassword)}
					aria-label={showPassword
						? translate('auth.common.hidePassword')
						: translate('auth.common.showPassword')}
					disabled={isLoading}
					tabindex="-1"
				>
					{#if showPassword}
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="1.2em"
							height="1.2em"
							viewBox="0 0 24 24"
							aria-hidden="true"
						>
							<path
								fill="none"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M2 10s3.5 4 10 4s10-4 10-4M4 11.645L2 14m20 0l-1.996-2.352M8.914 13.68L8 16.5m7.063-2.812L16 16.5"
							/>
						</svg>
					{:else}
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="1.2em"
							height="1.2em"
							viewBox="0 0 24 24"
							aria-hidden="true"
						>
							<g
								fill="none"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
							>
								<path
									d="M21.257 10.962c.474.62.474 1.457 0 2.076C19.764 14.987 16.182 19 12 19s-7.764-4.013-9.257-5.962a1.69 1.69 0 0 1 0-2.076C4.236 9.013 7.818 5 12 5s7.764 4.013 9.257 5.962"
								/>
								<circle cx="12" cy="12" r="3" />
							</g>
						</svg>
					{/if}
				</button>
			</div>
			{#if fieldErrors.password}
				<span class="field-error">{translate(fieldErrors.password)}</span>
			{/if}
		</div>
		<button type="submit" class="btn-submit" disabled={isLoading}>
			{#if isLoading}
				<span class="btn-loading"
					><span class="spinner"></span>{translate('auth.login.submitting')}</span
				>
			{:else}
				{translate('auth.login.submit')}
			{/if}
		</button>
	</form>
	<div class="auth-switch">
		<p>
			{translate('auth.login.switchText')}
			<a href={resolve('/auth/signup')} class="auth-link">
				{translate('auth.login.switchLink')}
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
	.password-wrapper {
		position: relative;
	}
	.password-wrapper .form-input {
		width: 100%;
		padding-right: 3rem;
	}
	.password-toggle {
		position: absolute;
		top: 50%;
		right: 0.75rem;
		transform: translateY(-50%);
		background: transparent;
		border: none;
		padding: 0.25rem;
		cursor: pointer;
		color: var(--text-muted);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: color 0.2s var(--ease-smooth);
		line-height: 1;
	}
	.password-toggle:hover:not(:disabled) {
		color: var(--brand);
	}
	.password-toggle:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
