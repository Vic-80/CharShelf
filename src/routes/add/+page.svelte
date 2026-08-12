<script lang="ts">
	import { supabase } from '$lib/supabase';
	import type { WorkCreateInput, WorkType } from '$lib/types/database';
	import { WORK_TYPES } from '$lib/types/database';
	import { validateTitle, validateYear } from '$lib/utils/validation';
	import { getImageData } from '$lib/utils/asciiCanvas';
	import { imageDataToColoredAscii } from '$lib/utils/asciiMapper';
	import ImageUploader from '$lib/components/ImageUploader.svelte';
	import type { PageData } from './$types';

	// SvelteKit route components receive layout data via the `data` prop.
	// The userId comes from +layout.server.ts automatically.
	let { data } = $props<{ data: PageData }>();

	// ============================================
	// FORM STATE
	// ============================================
	let title = $state('');
	let type = $state<WorkType>('movie');
	let synopsis = $state('');
	let notes = $state('');
	let year = $state<number | ''>('');

	// ============================================
	// UI STATE
	// ============================================
	let isLoading = $state(false);
	let errorMessage = $state('');
	let successMessage = $state('');
	let fieldErrors = $state<{
		title?: string;
		type?: string;
		year?: string;
	}>({});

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
	// SUBMIT HANDLER
	// ============================================
	async function handleSubmit(event: Event) {
		event.preventDefault();

		errorMessage = '';
		successMessage = '';

		if (!validateForm()) return;

		isLoading = true;

		try {
			const workData: WorkCreateInput = {
				title: title.trim(),
				type: type,
				synopsis: synopsis.trim() || undefined,
				notes: notes.trim() || undefined,
				year: year === '' ? undefined : Number(year)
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
					errorMessage = 'Ya existe una obra con estos datos';
				} else {
					errorMessage = error.message;
				}
				return;
			}

			successMessage = '¡Obra agregada exitosamente!';
			// Reset form
			title = '';
			type = 'movie';
			synopsis = '';
			notes = '';
			year = '';
			gridInfo = null;
			asciiHtml = null;

			// Navigate to the newly created work's detail page.
			// Full navigation because the id is runtime data.
			setTimeout(() => {
				if (newWork) {
					window.location.href = `/works/${newWork.id}`;
				} else {
					window.location.href = '/';
				}
			}, 1500);
		} catch (err) {
			console.error('Error creating work:', err);
			errorMessage = 'Ocurrió un error inesperado. Intenta de nuevo.';
		} finally {
			isLoading = false;
		}
	}

	// ASCII grid preview state (from hidden canvas)
	const DEFAULT_COLUMNS = 70;
	let gridInfo = $state<{ columns: number; rows: number } | null>(null);
	let isProcessing = $state(false);
	let asciiHtml = $state<string | null>(null);

	async function handleImageSelected(_file: File | null, dataUrl: string) {
		gridInfo = null;
		asciiHtml = null;
		if (!dataUrl) return;

		isProcessing = true;
		try {
			const imageData = await getImageData(dataUrl, DEFAULT_COLUMNS);
			gridInfo = { columns: imageData.width, rows: imageData.height };

			// Colored ASCII: each char carries its original RGB color
			const rows = imageDataToColoredAscii(imageData);
			asciiHtml = rows.join('\n');
		} catch (err) {
			console.error('Error processing image:', err);
			gridInfo = null;
			asciiHtml = null;
		} finally {
			isProcessing = false;
		}
	}
</script>

<svelte:head>
	<title>Agregar obra — PaperShelf</title>
</svelte:head>

<div class="add-work-container">
	<div class="add-work-card">
		<h1 class="page-title">Agregar obra</h1>
		<p class="page-subtitle">Añade una nueva obra a tu biblioteca personal.</p>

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
			<!-- Title Field -->
			<div class="form-group">
				<label for="title" class="form-label">Título *</label>
				<input
					type="text"
					id="title"
					name="title"
					bind:value={title}
					class="form-input"
					class:input-error={fieldErrors.title}
					placeholder="Ej: Blade Runner 2049"
					required
					disabled={isLoading}
				/>
				{#if fieldErrors.title}
					<span class="field-error">{fieldErrors.title}</span>
				{/if}
			</div>

			<!-- Type Field -->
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

			<!-- Year Field -->
			<div class="form-group">
				<label for="year" class="form-label">Año</label>
				<input
					type="number"
					id="year"
					name="year"
					bind:value={year}
					class="form-input"
					class:input-error={fieldErrors.year}
					placeholder="Ej: 2017"
					min="1900"
					max="2100"
					disabled={isLoading}
				/>
				{#if fieldErrors.year}
					<span class="field-error">{fieldErrors.year}</span>
				{/if}
				<span class="field-hint">Opcional. Entre 1900 y 2100.</span>
			</div>

			<!-- Synopsis Field -->
			<div class="form-group">
				<label for="synopsis" class="form-label">Sinopsis</label>
				<textarea
					id="synopsis"
					name="synopsis"
					bind:value={synopsis}
					class="form-input form-textarea"
					placeholder="Breve descripción de la obra..."
					rows="4"
					disabled={isLoading}></textarea>
				<span class="field-hint">Opcional. Describe de qué trata la obra.</span>
			</div>

			<!-- Notes Field -->
			<div class="form-group">
				<label for="notes" class="form-label">Notas personales</label>
				<textarea
					id="notes"
					name="notes"
					bind:value={notes}
					class="form-input form-textarea"
					placeholder="Tus pensamientos, opiniones, recuerdos..."
					rows="4"
					disabled={isLoading}></textarea>
				<span class="field-hint">Opcional. Espacio para tus reflexiones personales.</span>
			</div>

			<!-- Cover Image (ASCII Engine) -->
			<div class="form-group">
				<span class="form-label">Portada (ASCII art)</span>
				<ImageUploader onImageSelected={handleImageSelected} />

				{#if isProcessing}
					<span class="field-hint">Procesando imagen en el canvas…</span>
				{:else if gridInfo}
					<span class="field-hint">
						Portada lista: {gridInfo.columns} × {gridInfo.rows} celdas ASCII.
					</span>
				{:else}
					<span class="field-hint">
						Opcional. La imagen se convierte a ASCII art en tu navegador; nunca se sube al servidor.
					</span>
				{/if}

				{#if asciiHtml}
					<!-- SAFE: asciiHtml is generated entirely by asciiMapper
				     (escaped chars + numeric rgb). No external/user input
				     ever reaches {@html}. -->
					<!-- eslint-disable-next-line svelte/no-at-html-tags -->
					<pre class="ascii-preview" aria-label="Vista previa ASCII a color">{@html asciiHtml}</pre>
				{/if}
			</div>

			<!-- Submit Button -->
			<button type="submit" class="btn-submit" disabled={isLoading}>
				{#if isLoading}
					<span class="btn-loading"><span class="spinner"></span>Guardando...</span>
				{:else}
					Agregar obra
				{/if}
			</button>
		</form>
	</div>
</div>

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

	.ascii-preview {
		margin: 0.5rem 0 0;
		padding: 0.75rem;
		background: #101010; /* terminal dark, independent of theme */
		border: 1px solid var(--border);
		border-radius: 8px;
		font-family: var(--font-mono);
		font-size: 0.45rem;
		line-height: 0.8;
		overflow-x: auto;
		max-height: 280px;
		overflow-y: auto;
		white-space: pre;
	}
</style>
