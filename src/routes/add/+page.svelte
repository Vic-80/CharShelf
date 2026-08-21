<script lang="ts">
	import { supabase } from '$lib/supabase';
	import type { WorkCreateInput, WorkType } from '$lib/types/database';
	import { WORK_TYPES } from '$lib/types/database';
	import { validateTitle, validateYear } from '$lib/utils/validation';
	import AsciiEditor from '$lib/components/AsciiEditor.svelte';
	import type { AsciiMetadata } from '$lib/types/database';
	import type { PageData } from './$types';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import type { TranslateParams } from '$lib/i18n/types';
	import { isValidAsciiHtml } from '$lib/utils/sanitizeAscii';

	let { data } = $props<{ data: PageData }>();

	let title = $state('');
	let type = $state<WorkType>('movie');
	let synopsis = $state('');
	let notes = $state('');
	let year = $state<number | ''>('');

	let isLoading = $state(false);
	let errorMessage = $state('');
	let successMessage = $state('');
	let fieldErrors = $state<{ title?: string; year?: string }>({});
	let translate = $state<(key: string, params?: TranslateParams) => string>(get(t));

	let asciiHtml = $state<string | null>(null);
	let asciiMeta = $state<AsciiMetadata | null>(null);

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	function handleAsciiChange(html: string | null, metadata: AsciiMetadata) {
		asciiHtml = html;
		asciiMeta = metadata;
	}

	function validateForm(): boolean {
		fieldErrors = {
			title: validateTitle(title) ?? undefined,
			year: validateYear(year) ?? undefined
		};
		return !fieldErrors.title && !fieldErrors.year;
	}

	async function handleSubmit(event: Event) {
		event.preventDefault();
		errorMessage = '';
		successMessage = '';

		if (!validateForm()) return;
		// Defense-in-depth: reject ascii_art that doesn't match the expected
		// safe structure before it reaches the database.
		if (asciiHtml && !isValidAsciiHtml(asciiHtml)) {
			errorMessage = 'workForm.errors.invalidAscii';
			return;
		}
		isLoading = true;

		try {
			const workData: WorkCreateInput = {
				title: title.trim(),
				type: type,
				synopsis: synopsis.trim() || undefined,
				notes: notes.trim() || undefined,
				year: year === '' ? undefined : Number(year),
				ascii_art: asciiHtml || undefined,
				ascii_metadata: asciiHtml ? (asciiMeta ?? undefined) : undefined
			};

			const { data: newWork, error } = await supabase
				.from('works')
				.insert({
					user_id: data.userId,
					...workData
				})
				.select('id')
				.single();

			if (error) {
				if (error.code === '23505') {
					errorMessage = 'workForm.errors.duplicate';
				} else {
					errorMessage = error.message;
				}
				return;
			}

			successMessage = 'addWork.success';

			title = '';
			type = 'movie';
			synopsis = '';
			notes = '';
			year = '';
			asciiHtml = null;
			asciiMeta = null;

			setTimeout(() => {
				if (newWork) {
					if (data.username) {
						window.location.href = `/@${encodeURIComponent(data.username)}?work=${newWork.id}`;
					} else {
						window.location.href = '/';
					}
				} else {
					window.location.href = '/';
				}
			}, 1500);
		} catch (err) {
			console.error('Error creating work:', err);
			errorMessage = 'workForm.errors.unexpected';
		} finally {
			isLoading = false;
		}
	}
</script>

<svelte:head>
	<title>{translate('addWork.metaTitle')}</title>
</svelte:head>

<main class="add-work-container">
	<div class="add-work-card">
		<h1 class="page-title">{translate('addWork.title')}</h1>
		<p class="page-subtitle">{translate('addWork.subtitle')}</p>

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

		<form onsubmit={handleSubmit} class="stack-form" novalidate>
			<div class="form-group">
				<label for="title" class="form-label">
					{translate('workForm.fields.title')} *
				</label>
				<input
					type="text"
					id="title"
					name="title"
					bind:value={title}
					class="form-input"
					class:input-error={fieldErrors.title}
					placeholder={translate('workForm.placeholders.title')}
					required
					disabled={isLoading}
				/>
				{#if fieldErrors.title}
					<span class="field-error">{translate(fieldErrors.title)}</span>
				{/if}
			</div>

			<div class="form-group">
				<label for="type" class="form-label">{translate('workForm.fields.type')} *</label>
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
							{translate(`workType.${workType.value}`)}
						</option>
					{/each}
				</select>
			</div>

			<div class="form-group">
				<label for="year" class="form-label">{translate('workForm.fields.year')}</label>
				<input
					type="number"
					id="year"
					name="year"
					bind:value={year}
					class="form-input"
					class:input-error={fieldErrors.year}
					placeholder={translate('workForm.placeholders.year')}
					disabled={isLoading}
				/>
				{#if fieldErrors.year}
					<span class="field-error">{translate(fieldErrors.year)}</span>
				{/if}
				<span class="field-hint">{translate('workForm.hints.year')}</span>
			</div>

			<div class="form-group">
				<label for="synopsis" class="form-label">{translate('workForm.fields.synopsis')}</label>
				<textarea
					id="synopsis"
					name="synopsis"
					bind:value={synopsis}
					class="form-input form-textarea"
					placeholder={translate('workForm.placeholders.synopsis')}
					rows="4"
					disabled={isLoading}></textarea>
				<span class="field-hint">{translate('workForm.hints.synopsis')}</span>
			</div>

			<div class="form-group">
				<label for="notes" class="form-label">{translate('workForm.fields.notes')}</label>
				<textarea
					id="notes"
					name="notes"
					bind:value={notes}
					class="form-input form-textarea"
					placeholder={translate('workForm.placeholders.notes')}
					rows="4"
					disabled={isLoading}></textarea>
				<span class="field-hint">{translate('workForm.hints.notes')}</span>
			</div>

			<div class="form-group">
				<span class="form-label">{translate('workForm.fields.cover')}</span>
				<AsciiEditor onChange={handleAsciiChange} />
				<span class="field-hint">{translate('workForm.hints.coverAdd')}</span>
			</div>

			<button type="submit" class="btn-submit" disabled={isLoading}>
				{#if isLoading}
					<span class="btn-loading"
						><span class="spinner"></span>{translate('workForm.buttons.saving')}</span
					>
				{:else}
					{translate('addWork.submit')}
				{/if}
			</button>
		</form>
	</div>
</main>

<style>
	.add-work-container {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
	}

	.add-work-card {
		width: 100%;
		max-width: 600px;
		padding: 2.5rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		box-shadow: var(--shadow);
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
		font-family: var(--font-serif);
		line-height: 1.6;
	}
</style>
