<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';

	let username = $state('');
	let isLoading = $state(false);
	let errorMessage = $state('');
	let availabilityStatus = $state<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
	let debounceTimeout: ReturnType<typeof setTimeout> | null = null;
	let translate = $state<(key: string) => string>(get(t));

	function validateUsername(value: string): { valid: boolean; message?: string } {
		if (!value.trim()) {
			return { valid: false, message: 'auth.validation.usernameRequired' };
		}

		if (value.length < 3) {
			return { valid: false, message: 'auth.validation.usernameMin' };
		}

		if (value.length > 30) {
			return { valid: false, message: 'auth.validation.usernameMax' };
		}

		const usernameRegex = /^[a-z0-9][a-z0-9_-]{2,29}$/;
		if (!usernameRegex.test(value)) {
			return {
				valid: false,
				message: 'auth.validation.usernameFormat'
			};
		}

		return { valid: true };
	}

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
				errorMessage = 'auth.validation.usernameTaken';
			} else {
				availabilityStatus = 'available';
				errorMessage = '';
			}
		} catch (err) {
			console.error('Error checking username:', err);
			availabilityStatus = 'invalid';
			errorMessage = 'auth.validation.usernameCheckError';
		}
	}

	function handleUsernameInput() {
		if (debounceTimeout) clearTimeout(debounceTimeout);

		username = username.toLowerCase();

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

	async function handleSubmit(event: Event) {
		event.preventDefault();

		if (availabilityStatus !== 'available') {
			errorMessage = 'auth.validation.usernameChooseAvailable';
			return;
		}

		isLoading = true;
		errorMessage = '';

		try {
			const {
				data: { user }
			} = await supabase.auth.getUser();

			if (!user) {
				errorMessage = 'auth.validation.notAuthenticated';
				return;
			}

			const { error } = await supabase
				.from('profiles')
				.update({ username: username.toLowerCase() })
				.eq('id', user.id);

			if (error) {
				if (error.code === '23505') {
					errorMessage = 'auth.validation.usernameTaken';
					availabilityStatus = 'taken';
				} else {
					throw error;
				}
				return;
			}

			window.location.href = `/@${username.toLowerCase()}`;
		} catch (err) {
			console.error('Error updating username:', err);
			errorMessage = 'auth.errors.unexpected';
		} finally {
			isLoading = false;
		}
	}

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return () => {
			if (debounceTimeout) clearTimeout(debounceTimeout);
			unsubscribe();
		};
	});
</script>

<svelte:head>
	<title>{translate('auth.username.metaTitle')}</title>
</svelte:head>

<div class="username-content">
	<h1 class="page-title">{translate('auth.username.title')}</h1>
	<p class="page-subtitle">
		{translate('auth.username.subtitleStart')}
		<code class="url-preview">/@{username || translate('auth.username.placeholder')}</code>
	</p>

	{#if errorMessage}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{translate(errorMessage)}</span>
		</div>
	{/if}

	<form onsubmit={handleSubmit} class="stack-form" novalidate>
		<div class="form-group">
			<label for="username" class="form-label">{translate('auth.common.username')}</label>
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
						{translate('auth.username.checking')}
					</span>
				{:else if availabilityStatus === 'available'}
					<span class="status-text available">✓ {translate('auth.username.available')}</span>
				{:else if availabilityStatus === 'taken'}
					<span class="status-text taken">✕ {translate('auth.username.taken')}</span>
				{:else if availabilityStatus === 'invalid' && errorMessage}
					<span class="status-text invalid">⚠ {translate(errorMessage)}</span>
				{/if}
			</div>
		</div>

		<button
			type="submit"
			class="btn-submit"
			disabled={isLoading || availabilityStatus !== 'available'}
		>
			{#if isLoading}
				<span class="btn-loading"
					><span class="spinner"></span>{translate('auth.username.submitting')}</span
				>
			{:else}
				{translate('auth.username.submit')}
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
