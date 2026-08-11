<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { redirectToAppropriatePage } from '$lib/utils/auth';
	import { page } from '$app/stores';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	// ============================================
	// STATE
	// ============================================
	let email = $state('');
	let password = $state('');
	let isLoading = $state(false);
	let errorMessage = $state('');
	let fieldErrors = $state<{ email?: string; password?: string }>({});

	// URL params from callback
	let confirmed = $derived($page.url.searchParams.get('confirmed') === 'true');
	let urlError = $derived($page.url.searchParams.get('error') !== null);

	// ============================================
	// ON MOUNT: redirect if already logged in
	// ============================================
	onMount(async () => {
		const { data } = await supabase.auth.getSession();

		if (data.session) {
			const target = await redirectToAppropriatePage();
			if (target !== '/auth/login') {
				window.location.href = target;
			}
		}
	});

	// ============================================
	// VALIDATION
	// ============================================
	function validateEmail(value: string): string | null {
		if (!value.trim()) return 'El email es obligatorio';
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(value)) return 'Ingresa un email válido';
		return null;
	}

	function validateForm(): boolean {
		fieldErrors = {
			email: validateEmail(email) ?? undefined,
			password: password ? undefined : 'La contraseña es obligatoria'
		};
		return !fieldErrors.email && !fieldErrors.password;
	}

	// ============================================
	// SUBMIT HANDLER
	// ============================================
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
					errorMessage = 'Email o contraseña incorrectos';
				} else if (error.message.includes('Email not confirmed')) {
					errorMessage = 'Confirma tu email antes de iniciar sesión. Revisa tu bandeja de entrada.';
				} else if (error.message.includes('rate limit')) {
					errorMessage = 'Demasiados intentos. Espera un momento.';
				} else {
					errorMessage = error.message;
				}
				return;
			}

			if (data.session) {
				// Route to the appropriate destination
				const target = await redirectToAppropriatePage();
				window.location.href = target;
			}
		} catch (err) {
			console.error('Login error:', err);
			errorMessage = 'Ocurrió un error inesperado. Intenta de nuevo.';
		} finally {
			isLoading = false;
		}
	}
</script>

<svelte:head>
	<title>Iniciar sesión — PaperShelf</title>
</svelte:head>

<div class="login-content">
	<h1 class="page-title">Iniciar sesión</h1>
	<p class="page-subtitle">Bienvenido de vuelta a tu biblioteca.</p>

	{#if confirmed}
		<div class="alert alert-success" role="alert">
			<span class="alert-icon">✓</span>
			<span>¡Email confirmado! Ya puedes iniciar sesión.</span>
		</div>
	{/if}

	{#if urlError}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>La confirmación falló. Intenta de nuevo o solicita un nuevo email.</span>
		</div>
	{/if}

	{#if errorMessage}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{errorMessage}</span>
		</div>
	{/if}

	<form onsubmit={handleLogin} class="stack-form" novalidate>
		<div class="form-group">
			<label for="email" class="form-label">Email</label>
			<input
				type="email"
				id="email"
				name="email"
				bind:value={email}
				class="form-input"
				class:input-error={fieldErrors.email}
				placeholder="tu@email.com"
				autocomplete="email"
				required
				disabled={isLoading}
			/>
			{#if fieldErrors.email}
				<span class="field-error">{fieldErrors.email}</span>
			{/if}
		</div>

		<div class="form-group">
			<label for="password" class="form-label">Contraseña</label>
			<input
				type="password"
				id="password"
				name="password"
				bind:value={password}
				class="form-input"
				class:input-error={fieldErrors.password}
				placeholder="••••••••"
				autocomplete="current-password"
				required
				disabled={isLoading}
			/>
			{#if fieldErrors.password}
				<span class="field-error">{fieldErrors.password}</span>
			{/if}
		</div>

		<button type="submit" class="btn-submit" disabled={isLoading}>
			{#if isLoading}
				<span class="btn-loading"><span class="spinner"></span>Iniciando sesión...</span>
			{:else}
				Iniciar sesión
			{/if}
		</button>
	</form>

	<div class="auth-switch">
		<p>¿No tienes cuenta? <a href={resolve('/auth/signup')} class="auth-link">Crear cuenta</a></p>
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
		font-size: 0.9rem;
		color: var(--text-muted);
		font-style: italic;
		margin: 0 0 1.5rem;
	}

	.stack-form {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
</style>
