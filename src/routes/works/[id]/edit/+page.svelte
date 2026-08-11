<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import type { WorkType } from '$lib/types/database';
	import { WORK_TYPES } from '$lib/types/database';
	import { validateTitle, validateYear } from '$lib/utils/validation';

	let { data } = $props<{ data: PageData }>();

	// ============================================
	// PREFILLED FORM STATE
	// ============================================
	let title = $state(data.work.title);
	let type = $state<WorkType>(data.work.type);
	let year = $state<number | ''>(data.work.year ?? '');
	let synopsis = $state(data.work.synopsis ?? '');
	let notes = $state(data.work.notes ?? '');

	// ============================================
	// UI STATE
	// ============================================
	let isLoading = $state(false);
	let errorMessage = $state('');
	let successMessage = $state('');
	let fieldErrors = $state<{ title?: string; year?: string }>({});

	// ============================================
	// VALIDATION
	// ============================================
	function validateForm(): boolean {
		fieldErrors = {
			title: validateTitle(title) ?? undefined,
			year: validateYear(year) ?? undefined
		};
		return !fieldErrors.title && !fieldErrors.year;
	}

	// ============================================
	// SUBMIT HANDLER (UPDATE)
	// ============================================
	async function handleSubmit(event: Event) {
		event.preventDefault();

		errorMessage = '';
		successMessage = '';

		if (!validateForm()) return;

		isLoading = true;

		try {
			const { error } = await supabase
				.from('works')
				.update({
					title: title.trim(),
					type,
					year: year === '' ? null : Number(year),
					synopsis: synopsis.trim() || null,
					notes: notes.trim() || null
				})
				.eq('id', data.work.id);

			if (error) {
				errorMessage = error.message;
				return;
			}

			successMessage = '¡Cambios guardados!';

			// Back to the detail page (full navigation, runtime id)
			setTimeout(() => {
				window.location.href = `/works/${data.work.id}`;
			}, 800);
		} catch (err) {
			console.error('Error updating work:', err);
			errorMessage = 'Ocurrió un error inesperado. Intenta de nuevo.';
		} finally {
			isLoading = false;
		}
	}
</script>

<svelte:head>
	<title>Editar: {data.work.title} — PaperShelf</title>
</svelte:head>

<main class="edit-container">
	<div class="edit-card">
		<h1 class="page-title">Editar obra</h1>
		<p class="page-subtitle">Modifica los detalles de tu obra.</p>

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

		<form onsubmit={handleSubmit} class="stack-form" novalidate>
			<div class="form-group">
				<label for="title" class="form-label">Título *</label>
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
					<span class="field-error">{fieldErrors.title}</span>
				{/if}
			</div>

			<div class="form-group">
				<label for="type" class="form-label">Tipo *</label>
				<select
					id="type"
					name="type"
					bind:value={type}
					class="form-input"
					required
					disabled={isLoading}
				>
					{#each WORK_TYPES as workType (workType.value)}
						<option value={workType.value}>{workType.label}</option>
					{/each}
				</select>
			</div>

			<div class="form-group">
				<label for="year" class="form-label">Año</label>
				<input
					type="number"
					id="year"
					name="year"
					bind:value={year}
					class="form-input"
					class:input-error={fieldErrors.year}
					min="1900"
					max="2100"
					disabled={isLoading}
				/>
				{#if fieldErrors.year}
					<span class="field-error">{fieldErrors.year}</span>
				{/if}
			</div>

			<div class="form-group">
				<label for="synopsis" class="form-label">Sinopsis</label>
				<textarea
					id="synopsis"
					name="synopsis"
					bind:value={synopsis}
					class="form-input form-textarea"
					rows="4"
					disabled={isLoading}></textarea>
			</div>

			<div class="form-group">
				<label for="notes" class="form-label">Notas personales</label>
				<textarea
					id="notes"
					name="notes"
					bind:value={notes}
					class="form-input form-textarea"
					rows="4"
					disabled={isLoading}></textarea>
			</div>

			<div class="form-actions">
				<button type="submit" class="btn-submit" disabled={isLoading}>
					{#if isLoading}
						<span class="btn-loading"><span class="spinner"></span>Guardando...</span>
					{:else}
						Guardar cambios
					{/if}
				</button>

				<a href={resolve('/works/[id]', { id: data.work.id })} class="btn btn-secondary btn-cancel">
					Cancelar
				</a>
			</div>
		</form>
	</div>
</main>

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
</style>
