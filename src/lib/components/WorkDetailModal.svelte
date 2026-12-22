<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { locale, t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n/types';
	import type { WorkType } from '$lib/types/database';
	import { sanitizeAsciiHtml } from '$lib/utils/sanitizeAscii';

	interface WorkDetail {
		id: string;
		title: string;
		type: WorkType;
		year: number | null;
		synopsis: string | null;
		notes: string | null;
		created_at: string;
		updated_at: string;
		ascii_art?: string | null;
	}

	interface Props {
		work: WorkDetail;
		ownerUsername: string | null;
		isOwner?: boolean;
		hasPrev?: boolean;
		hasNext?: boolean;
		currentIndex?: number;
		totalCount?: number;
		onPrev?: () => void;
		onNext?: () => void;
		onClose: () => void;
	}

	let {
		work,
		ownerUsername,
		isOwner = false,
		hasPrev = false,
		hasNext = false,
		currentIndex = 0,
		totalCount = 0,
		onPrev,
		onNext,
		onClose
	}: Props = $props();

	let panel = $state<HTMLElement>();
	let opener = $state<HTMLElement | null>(null);

	// eslint-disable-next-line svelte/prefer-writable-derived
	let safeAsciiArt = $state<string | null>(null);
	let contrastMode = $state(false);
	let copiedAscii = $state(false);
	let copiedLink = $state(false);
	let copyTimeout: ReturnType<typeof setTimeout> | undefined;
	let linkTimeout: ReturnType<typeof setTimeout> | undefined;

	onMount(() => {
		opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		panel?.focus();
	});

	$effect(() => {
		safeAsciiArt = work.ascii_art ? sanitizeAsciiHtml(work.ascii_art) : null;
	});

	$effect(() => {
		return () => {
			if (copyTimeout) clearTimeout(copyTimeout);
			if (linkTimeout) clearTimeout(linkTimeout);
		};
	});

	let typeLabel = $derived($t(`workType.${work.type}`));

	function formatDate(iso: string, localeValue: Locale): string {
		try {
			return new Intl.DateTimeFormat(localeValue, {
				day: 'numeric',
				month: 'long',
				year: 'numeric'
			}).format(new Date(iso));
		} catch {
			return iso;
		}
	}

	let createdDate = $derived(formatDate(work.created_at, $locale));
	let updatedDate = $derived(formatDate(work.updated_at, $locale));

	function handleClose() {
		if (opener?.isConnected) {
			opener.focus();
		}
		onClose();
	}

	function isEditingTarget(target: EventTarget | null): boolean {
		if (!(target instanceof HTMLElement)) return false;
		const tag = target.tagName;
		return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
	}

	function handleTabTrap(event: KeyboardEvent) {
		if (!panel) return;

		const focusableElements = panel.querySelectorAll<HTMLElement>(
			'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
		);

		if (focusableElements.length === 0) {
			event.preventDefault();
			return;
		}

		const first = focusableElements[0];
		const last = focusableElements[focusableElements.length - 1];

		if (event.shiftKey) {
			if (document.activeElement === first || document.activeElement === panel) {
				event.preventDefault();
				last.focus();
			}
		} else {
			if (document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			handleClose();
			return;
		}

		if (event.key === 'ArrowLeft' && hasPrev && onPrev) {
			if (isEditingTarget(event.target)) return;
			event.preventDefault();
			onPrev();
			return;
		}

		if (event.key === 'ArrowRight' && hasNext && onNext) {
			if (isEditingTarget(event.target)) return;
			event.preventDefault();
			onNext();
			return;
		}

		if (event.key === 'Tab') {
			handleTabTrap(event);
		}
	}

	function handleBackdropClick(event: MouseEvent) {
		if (event.target === event.currentTarget) {
			handleClose();
		}
	}

	function toggleContrast() {
		contrastMode = !contrastMode;
	}

	function getPlainText(htmlOrText: string): string {
		if (typeof document === 'undefined') return htmlOrText;
		const temp = document.createElement('div');
		temp.innerHTML = htmlOrText;
		return temp.textContent || temp.innerText || '';
	}

	async function copyAscii() {
		if (!work.ascii_art) return;
		try {
			const text = getPlainText(work.ascii_art);
			await navigator.clipboard.writeText(text);
			copiedAscii = true;
			if (copyTimeout) clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => {
				copiedAscii = false;
			}, 2000);
		} catch {
			// Clipboard API no disponible o permiso denegado
		}
	}

	async function copyShareLink() {
		if (typeof window === 'undefined') return;
		try {
			const url = new URL(window.location.href);
			url.searchParams.set('work', work.id);
			await navigator.clipboard.writeText(url.toString());
			copiedLink = true;
			if (linkTimeout) clearTimeout(linkTimeout);
			linkTimeout = setTimeout(() => {
				copiedLink = false;
			}, 2000);
		} catch {
			// Clipboard API no disponible o permiso denegado
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" onclick={handleBackdropClick}>
	<div
		class="modal"
		role="dialog"
		aria-modal="true"
		aria-labelledby="modal-work-title"
		tabindex="-1"
		bind:this={panel}
	>
		<header class="modal-top-bar">
			<div class="gallery-controls">
				{#if totalCount > 1}
					<button
						type="button"
						class="btn-gallery-nav"
						disabled={!hasPrev}
						onclick={onPrev}
						aria-label="Obra anterior"
						title="Obra anterior (←)"
					>
						<span aria-hidden="true">←</span>
					</button>
					<span class="gallery-counter">
						{currentIndex + 1} / {totalCount}
					</span>
					<button
						type="button"
						class="btn-gallery-nav"
						disabled={!hasNext}
						onclick={onNext}
						aria-label="Obra siguiente"
						title="Obra siguiente (→)"
					>
						<span aria-hidden="true">→</span>
					</button>
				{/if}
			</div>

			<div class="top-actions">
				<button
					type="button"
					class="btn-share"
					class:action-success={copiedLink}
					onclick={copyShareLink}
					aria-label="Copiar enlace directo"
					title="Copiar enlace a esta obra"
				>
					{#if copiedLink}
						<span>✓ Enlace copiado</span>
					{:else}
						<span>🔗 Compartir</span>
					{/if}
				</button>

				<button
					type="button"
					class="close-button"
					aria-label={$t('common.close')}
					onclick={handleClose}
				>
					✕
				</button>
			</div>
		</header>

		<div class="modal-split">
			<section class="ascii-pane" class:contrast-mode={contrastMode}>
				<div class="ascii-toolbar">
					<span class="ascii-badge">ASCII</span>
					<div class="ascii-actions">
						{#if work.ascii_art}
							<button
								type="button"
								class="btn-pane-action"
								onclick={toggleContrast}
								title="Alternar contraste"
								aria-label="Alternar contraste"
							>
								<span aria-hidden="true">◐</span>
							</button>
							<button
								type="button"
								class="btn-pane-action"
								class:action-success={copiedAscii}
								onclick={copyAscii}
								aria-label="Copiar arte ASCII en texto plano"
							>
								{#if copiedAscii}
									<span>✓ Copiado</span>
								{:else}
									<span>📋 Copiar</span>
								{/if}
							</button>
						{/if}
					</div>
				</div>

				<div class="ascii-viewport">
					{#if work.ascii_art}
						<!-- SANITIZED: ascii_art se sanitiza tras el montaje con sanitizeAsciiHtml -->
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						<pre class="ascii-content">{@html safeAsciiArt ?? ''}</pre>
					{:else}
						<div class="ascii-fallback">
							<span class="fallback-initial">{work.title.slice(0, 1)}</span>
							<span class="fallback-label">Sin arte ASCII</span>
						</div>
					{/if}
				</div>
			</section>

			<article class="details-pane">
				<header class="work-header">
					<div class="header-badges">
						<span class="work-type">{typeLabel}</span>
						{#if work.year}
							<span class="work-year">{work.year}</span>
						{/if}
					</div>

					<h2 id="modal-work-title" class="work-title">{work.title}</h2>

					{#if ownerUsername}
						<p class="work-owner">@{ownerUsername}</p>
					{/if}
				</header>

				<div class="work-body">
					{#if work.synopsis}
						<section class="work-section">
							<h3 class="section-title">{$t('workDetail.synopsis')}</h3>
							<p class="section-body">{work.synopsis}</p>
						</section>
					{/if}

					{#if work.notes}
						<section class="work-section">
							<h3 class="section-title">{$t('workDetail.notes')}</h3>
							<p class="section-body notes-body">{work.notes}</p>
						</section>
					{/if}
				</div>

				<footer class="work-footer">
					<div class="footer-meta">
						<span>{$t('workDetail.addedOn', { date: createdDate })}</span>
						{#if work.updated_at !== work.created_at}
							<span>· {$t('workDetail.updatedOn', { date: updatedDate })}</span>
						{/if}
					</div>
					{#if isOwner}
						<div class="owner-actions">
							<a href={resolve('/works/[id]/edit', { id: work.id })} class="btn-edit">
								✎ {$t('workDetail.edit')}
							</a>
						</div>
					{/if}
				</footer>
			</article>
		</div>
	</div>
</div>

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		background: rgba(0, 0, 0, 0.65);
		backdrop-filter: blur(10px);
		animation: backdrop-in 0.22s ease both;
	}

	.modal {
		position: relative;
		width: 100%;
		max-width: 1060px;
		max-height: calc(100vh - 3rem);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow);
		outline: none;
		animation: modal-in 0.26s ease both;
	}

	.modal-top-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.65rem 1.25rem;
		background: var(--surface);
		border-bottom: 1px solid var(--border);
		min-height: 48px;
		flex-shrink: 0;
		z-index: 10;
	}

	.gallery-controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.btn-gallery-nav {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.9rem;
		height: 1.9rem;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--surface);
		color: var(--text);
		font-family: var(--font-mono);
		font-size: 0.85rem;
		cursor: pointer;
		transition: all 0.2s var(--ease-smooth);
	}

	.btn-gallery-nav:hover:not(:disabled) {
		border-color: var(--brand);
		color: var(--brand);
		background: var(--brand-soft);
	}

	.btn-gallery-nav:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}

	.gallery-counter {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--text-muted);
		letter-spacing: 0.05em;
		padding: 0 0.25rem;
	}

	.top-actions {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.btn-share {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.35rem 0.65rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--surface);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		cursor: pointer;
		transition: all 0.2s var(--ease-smooth);
	}

	.btn-share:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}

	.btn-share.action-success {
		color: var(--success-text);
		border-color: var(--success-border);
		background: var(--success-bg);
	}

	.close-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.9rem;
		height: 1.9rem;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--surface);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.9rem;
		line-height: 1;
		cursor: pointer;
		transition: all 0.2s var(--ease-smooth);
	}

	.close-button:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}

	.modal-split {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
		flex: 1;
		min-height: 0;
		max-height: calc(100vh - 6rem);
	}

	.ascii-pane {
		display: flex;
		flex-direction: column;
		background: var(--cover-bg);
		border-right: 1px solid var(--border);
		min-height: 420px;
		overflow: hidden;
		transition: background-color 0.3s var(--ease-smooth);
	}

	.ascii-pane.contrast-mode {
		background: #0d0d0d;
	}

	.ascii-pane.contrast-mode .ascii-toolbar {
		background: #141414;
		border-bottom-color: rgba(255, 255, 255, 0.1);
	}

	.ascii-pane.contrast-mode .ascii-badge {
		color: #e0e0e0;
	}

	.ascii-pane.contrast-mode .ascii-content {
		color: #f5f5f5;
	}

	.ascii-toolbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.65rem 1rem;
		background: var(--surface);
		border-bottom: 1px solid var(--border);
		font-family: var(--font-mono);
		font-size: 0.72rem;
	}

	.ascii-badge {
		font-weight: 600;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.ascii-actions {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.btn-pane-action {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-sm);
		background: var(--surface);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		cursor: pointer;
		transition: all 0.2s var(--ease-smooth);
	}

	.btn-pane-action:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}

	.btn-pane-action.action-success {
		color: var(--success-text);
		border-color: var(--success-border);
		background: var(--success-bg);
	}

	.ascii-viewport {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		overflow: auto;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	.ascii-content {
		margin: 0;
		font-family: var(--font-mono);
		font-size: clamp(0.35rem, 0.8vw, 0.52rem);
		line-height: 1;
		white-space: pre;
		color: var(--text);
		font-variant-ligatures: none;
		font-feature-settings:
			'liga' 0,
			'calt' 0;
	}

	.ascii-fallback {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		color: var(--text-faint);
	}

	.fallback-initial {
		font-family: var(--font-serif);
		font-size: 4rem;
		font-weight: 700;
		line-height: 1;
	}

	.fallback-label {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.details-pane {
		display: flex;
		flex-direction: column;
		padding: 2.5rem 2.25rem 2rem;
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	.work-header {
		margin-bottom: 1.75rem;
		padding-bottom: 1.25rem;
		border-bottom: 1px solid var(--border-soft);
	}

	.header-badges {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.work-type {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--brand);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--brand);
	}

	.work-year {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-faint);
	}

	.work-title {
		font-family: var(--font-serif);
		font-size: clamp(1.6rem, 3.2vw, 2.2rem);
		font-weight: 700;
		letter-spacing: -0.025em;
		color: var(--text);
		margin: 0 0 0.5rem;
		line-height: 1.15;
		padding-right: 1.5rem;
	}

	.work-owner {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		margin: 0;
	}

	.work-body {
		display: grid;
		gap: 1.5rem;
		margin-bottom: auto;
	}

	.work-section {
		margin: 0;
	}

	.section-title {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-faint);
		margin: 0 0 0.4rem;
	}

	.section-body {
		font-family: var(--font-serif);
		font-size: 0.95rem;
		line-height: 1.7;
		color: var(--text);
		margin: 0;
		white-space: pre-line;
	}

	.notes-body {
		font-style: italic;
		color: var(--text-muted);
		border-left: 2px solid var(--border);
		padding-left: 1rem;
	}

	.work-footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-top: 1.5rem;
		margin-top: 2rem;
		border-top: 1px solid var(--border-soft);
	}

	.footer-meta {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--text-faint);
	}

	.btn-edit {
		font-size: 0.75rem;
		padding: 0.4rem 0.85rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		color: var(--text-muted);
		text-decoration: none;
		transition: all 0.3s var(--ease-smooth);
	}

	.btn-edit:hover {
		color: var(--brand);
		border-color: var(--brand);
		background: var(--brand-soft);
	}

	@keyframes backdrop-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes modal-in {
		from {
			opacity: 0;
			transform: translateY(12px) scale(0.985);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@media (max-width: 840px) {
		.modal {
			max-height: calc(100vh - 2rem);
			overflow-y: auto;
		}

		.modal-split {
			grid-template-columns: 1fr;
			max-height: none;
		}

		.ascii-pane {
			border-right: none;
			border-bottom: 1px solid var(--border);
			min-height: 260px;
			max-height: 380px;
		}

		.details-pane {
			padding: 1.75rem 1.5rem 1.5rem;
		}
	}

	@media (max-width: 640px) {
		.modal-backdrop {
			padding: 0;
		}

		.modal {
			border-radius: 0;
			border: none;
			max-height: 100vh;
			height: 100%;
		}
	}
</style>
