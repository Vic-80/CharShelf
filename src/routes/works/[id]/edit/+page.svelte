<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import type { WorkType } from '$lib/types/database';
	import { WORK_TYPES } from '$lib/types/database';
	import { validateTitle, validateYear } from '$lib/utils/validation';
	import AsciiEditor from '$lib/components/AsciiEditor.svelte';
	import type { AsciiMetadata } from '$lib/types/database';

	let { data } = $props<{ data: PageData }>();

	// ============================================
	// PREFILLED FORM STATE
	// (Captures initial values; intentional for edit forms)
	// ============================================
	let title = $state(data.work.title);
	let type = $state<WorkType>(data.work.type);
	let year = $state<number | ''>(data.work.year ?? '');
	let synopsis = $state(data.work.synopsis ?? '');
	let notes = $state(data.work.notes ?? '');
	// ASCII state (initialized from the saved work)
	let asciiHtml = $state<string | null>(data.work.ascii_art);
	let asciiMeta = $state<AsciiMetadata | null>(data.work.ascii_metadata);

	// ============================================
	// UI STATE
	// ============================================
	let isLoading = $state(false);
	let errorMessage = $state('');
	let successMessage = $state('');
	let showDeleteModal = $state(false);
	let isDeleting = $state(false);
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
					notes: notes.trim() || null,
					ascii_art: asciiHtml,
					ascii_metadata: asciiMeta
				})
				.eq('id', data.work.id);

			if (error) {
				errorMessage = error.message;
				return;
			}

			successMessage = '¡Cambios guardados!';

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

	function handleAsciiChange(html: string | null, metadata: AsciiMetadata) {
		asciiHtml = html;
		asciiMeta = metadata;
	}

	// ============================================
	// DELETE HANDLER
	// ============================================
	async function handleDelete() {
		isDeleting = true;
		errorMessage = '';

		try {
			const { error } = await supabase.from('works').delete().eq('id', data.work.id);

			if (error) {
				errorMessage = error.message;
				showDeleteModal = false;
				return;
			}

			// Redirect to home (user's library will be at /@username in Issue #23)
			window.location.href = '/';
		} catch (err) {
			console.error('Error deleting work:', err);
			errorMessage = 'Ocurrió un error al eliminar la obra.';
			showDeleteModal = false;
		} finally {
			isDeleting = false;
		}
	}

	function openDeleteModal() {
		showDeleteModal = true;
	}

	function closeDeleteModal() {
		showDeleteModal = false;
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

			<!-- ASCII Art (Edit) -->
			<div class="form-group">
				<span class="form-label">Portada (ASCII art)</span>
				<AsciiEditor
					initialHtml={data.work.ascii_art}
					initialMetadata={data.work.ascii_metadata ?? {}}
					onChange={handleAsciiChange}
				/>
				<span class="field-hint">
					Para regenerar el ASCII, vuelve a subir la imagen. Los parámetros se precargan de tu
					última configuración.
				</span>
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

		<!-- Delete Section -->
		<div class="delete-section">
			<button type="button" class="btn-delete" onclick={openDeleteModal} disabled={isLoading}>
				🗑️ Eliminar esta obra
			</button>
		</div>
	</div>
</main>

<!-- Delete Confirmation Modal -->
{#if showDeleteModal}
	<div class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
		<div class="modal-content">
			<h2 id="delete-modal-title" class="modal-title">¿Eliminar esta obra?</h2>
			<p class="modal-text">
				Estás a punto de eliminar <strong>"{data.work.title}"</strong>. Esta acción no se puede
				deshacer.
			</p>

			<div class="modal-actions">
				<button
					type="button"
					class="btn btn-secondary"
					onclick={closeDeleteModal}
					disabled={isDeleting}
				>
					Cancelar
				</button>
				<button type="button" class="btn btn-danger" onclick={handleDelete} disabled={isDeleting}>
					{#if isDeleting}
						<span class="btn-loading"><span class="spinner"></span>Eliminando...</span>
					{:else}
						Sí, eliminar
					{/if}
				</button>
			</div>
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

	/* Delete Section */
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
		font-family: var(--font-mono);
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.btn-delete:hover:not(:disabled) {
		background: var(--error-bg);
		border-color: var(--error);
	}

	.btn-delete:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	/* Modal */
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
		font-family: var(--font-serif);
		font-size: 0.95rem;
		line-height: 1.6;
		color: var(--text);
		margin: 0 0 1.5rem;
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

	/* Dark mode modal */
	@media (prefers-color-scheme: dark) {
		.modal-overlay {
			background: rgba(0, 0, 0, 0.7);
		}
	}
</style>
