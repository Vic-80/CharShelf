<script lang="ts">
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';
	import { t } from '$lib/i18n';
	import { validateUsername } from '$lib/utils/usernameValidation';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let username = $state(untrack(() => data.username ?? ''));
	let isLoading = $state(false);
	let clientError = $state('');

	function handleInput() {
		clientError = '';
		const validation = validateUsername(username);
		if (!validation.valid && username.length >= 3) {
			clientError = validation.message ?? '';
		}
	}
</script>

<svelte:head>
	<title>{$t('auth.username.metaTitle')}</title>
</svelte:head>

<div class="username-content">
	<h1 class="page-title">{$t('auth.username.title')}</h1>
	<p class="page-subtitle">
		{$t('auth.username.subtitleStart')}
		<code class="url-preview">/@{username || $t('auth.username.placeholder')}</code>
	</p>

	{#if form?.error || clientError}
		<div class="alert alert-error" role="alert">
			<span class="alert-icon">✕</span>
			<span>{$t(form?.error || clientError)}</span>
		</div>
	{/if}

	<form
		method="POST"
		use:enhance={({ cancel }) => {
			const validation = validateUsername(username);
			if (!validation.valid) {
				clientError = validation.message ?? '';
				cancel();
				return;
			}
			isLoading = true;
			return async ({ update }) => {
				isLoading = false;
				await update();
			};
		}}
		class="stack-form"
		novalidate
	>
		<div class="form-group">
			<label for="username" class="form-label">{$t('auth.common.username')}</label>
			<input
				type="text"
				id="username"
				name="username"
				bind:value={username}
				oninput={handleInput}
				class="form-input"
				autocomplete="username"
				required
				disabled={isLoading}
				spellcheck="false"
				autocapitalize="none"
			/>
		</div>

		<button type="submit" class="btn-submit" disabled={isLoading || !!clientError}>
			{#if isLoading}
				<span class="btn-loading"
					><span class="spinner"></span>{$t('auth.username.submitting')}</span
				>
			{:else}
				{$t('auth.username.submit')}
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
		font-family: var(--font-body);
		font-size: 0.9rem;
		color: var(--text-muted);
		font-style: italic;
		margin: 0 0 1.5rem;
		font-weight: 300;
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
</style>
