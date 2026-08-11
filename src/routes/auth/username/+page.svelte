<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { onMount } from 'svelte';

	// ============================================
	// STATE
	// ============================================
	let username = $state('');
	let isLoading = $state(false);
	let errorMessage = $state('');
	let availabilityStatus = $state<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
	let debounceTimeout: ReturnType<typeof setTimeout> | null = null;

	// ============================================
	// VALIDATION
	// ============================================
	function validateUsername(value: string): { valid: boolean; message?: string } {
		if (!value.trim()) {
			return { valid: false, message: 'El username es obligatorio' };
		}

		if (value.length < 3) {
			return { valid: false, message: 'Mínimo 3 caracteres' };
		}

		if (value.length > 30) {
			return { valid: false, message: 'Máximo 30 caracteres' };
		}

		// Only lowercase alphanumeric, underscores, hyphens
		// Must start with alphanumeric
		const usernameRegex = /^[a-z0-9][a-z0-9_-]{2,29}$/;
		if (!usernameRegex.test(value)) {
			return {
				valid: false,
				message:
					'Solo minúsculas, números, guiones y guiones bajos. Debe empezar con letra o número.'
			};
		}

		return { valid: true };
	}

	// ============================================
	// CHECK AVAILABILITY (debounced)
	// ============================================
	async function checkAvailability(value: string) {
		const validation = validateUsername(value);

		if (!validation.valid) {
			availabilityStatus = 'invalid';
			errorMessage = validation.message || '';
			return;
		}

		availabilityStatus = 'checking';
		errorMessage = '';

		try {
			const { data, error } = await supabase
				.from('profiles')
				.select('id')
				.eq('username', value.toLowerCase())
				.maybeSingle();

			if (error) throw error;

			if (data) {
				availabilityStatus = 'taken';
				errorMessage = 'Este username ya está en uso';
			} else {
				availabilityStatus = 'available';
				errorMessage = '';
			}
		} catch (err) {
			console.error('Error checking username:', err);
			availabilityStatus = 'invalid';
			errorMessage = 'Error al verificar disponibilidad';
		}
	}

	function handleUsernameInput() {
		// Clear previous timeout
		if (debounceTimeout) clearTimeout(debounceTimeout);

		// Normalize to lowercase
		username = username.toLowerCase();

		// Debounce the check
		debounceTimeout = setTimeout(() => {
			if (username.length >= 3) {
				checkAvailability(username);
			} else {
				const validation = validateUsername(username);
				if (!validation.valid) {
					availabilityStatus = 'invalid';
					errorMessage = validation.message || '';
				} else {
					availabilityStatus = 'idle';
					errorMessage = '';
				}
			}
		}, 500);
	}

	// ============================================
	// SUBMIT HANDLER
	// ============================================
	async function handleSubmit(event: Event) {
		event.preventDefault();

		if (availabilityStatus !== 'available') {
			errorMessage = 'Elige un username válido y disponible';
			return;
		}

		isLoading = true;
		errorMessage = '';

		try {
			const {
				data: { user }
			} = await supabase.auth.getUser();

			if (!user) {
				errorMessage = 'No estás autenticado';
				return;
			}

			const { error } = await supabase
				.from('profiles')
				.update({ username: username.toLowerCase() })
				.eq('id', user.id);

			if (error) {
				if (error.code === '23505') {
					// Unique violation
					errorMessage = 'Este username ya fue tomado. Elige otro.';
					availabilityStatus = 'taken';
				} else {
					throw error;
				}
				return;
			}

			// Success! Full navigation to the library.
			// window.location.href is used instead of goto() because the
			// dynamic /@username route doesn't exist yet (Issue #23),
			// so resolve() cannot verify it at compile time.
			window.location.href = `/@${username.toLowerCase()}`;
		} catch (err) {
			console.error('Error updating username:', err);
			errorMessage = 'Ocurrió un error. Intenta de nuevo.';
		} finally {
			isLoading = false;
		}
	}

	// ============================================
	// CLEANUP
	// ============================================
	onMount(() => {
		return () => {
			if (debounceTimeout) clearTimeout(debounceTimeout);
		};
	});
</script>

<svelte:head>
	<title>Elige tu username — PaperShelf</title>
</svelte:head>

<div class="username-content">
	<h1 class="page-title">Elige tu username</h1>
	<p class="page-subtitle">
		Este será tu identificador público: <code class="url-preview">/@{username || 'username'}</code>
	</p>

	{#if errorMessage}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{errorMessage}</span>
		</div>
	{/if}

	<form onsubmit={handleSubmit} class="stack-form" novalidate>
		<div class="form-group">
			<label for="username" class="form-label">Username</label>
			<input
				type="text"
				id="username"
				name="username"
				bind:value={username}
				oninput={handleUsernameInput}
				class="form-input"
				class:input-error={availabilityStatus === 'invalid' || availabilityStatus === 'taken'}
				class:input-success={availabilityStatus === 'available'}
				autocomplete="username"
				required
				disabled={isLoading}
				spellcheck="false"
				autocapitalize="none"
			/>

			<div class="status-indicator">
				{#if availabilityStatus === 'checking'}
					<span class="status-text checking">
						<span class="spinner small"></span>
						Verificando disponibilidad...
					</span>
				{:else if availabilityStatus === 'available'}
					<span class="status-text available">✓ Disponible</span>
				{:else if availabilityStatus === 'taken'}
					<span class="status-text taken">✕ Ya está en uso</span>
				{:else if availabilityStatus === 'invalid' && errorMessage}
					<span class="status-text invalid">⚠ {errorMessage}</span>
				{/if}
			</div>
		</div>

		<button
			type="submit"
			class="btn-submit"
			disabled={isLoading || availabilityStatus !== 'available'}
		>
			{#if isLoading}
				<span class="btn-loading"><span class="spinner"></span>Guardando...</span>
			{:else}
				Continuar
			{/if}
		</button>
	</form>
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

	.url-preview {
		font-family: var(--font-mono);
		background: var(--input-bg);
		padding: 0.2rem 0.5rem;
		border-radius: 4px;
		font-size: 0.85rem;
		color: var(--text);
	}

	.stack-form {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.input-success {
		border-color: var(--dot-ok) !important;
	}

	.status-indicator {
		margin-top: 0.25rem;
		min-height: 1.2rem;
	}

	.status-text {
		font-size: 0.75rem;
		font-family: var(--font-mono);
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}

	.status-text.checking {
		color: var(--text-faint);
	}

	.status-text.available {
		color: var(--dot-ok);
	}

	.status-text.taken {
		color: var(--error);
	}

	.status-text.invalid {
		color: var(--error);
	}

	.spinner.small {
		width: 10px;
		height: 10px;
		border-width: 1.5px;
	}
</style>
