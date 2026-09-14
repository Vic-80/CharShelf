<script lang="ts">
	import { t } from '$lib/i18n';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let deleteConfirmation = $state('');

	let canDelete = $derived(
		!!data.username && deleteConfirmation.trim().toLowerCase() === data.username.toLowerCase()
	);

	function resultError(result: unknown): string | null {
		if (result && typeof result === 'object' && 'error' in result) {
			return String((result as { error: string }).error);
		}
		return null;
	}

	function resultSuccess(result: unknown): boolean {
		return !!result && typeof result === 'object' && 'success' in result;
	}

	function resultUsername(result: unknown): string {
		if (result && typeof result === 'object' && 'username' in result) {
			return String((result as { username: string }).username);
		}
		return '';
	}

	let updateUsernameError = $derived(resultError(form?.updateUsername));
	let updateUsernameSuccess = $derived(resultSuccess(form?.updateUsername));
	let updateUsernameResult = $derived(resultUsername(form?.updateUsername));

	let changeEmailError = $derived(resultError(form?.changeEmail));
	let changeEmailSuccess = $derived(resultSuccess(form?.changeEmail));

	let changePasswordError = $derived(resultError(form?.changePassword));
	let changePasswordSuccess = $derived(resultSuccess(form?.changePassword));

	let deleteAccountError = $derived(resultError(form?.deleteAccount));
</script>

<svelte:head>
	<title>{$t('settings.metaTitle')}</title>
</svelte:head>

<div class="settings-content">
	<h1 class="page-title">{$t('settings.title')}</h1>
	<p class="page-subtitle">{$t('settings.subtitle')}</p>

	<section class="settings-section" aria-labelledby="username-heading">
		<div class="section-header">
			<h2 id="username-heading">{$t('settings.sections.username.title')}</h2>
			<p>{$t('settings.sections.username.description')}</p>
		</div>

		<form method="POST" action="?/updateUsername" class="stack-form">
			<div class="form-group">
				<label class="form-label" for="settings-username">
					{$t('auth.common.username')}
				</label>
				<input
					id="settings-username"
					class="form-input"
					name="username"
					type="text"
					value={data.username ?? ''}
					autocomplete="username"
					spellcheck="false"
					autocapitalize="none"
					required
				/>
				{#if updateUsernameError}
					<span class="field-error">{$t(updateUsernameError)}</span>
				{/if}
			</div>

			{#if updateUsernameSuccess}
				<div class="alert alert-success" role="status">
					<span class="alert-icon">✓</span>
					<span>
						{$t('settings.sections.username.success', {
							username: updateUsernameResult
						})}
					</span>
				</div>
			{/if}

			<button type="submit" class="btn-submit">
				{$t('settings.sections.username.save')}
			</button>
		</form>
	</section>

	<section class="settings-section" aria-labelledby="email-heading">
		<div class="section-header">
			<h2 id="email-heading">{$t('settings.sections.email.title')}</h2>
			<p>{$t('settings.sections.email.description')}</p>
		</div>

		<form method="POST" action="?/changeEmail" class="stack-form">
			<div class="form-group">
				<label class="form-label" for="settings-email">
					{$t('auth.common.email')}
				</label>
				<input
					id="settings-email"
					class="form-input"
					name="email"
					type="email"
					value={data.email ?? ''}
					autocomplete="email"
					required
				/>
				{#if changeEmailError}
					<span class="field-error">{$t(changeEmailError)}</span>
				{/if}
			</div>

			{#if changeEmailSuccess}
				<div class="alert alert-success" role="status">
					<span class="alert-icon">✓</span>
					<span>{$t('settings.sections.email.confirmationSent')}</span>
				</div>
			{/if}

			<button type="submit" class="btn-submit">
				{$t('settings.sections.email.save')}
			</button>
		</form>
	</section>

	<section class="settings-section" aria-labelledby="password-heading">
		<div class="section-header">
			<h2 id="password-heading">{$t('settings.sections.password.title')}</h2>
			<p>{$t('settings.sections.password.description')}</p>
		</div>

		<form method="POST" action="?/changePassword" class="stack-form">
			<div class="form-group">
				<label class="form-label" for="settings-current-password">
					{$t('settings.sections.password.currentPassword')}
				</label>
				<input
					id="settings-current-password"
					class="form-input"
					name="currentPassword"
					type="password"
					autocomplete="current-password"
					required
				/>
			</div>

			<div class="form-group">
				<label class="form-label" for="settings-new-password">
					{$t('settings.sections.password.newPassword')}
				</label>
				<input
					id="settings-new-password"
					class="form-input"
					name="newPassword"
					type="password"
					autocomplete="new-password"
					minlength="6"
					required
				/>
			</div>

			<div class="form-group">
				<label class="form-label" for="settings-confirm-password">
					{$t('settings.sections.password.confirmPassword')}
				</label>
				<input
					id="settings-confirm-password"
					class="form-input"
					name="confirmPassword"
					type="password"
					autocomplete="new-password"
					minlength="6"
					required
				/>
				{#if changePasswordError}
					<span class="field-error">{$t(changePasswordError)}</span>
				{/if}
			</div>

			{#if changePasswordSuccess}
				<div class="alert alert-success" role="status">
					<span class="alert-icon">✓</span>
					<span>{$t('settings.sections.password.success')}</span>
				</div>
			{/if}

			<button type="submit" class="btn-submit">
				{$t('settings.sections.password.save')}
			</button>
		</form>
	</section>

	<section class="settings-section settings-danger" aria-labelledby="delete-heading">
		<div class="section-header">
			<h2 id="delete-heading">{$t('settings.sections.delete.title')}</h2>
			<p>{$t('settings.sections.delete.description')}</p>
		</div>

		<form method="POST" action="?/deleteAccount" class="stack-form">
			<div class="form-group">
				<label class="form-label" for="settings-delete-confirmation">
					{$t('settings.sections.delete.confirmLabel')}
				</label>
				<input
					id="settings-delete-confirmation"
					class="form-input"
					name="usernameConfirmation"
					type="text"
					bind:value={deleteConfirmation}
					placeholder={$t('settings.sections.delete.confirmPlaceholder')}
					autocomplete="off"
					spellcheck="false"
					autocapitalize="none"
					required
				/>
				{#if deleteAccountError}
					<span class="field-error">{$t(deleteAccountError)}</span>
				{/if}
			</div>

			<p class="danger-warning">{$t('settings.sections.delete.warning')}</p>

			<button type="submit" class="btn-danger" disabled={!canDelete}>
				{$t('settings.sections.delete.button')}
			</button>
		</form>
	</section>
</div>

<style>
	.settings-content {
		max-width: 560px;
		margin: 0 auto;
		padding: 2rem 1.5rem 4rem;
	}

	.page-title {
		font-family: var(--font-serif);
		font-size: 1.6rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.5rem;
	}

	.page-subtitle {
		font-size: 0.9rem;
		color: var(--text-muted);
		font-style: italic;
		margin: 0 0 2rem;
	}

	.settings-section {
		padding: 1.5rem 0;
		border-top: 1px solid var(--border);
	}

	.section-header {
		margin-bottom: 1.25rem;
	}

	.section-header h2 {
		font-family: var(--font-serif);
		font-size: 1.15rem;
		color: var(--text);
		margin: 0 0 0.35rem;
	}

	.section-header p {
		font-size: 0.85rem;
		color: var(--text-muted);
		margin: 0;
	}

	.stack-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.settings-danger {
		border-bottom: 1px solid var(--border);
	}

	.danger-warning {
		font-size: 0.8rem;
		color: var(--error);
		margin: 0;
	}

	.btn-danger {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.6rem 1rem;
		background: var(--error);
		color: white;
		border: 1px solid var(--error);
		border-radius: var(--radius-sm);
		font-family: var(--font-body);
		font-size: 0.8rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}

	.btn-danger:hover:not(:disabled) {
		opacity: 0.9;
		transform: translateY(-1px);
	}

	.btn-danger:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	@media (max-width: 640px) {
		.settings-content {
			padding: 1.5rem 1rem 3rem;
		}
	}
</style>
