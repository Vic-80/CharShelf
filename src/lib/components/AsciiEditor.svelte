<script lang="ts">
	import { getImageData } from '$lib/utils/asciiCanvas';
	import { imageDataToColoredAscii, CHARSETS } from '$lib/utils/asciiMapper';
	import ImageUploader from '$lib/components/ImageUploader.svelte';
	import AsciiPreview from '$lib/components/AsciiPreview.svelte';
	import type { AsciiMetadata } from '$lib/types/database';
	import { onMount, untrack } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import type { TranslateParams } from '$lib/i18n/types';

	interface Props {
		initialHtml?: string | null;
		initialMetadata?: Partial<AsciiMetadata>;
		onChange: (html: string | null, metadata: AsciiMetadata) => void;
	}

	let { initialHtml = null, initialMetadata = {}, onChange }: Props = $props();

	const DEFAULT_COLUMNS = 70;

	let columns = $state(untrack(() => initialMetadata.columns ?? DEFAULT_COLUMNS));
	let contrast = $state(untrack(() => initialMetadata.contrast ?? 1));
	let charsetName = $state<string>(untrack(() => initialMetadata.charset ?? 'default'));
	let inverted = $state(untrack(() => initialMetadata.inverted ?? false));
	let coverDataUrl = $state('');
	let isProcessing = $state(false);
	let asciiHtml = $state<string | null>(untrack(() => initialHtml));
	let regenTimeout: ReturnType<typeof setTimeout> | null = null;
	let translate = $state<(key: string, params?: TranslateParams) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	function emitChange() {
		onChange(asciiHtml, { columns, charset: charsetName, contrast, inverted });
	}

	async function regenerate() {
		if (!coverDataUrl) return;

		isProcessing = true;

		try {
			const imageData = await getImageData(coverDataUrl, columns);
			const rows = imageDataToColoredAscii(imageData, CHARSETS[charsetName], contrast, inverted);
			asciiHtml = rows.join('\n');
			emitChange();
		} catch (err) {
			console.error('Error processing image:', err);
			asciiHtml = null;
			emitChange();
		} finally {
			isProcessing = false;
		}
	}

	function scheduleRegenerate() {
		if (regenTimeout) clearTimeout(regenTimeout);
		regenTimeout = setTimeout(() => regenerate(), 150);
	}

	async function handleImageSelected(_file: File | null, dataUrl: string) {
		coverDataUrl = dataUrl;
		asciiHtml = null;

		if (!dataUrl) {
			emitChange();
			return;
		}

		await regenerate();
	}
</script>

<div class="ascii-editor">
	<ImageUploader onImageSelected={handleImageSelected} />

	{#if coverDataUrl}
		<div class="ascii-controls">
			<div class="control-group">
				<label for="columns" class="form-label">
					{translate('ascii.controls.columns', { count: columns })}
				</label>
				<input
					type="range"
					id="columns"
					min="30"
					max="100"
					step="1"
					bind:value={columns}
					oninput={scheduleRegenerate}
					class="range-input"
				/>
			</div>

			<div class="control-group">
				<label for="contrast" class="form-label">
					{translate('ascii.controls.contrast', { value: contrast.toFixed(1) })}
				</label>
				<input
					type="range"
					id="contrast"
					min="0.5"
					max="2"
					step="0.1"
					bind:value={contrast}
					oninput={scheduleRegenerate}
					class="range-input"
				/>
			</div>

			<div class="control-group">
				<label for="charset" class="form-label">{translate('ascii.controls.charset')}</label>
				<select
					id="charset"
					bind:value={charsetName}
					onchange={scheduleRegenerate}
					class="form-input"
				>
					{#each Object.keys(CHARSETS) as name (name)}
						<option value={name}>{translate(`ascii.charset.${name}`)}</option>
					{/each}
				</select>
			</div>

			<div class="control-group control-toggle">
				<label class="toggle-label">
					<input
						type="checkbox"
						bind:checked={inverted}
						onchange={scheduleRegenerate}
						class="checkbox-input"
					/>
					<span>{translate('ascii.controls.invertColors')}</span>
				</label>
			</div>
		</div>
	{/if}

	<AsciiPreview html={asciiHtml} {isProcessing} />
</div>

<style>
	.ascii-editor {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.ascii-controls {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-top: 1rem;
		padding: 1rem;
		background: var(--input-bg);
		border: 1px solid var(--border);
		border-radius: 8px;
	}

	.control-group {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.control-toggle {
		flex-direction: row;
	}

	.range-input {
		width: 100%;
		accent-color: var(--accent);
		cursor: pointer;
	}

	.toggle-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text);
	}

	.checkbox-input {
		width: 1rem;
		height: 1rem;
		accent-color: var(--accent);
		cursor: pointer;
	}
</style>
