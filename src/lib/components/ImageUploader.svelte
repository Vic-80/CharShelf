<script lang="ts">
	let { onImageSelected }: { onImageSelected?: (file: File | null, dataUrl: string) => void } =
		$props();

	// ============================================
	// STATE
	// ============================================
	let previewUrl = $state<string | null>(null);
	let fileName = $state('');
	let errorMessage = $state('');
	let isLoading = $state(false);

	// ============================================
	// CONSTANTS
	// ============================================
	const MAX_SIZE_MB = 5;
	const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
	const ACCEPT_ATTR = ACCEPTED_TYPES.join(',');

	// ============================================
	// FILE HANDLER
	// ============================================
	function handleFileChange(event: Event) {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];

		if (!file) return;

		errorMessage = '';

		// Validate type
		if (!ACCEPTED_TYPES.includes(file.type)) {
			errorMessage = 'Formato no soportado. Usa JPG, PNG, WEBP o GIF.';
			input.value = '';
			return;
		}

		// Validate size
		const sizeMB = file.size / (1000 * 1000);
		if (sizeMB > MAX_SIZE_MB) {
			errorMessage = `Imagen muy pesada (${sizeMB.toFixed(1)}MB). Máximo ${MAX_SIZE_MB}MB.`;
			input.value = '';
			return;
		}

		isLoading = true;

		// Read file as DataURL (used for preview + canvas processing)
		const reader = new FileReader();

		reader.onload = () => {
			const dataUrl = reader.result as string;
			previewUrl = dataUrl;
			fileName = file.name;
			isLoading = false;
			onImageSelected?.(file, dataUrl);
		};

		reader.onerror = () => {
			errorMessage = 'Error al leer el archivo. Intenta de nuevo.';
			isLoading = false;
		};

		reader.readAsDataURL(file);
	}

	// ============================================
	// CLEAR
	// ============================================
	function clearImage() {
		previewUrl = null;
		fileName = '';
		errorMessage = '';
		onImageSelected?.(null, '');
	}
</script>

<div class="uploader">
	{#if previewUrl}
		<!-- Preview State -->
		<div class="preview-container">
			<img src={previewUrl} alt="Vista previa de la portada" class="preview-image" />
			<div class="preview-info">
				<span class="preview-name">{fileName}</span>
				<button type="button" class="btn-remove" onclick={clearImage}>✕ Quitar</button>
			</div>
		</div>
	{:else}
		<!-- Upload State -->
		<label class="upload-area" for="cover-upload">
			{#if isLoading}
				<span class="upload-loading"><span class="spinner"></span> Leyendo imagen...</span>
			{:else}
				<span class="upload-icon">🖼️</span>
				<span class="upload-text">Subir imagen de portada</span>
				<span class="upload-hint">JPG, PNG, WEBP o GIF · Máx. {MAX_SIZE_MB}MB</span>
			{/if}
		</label>

		<input
			type="file"
			id="cover-upload"
			name="cover-upload"
			accept={ACCEPT_ATTR}
			class="file-input"
			onchange={handleFileChange}
			disabled={isLoading}
		/>
	{/if}

	{#if errorMessage}
		<span class="field-error">{errorMessage}</span>
	{/if}
</div>

<style>
	.uploader {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	/* Hidden file input (we style the label instead) */
	.file-input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		overflow: hidden;
	}

	/* Upload Area */
	.upload-area {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 2rem 1rem;
		border: 2px dashed var(--border);
		border-radius: 8px;
		background: var(--input-bg);
		cursor: pointer;
		transition:
			border-color 0.2s ease,
			background-color 0.2s ease;
		text-align: center;
	}

	.upload-area:hover {
		border-color: var(--text-faint);
		background: var(--surface);
	}

	.upload-icon {
		font-size: 2rem;
		opacity: 0.6;
	}

	.upload-text {
		font-family: var(--font-mono);
		font-size: 0.85rem;
		font-weight: 600;
		color: var(--text);
	}

	.upload-hint {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-faint);
	}

	.upload-loading {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	/* Preview State */
	.preview-container {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.preview-image {
		display: block;
		max-width: 100%;
		max-height: 220px;
		width: auto;
		height: auto;
		object-fit: contain;
		border-radius: 8px;
		border: 1px solid var(--border);
		margin: 0 auto;
	}

	.preview-info {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}

	.preview-name {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.btn-remove {
		padding: 0.3rem 0.7rem;
		background: transparent;
		color: var(--error);
		border: 1px solid var(--error-border);
		border-radius: 6px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		cursor: pointer;
		transition: background-color 0.2s ease;
		flex-shrink: 0;
	}

	.btn-remove:hover {
		background: var(--error-bg);
	}
</style>
