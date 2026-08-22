<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import { sanitizeAsciiHtml } from '$lib/utils/sanitizeAscii';

	interface Props {
		html: string | null;
		isProcessing?: boolean;
	}

	let { html, isProcessing = false }: Props = $props();
	let translate = $state<(key: string) => string>(get(t));

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	// Same as in WorkCard: avoid $derived because sanitizeAsciiHtml relies on
	// DOMParser, which does not exist on the server. With $state + $effect the
	// value is assigned after mount, avoiding a hydration mismatch.
	// eslint-disable-next-line svelte/prefer-writable-derived
	let safeHtml = $state<string | null>(null);

	$effect(() => {
		safeHtml = html ? sanitizeAsciiHtml(html) : null;
	});
</script>

{#if isProcessing}
	<div class="ascii-state ascii-state-loading">
		<span class="spinner"></span>
		<span>{translate('ascii.preview.processing')}</span>
	</div>
{:else if html}
	<div class="ascii-frame">
		<header class="ascii-frame-header">
			<span class="ascii-frame-title">{translate('ascii.preview.finalPreview')}</span>
			<span class="ascii-frame-hint">{translate('ascii.preview.savedHint')}</span>
		</header>
		<!-- SANITIZED: html is sanitized with sanitizeAsciiHtml after mount.
			 See src/lib/utils/sanitizeAscii.ts. -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		<pre class="ascii-preview" aria-label={translate('ascii.preview.ariaLabel')}>{@html safeHtml ??
				''}</pre>
	</div>
{/if}

<style>
	.ascii-frame {
		margin-top: 1rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		overflow: hidden;
		background: var(--cover-bg);
	}

	.ascii-frame-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem 0.75rem;
		background: var(--surface);
		border-bottom: 1px solid var(--border);
		font-family: var(--font-mono);
		font-size: 0.7rem;
	}

	.ascii-frame-title {
		color: var(--text);
		font-weight: 600;
	}

	.ascii-frame-hint {
		color: var(--text-muted);
		font-style: italic;
	}

	.ascii-preview {
		margin: 0;
		padding: 0.75rem;
		font-family: var(--font-mono);
		font-size: 0.45rem;
		line-height: 1;
		overflow-x: auto;
		max-height: 320px;
		overflow-y: auto;
		white-space: pre;
		color: var(--text);
	}

	.ascii-state {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 1rem;
		margin-top: 1rem;
		background: var(--input-bg);
		border: 1px solid var(--border);
		border-radius: 8px;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.ascii-state-loading .spinner {
		border-top-color: var(--accent);
	}
</style>
