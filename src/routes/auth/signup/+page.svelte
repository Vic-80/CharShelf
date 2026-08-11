<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	// ============================================
	// FORM STATE (Svelte 5 runes)
	// ============================================
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');

	// ============================================
	// UI STATE
	// ============================================
	let isLoading = $state(false);
	let errorMessage = $state('');
	let successMessage = $state('');
	let fieldErrors = $state<{
		email?: string;
		password?: string;
		confirmPassword?: string;
	}>({});

	// ============================================
	// VALIDATION FUNCTIONS
	// ============================================
	function validateEmail(value: string): string | null {
		if (!value.trim()) return 'El email es obligatorio';
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(value)) return 'Ingresa un email válido';
		return null;
	}

	function validatePassword(value: string): string | null {
		if (!value) return 'La contraseña es obligatoria';
		if (value.length < 8) return 'Mínimo 8 caracteres';
		if (!/[A-Z]/.test(value)) return 'Al menos una mayúscula';
		if (!/[a-z]/.test(value)) return 'Al menos una minúscula';
		if (!/[0-9]/.test(value)) return 'Al menos un número';
		return null;
	}

	function validateConfirmPassword(value: string): string | null {
		if (!value) return 'Confirma tu contraseña';
		if (value !== password) return 'Las contraseñas no coinciden';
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

	// ============================================
	// SUBMIT HANDLER
	// ============================================
	async function handleSignup(event: Event) {
		event.preventDefault();

		// Reset previous messages
		errorMessage = '';
		successMessage = '';

		// Validate before submitting
		if (!validateForm()) return;

		isLoading = true;

		try {
			// Build the callback URL from current origin
			// - Dev: http://localhost:5173/auth/callback
			// - Prod: https://xxxxxx.pages.dev/auth/callback
			const origin = typeof window !== 'undefined' ? window.location.origin : '';

			const { data, error } = await supabase.auth.signUp({
				email: email.trim().toLowerCase(),
				password: password,
				options: {
					emailRedirectTo: `${origin}/auth/callback`
				}
			});

			if (error) {
				// Handle specific Supabase errors
				if (error.message.includes('already registered')) {
					errorMessage = 'Este email ya está registrado. ¿Quieres iniciar sesión?';
				} else if (error.message.includes('rate limit')) {
					errorMessage = 'Demasiados intentos. Espera un momento.';
				} else {
					errorMessage = error.message;
				}
				return;
			}

			if (data?.user) {
				if (data.user.identities?.length === 0) {
					errorMessage = 'Este email ya está registrado con otro proveedor.';
					return;
				}

				// Success! Check if email confirmation is required
				if (data.user.email_confirmed_at) {
					// Email already confirmed, redirect to login
					successMessage = '¡Cuenta creada! Redirigiendo...';
					setTimeout(() => goto(resolve('/auth/login')), 1500);
				} else {
					// Email confirmation required
					successMessage = '¡Cuenta creada! Revisa tu email para confirmar tu cuenta.';
				}
			}
		} catch (err) {
			errorMessage = 'Ocurrió un error inesperado. Intenta de nuevo.';
			console.error('Signup error:', err);
		} finally {
			isLoading = false;
		}
	}

	// ============================================
	// REAL-TIME VALIDATION (on blur)
	// ============================================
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

<!-- (script sin cambios) -->

<svelte:head>
	<title>Crear cuenta — PaperShelf</title>
</svelte:head>

<div class="signup-content">
	<h1 class="page-title">Crear cuenta</h1>
	<p class="page-subtitle">Comienza tu biblioteca personal minimalista.</p>

	{#if successMessage}
		<div class="alert alert-success" role="alert">
			<span class="alert-icon">✓</span>
			<span>{successMessage}</span>
		</div>
	{/if}

	{#if errorMessage}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{errorMessage}</span>
		</div>
	{/if}

	<form onsubmit={handleSignup} class="stack-form" novalidate>
		<div class="form-group">
			<label for="email" class="form-label">Email</label>
			<input
				type="email"
				id="email"
				name="email"
				bind:value={email}
				onblur={handleEmailBlur}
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
				onblur={handlePasswordBlur}
				class="form-input"
				class:input-error={fieldErrors.password}
				placeholder="••••••••"
				autocomplete="new-password"
				required
				disabled={isLoading}
			/>
			{#if fieldErrors.password}
				<span class="field-error">{fieldErrors.password}</span>
			{/if}
			<span class="field-hint">Mínimo 8 caracteres, con mayúscula, minúscula y número.</span>
		</div>

		<div class="form-group">
			<label for="confirmPassword" class="form-label">Confirmar contraseña</label>
			<input
				type="password"
				id="confirmPassword"
				name="confirmPassword"
				bind:value={confirmPassword}
				onblur={handleConfirmBlur}
				class="form-input"
				class:input-error={fieldErrors.confirmPassword}
				placeholder="••••••••"
				autocomplete="new-password"
				required
				disabled={isLoading}
			/>
			{#if fieldErrors.confirmPassword}
				<span class="field-error">{fieldErrors.confirmPassword}</span>
			{/if}
		</div>

		<button type="submit" class="btn-submit" disabled={isLoading}>
			{#if isLoading}
				<span class="btn-loading"><span class="spinner"></span>Creando cuenta...</span>
			{:else}
				Crear cuenta
			{/if}
		</button>
	</form>

	<div class="auth-switch">
		<p>¿Ya tienes cuenta? <a href={resolve('/auth/login')} class="auth-link">Inicia sesión</a></p>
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
