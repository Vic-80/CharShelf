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
			const { data, error } = await supabase.auth.signUp({
				email: email.trim().toLowerCase(),
				password: password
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

<svelte:head>
	<title>Crear cuenta — PaperShelf</title>
</svelte:head>

<div class="signup-content">
	<h1 class="signup-title">Crear cuenta</h1>
	<p class="signup-subtitle">Comienza tu biblioteca personal minimalista.</p>

	<!-- Success Message -->
	{#if successMessage}
		<div class="alert alert-success" role="alert">
			<span class="alert-icon">✓</span>
			<span>{successMessage}</span>
		</div>
	{/if}

	<!-- Error Message -->
	{#if errorMessage}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{errorMessage}</span>
		</div>
	{/if}

	<!-- Signup Form -->
	<form onsubmit={handleSignup} class="signup-form" novalidate>
		<!-- Email Field -->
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

		<!-- Password Field -->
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
			<span class="field-hint"> Mínimo 8 caracteres, con mayúscula, minúscula y número. </span>
		</div>

		<!-- Confirm Password Field -->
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

		<!-- Submit Button -->
		<button type="submit" class="btn-submit" disabled={isLoading}>
			{#if isLoading}
				<span class="btn-loading">
					<span class="spinner"></span>
					Creando cuenta...
				</span>
			{:else}
				Crear cuenta
			{/if}
		</button>
	</form>

	<!-- Link to Login -->
	<div class="auth-switch">
		<p>
			¿Ya tienes cuenta?
			<a href={resolve('/auth/login')} class="auth-link">Inicia sesión</a>
		</p>
	</div>
</div>

<style>
	.signup-content {
		width: 100%;
	}

	.signup-title {
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 1.5rem;
		font-weight: 700;
		color: #1a1a1a;
		margin-bottom: 0.5rem;
	}

	.signup-subtitle {
		font-family: Georgia, serif;
		font-size: 0.9rem;
		color: #666;
		margin-bottom: 1.5rem;
		font-style: italic;
	}

	/* Alerts */
	.alert {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		border-radius: 8px;
		font-size: 0.85rem;
		margin-bottom: 1rem;
		font-family: 'Courier New', monospace;
	}

	.alert-success {
		background: #f0fdf4;
		border: 1px solid #bbf7d0;
		color: #166534;
	}

	.alert-error {
		background: #fef2f2;
		border: 1px solid #fecaca;
		color: #991b1b;
	}

	.alert-icon {
		font-weight: bold;
		flex-shrink: 0;
	}

	/* Form */
	.signup-form {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.form-label {
		font-family: 'Courier New', monospace;
		font-size: 0.8rem;
		font-weight: 600;
		color: #444;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.form-input {
		width: 100%;
		padding: 0.7rem 0.9rem;
		border: 1px solid #ddd;
		border-radius: 8px;
		font-size: 0.95rem;
		font-family: 'Courier New', monospace;
		background: #fafafa;
		color: #1a1a1a;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
		outline: none;
	}

	.form-input:focus {
		border-color: #888;
		box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
		background: #fff;
	}

	.form-input:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.form-input.input-error {
		border-color: #ef4444;
	}

	.form-input.input-error:focus {
		box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
	}

	.field-error {
		font-size: 0.75rem;
		color: #ef4444;
		font-family: 'Courier New', monospace;
	}

	.field-hint {
		font-size: 0.72rem;
		color: #999;
		font-family: Georgia, serif;
		font-style: italic;
	}

	/* Submit Button */
	.btn-submit {
		width: 100%;
		padding: 0.8rem;
		margin-top: 0.5rem;
		background: #1a1a1a;
		color: #fff;
		border: none;
		border-radius: 8px;
		font-size: 0.95rem;
		font-family: 'Courier New', monospace;
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			transform 0.1s ease;
	}

	.btn-submit:hover:not(:disabled) {
		background: #333;
		transform: translateY(-1px);
	}

	.btn-submit:active:not(:disabled) {
		transform: translateY(0);
	}

	.btn-submit:disabled {
		opacity: 0.7;
		cursor: not-allowed;
	}

	.btn-loading {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
	}

	.spinner {
		width: 14px;
		height: 14px;
		border: 2px solid rgba(255, 255, 255, 0.3);
		border-top-color: #fff;
		border-radius: 50%;
		animation: spin 0.6s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* Auth Switch */
	.auth-switch {
		margin-top: 1.5rem;
		text-align: center;
	}

	.auth-switch p {
		font-size: 0.85rem;
		color: #666;
		font-family: Georgia, serif;
	}

	.auth-link {
		color: #1a1a1a;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.auth-link:hover {
		color: #555;
	}

	/* Dark mode */
	@media (prefers-color-scheme: dark) {
		.signup-title {
			color: #f0f0f0;
		}
		.signup-subtitle {
			color: #999;
		}
		.form-label {
			color: #ccc;
		}
		.form-input {
			background: #2a2a2a;
			border-color: #444;
			color: #f0f0f0;
		}
		.form-input:focus {
			border-color: #888;
			background: #333;
			box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.05);
		}
		.field-hint {
			color: #777;
		}
		.btn-submit {
			background: #f0f0f0;
			color: #1a1a1a;
		}
		.btn-submit:hover:not(:disabled) {
			background: #ddd;
		}
		.auth-switch p {
			color: #999;
		}
		.auth-link {
			color: #f0f0f0;
		}
		.alert-success {
			background: #052e16;
			border-color: #166534;
			color: #4ade80;
		}
		.alert-error {
			background: #450a0a;
			border-color: #991b1b;
			color: #fca5a5;
		}
	}
</style>
