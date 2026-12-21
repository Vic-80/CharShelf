<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import type { PageData, ActionData } from './$types';
	import type { WorkType, AsciiMetadata } from '$lib/types/database';
	import { WORK_TYPES } from '$lib/types/database';
	import { validateTitle, validateYear } from '$lib/utils/validation';
	import AsciiEditor from '$lib/components/AsciiEditor.svelte';
	import { untrack } from 'svelte';
	import { t } from '$lib/i18n';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let title = $state(untrack(() => data.work.title));
	let type = $state<WorkType>(untrack(() => data.work.type));
	let year = $state<number | ''>(untrack(() => data.work.year ?? ''));
	let synopsis = $state(untrack(() => data.work.synopsis ?? ''));
	let notes = $state(untrack(() => data.work.notes ?? ''));
	let asciiHtml = $state<string | null>(untrack(() => data.work.ascii_art));
	let asciiMeta = $state<AsciiMetadata | null>(untrack(() => data.work.ascii_metadata));

	let isLoading = $state(false);
	let showDeleteModal = $state(false);
	let isDeleting = $state(false);
	let fieldErrors = $state<{ title?: string; year?: string }>({});

	function validateForm(): boolean {
		fieldErrors = {
			title: validateTitle(title) ?? undefined,
			year: validateYear(year) ?? undefined
		};
		return !fieldErrors.title && !fieldErrors.year;
	}

	function handleAsciiChange(html: string | null, metadata: AsciiMetadata) {
		asciiHtml = html;
		asciiMeta = metadata;
	}
</script>

<svelte:head>
	<title>{$t('editWork.metaTitle', { title: data.work.title })}</title>
</svelte:head>

<main class="edit-container">
	<div class="edit-card">
		<nav class="breadcrumb" aria-label="Breadcrumb">
			<a href={resolve('/@[username]', { username: data.username ?? '' })} class="breadcrumb-link">
				@{data.username}
			</a>
			<span class="breadcrumb-separator">›</span>
			<a
				href="{resolve('/@[username]', { username: data.username ?? '' })}?work={data.work.id}"
				class="breadcrumb-link"
			>
				{data.work.title}
			</a>
			<span class="breadcrumb-separator">›</span>
			<span class="breadcrumb-current">{$t('workDetail.edit')}</span>
		</nav>

		<h1 class="page-title">{$t('editWork.title')}</h1>
		<p class="page-subtitle">{$t('editWork.subtitle')}</p>

		{#if form?.error}
			<div class="alert alert-error" role="alert">
				<span class="alert-icon">✕</span>
				<span>{$t(form.error)}</span>
			</div>
		{/if}

		<form
			method="POST"
			action="?/update"
			use:enhance={({ cancel }) => {
				if (!validateForm()) {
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
			<input type="hidden" name="ascii_art" value={asciiHtml ?? ''} />
			<input
				type="hidden"
				name="ascii_metadata"
				value={asciiMeta ? JSON.stringify(asciiMeta) : ''}
			/>

			<div class="form-group">
				<label for="title" class="form-label">
					{$t('workForm.fields.title')} *
				</label>
				<input
					type="text"
					id="title"
					name="title"
					bind:value={title}
					class="form-input"
					class:input-error={fieldErrors.title}
					required
					disabled={isLoading}
				/>
				{#if fieldErrors.title}
					<span class="field-error">{$t(fieldErrors.title)}</span>
				{/if}
			</div>

			<div class="form-group">
				<label for="type" class="form-label">{$t('workForm.fields.type')} *</label>
				<select
					id="type"
					name="type"
					bind:value={type}
					class="form-input"
					required
					disabled={isLoading}
				>
					{#each WORK_TYPES as workType (workType.value)}
						<option value={workType.value}>
							{$t(`workType.${workType.value}`)}
						</option>
					{/each}
				</select>
			</div>

			<div class="form-group">
				<label for="year" class="form-label">{$t('workForm.fields.year')}</label>
				<input
					type="number"
					id="year"
					name="year"
					bind:value={year}
					class="form-input"
					class:input-error={fieldErrors.year}
					disabled={isLoading}
				/>
				{#if fieldErrors.year}
					<span class="field-error">{$t(fieldErrors.year)}</span>
				{/if}
			</div>

			<div class="form-group">
				<label for="synopsis" class="form-label">{$t('workForm.fields.synopsis')}</label>
				<textarea
					id="synopsis"
					name="synopsis"
					bind:value={synopsis}
					class="form-input form-textarea"
					rows="4"
					disabled={isLoading}></textarea>
			</div>

			<div class="form-group">
				<label for="notes" class="form-label">{$t('workForm.fields.notes')}</label>
				<textarea
					id="notes"
					name="notes"
					bind:value={notes}
					class="form-input form-textarea"
					rows="4"
					disabled={isLoading}></textarea>
			</div>

			<div class="form-group">
				<span class="form-label">{$t('workForm.fields.cover')}</span>
				<AsciiEditor
					initialHtml={data.work.ascii_art}
					initialMetadata={data.work.ascii_metadata ?? {}}
					onChange={handleAsciiChange}
				/>
				<span class="field-hint">{$t('workForm.hints.coverEdit')}</span>
			</div>

			<div class="form-actions">
				<button type="submit" class="btn-submit" disabled={isLoading}>
					{#if isLoading}
						<span class="btn-loading"
							><span class="spinner"></span>{$t('workForm.buttons.saving')}</span
						>
					{:else}
						{$t('editWork.submit')}
					{/if}
				</button>
				<a
					href={data.username ? resolve('/@[username]', { username: data.username }) : resolve('/')}
					class="btn btn-secondary btn-cancel"
				>
					{$t('common.cancel')}
				</a>
			</div>
		</form>

		<div class="delete-section">
			<button
				type="button"
				class="btn-delete"
				onclick={() => (showDeleteModal = true)}
				disabled={isLoading}
			>
				🗑️ {$t('workForm.delete.button')}
			</button>
		</div>
	</div>
</main>

{#if showDeleteModal}
	<div class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
		<div class="modal-content">
			<h2 id="delete-modal-title" class="modal-title">
				{$t('workForm.delete.title')}
			</h2>
			<p class="modal-text">
				{$t('workForm.delete.textStart')}
				<strong>"{data.work.title}"</strong>{$t('workForm.delete.textEnd')}
			</p>
			<form
				method="POST"
				action="?/delete"
				use:enhance={() => {
					isDeleting = true;
					return async ({ update }) => {
						isDeleting = false;
						await update();
					};
				}}
				class="modal-actions"
			>
				<button
					type="button"
					class="btn btn-secondary"
					onclick={() => (showDeleteModal = false)}
					disabled={isDeleting}
				>
					{$t('common.cancel')}
				</button>
				<button type="submit" class="btn btn-danger" disabled={isDeleting}>
					{#if isDeleting}
						<span class="btn-loading"
							><span class="spinner"></span>{$t('workForm.delete.deleting')}</span
						>
					{:else}
						{$t('workForm.delete.confirm')}
					{/if}
				</button>
			</form>
		</div>
	</div>
{/if}

<style>
	.edit-container {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
	}
	.edit-card {
		width: 100%;
		max-width: 600px;
		padding: 2.5rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		box-shadow: var(--shadow);
	}
	.breadcrumb {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.8rem;
		font-family: var(--font-mono);
		margin-bottom: 1.5rem;
		color: var(--text-muted);
		flex-wrap: wrap;
	}
	.breadcrumb-link {
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.2s var(--ease-smooth);
	}
	.breadcrumb-link:hover {
		color: var(--brand);
	}
	.breadcrumb-current {
		color: var(--text);
		font-weight: 500;
	}
	.breadcrumb-separator {
		color: var(--text-faint);
	}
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
	.form-textarea {
		resize: vertical;
		min-height: 100px;
		font-family: var(--font-body);
		line-height: 1.7;
	}
	.form-actions {
		display: flex;
		gap: 0.75rem;
		align-items: center;
	}
	.btn-submit {
		flex: 1;
		margin-top: 0;
	}
	.btn-cancel {
		text-align: center;
	}
	.delete-section {
		margin-top: 2rem;
		padding-top: 2rem;
		border-top: 1px solid var(--border-soft);
		text-align: center;
	}
	.btn-delete {
		padding: 0.5rem 1rem;
		background: transparent;
		color: var(--error);
		border: 1px solid var(--error-border);
		border-radius: 6px;
		font-family: var(--font-body);
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}
	.btn-delete:hover:not(:disabled) {
		background: var(--error-bg);
		border-color: var(--error);
	}
	.btn-delete:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}
	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 1rem;
	}
	.modal-content {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 2rem;
		max-width: 450px;
		width: 100%;
		box-shadow: var(--shadow);
	}
	.modal-title {
		font-family: var(--font-serif);
		font-size: 1.25rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 1rem;
	}
	.modal-text {
		font-family: var(--font-body);
		font-size: 0.95rem;
		line-height: 1.7;
		color: var(--text);
		margin: 0 0 1.5rem;
		font-weight: 300;
	}
	.modal-text strong {
		font-weight: 700;
	}
	.modal-actions {
		display: flex;
		gap: 0.75rem;
		justify-content: flex-end;
	}
	.btn-danger {
		background: var(--error);
		color: white;
		border: 1px solid var(--error);
	}
	.btn-danger:hover:not(:disabled) {
		background: #dc2626;
		border-color: #dc2626;
	}
	.btn-danger:disabled {
		opacity: 0.7;
		cursor: not-allowed;
	}
	:root[data-theme='dark'] .modal-overlay {
		background: rgba(0, 0, 0, 0.7);
	}
</style>
