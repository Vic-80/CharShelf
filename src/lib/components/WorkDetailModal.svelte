<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { locale, t } from '$lib/i18n';
	import type { Locale, TranslateParams } from '$lib/i18n/types';
	import type { WorkType } from '$lib/types/database';

	interface WorkDetail {
		id: string;
		title: string;
		type: WorkType;
		year: number | null;
		synopsis: string | null;
		notes: string | null;
		created_at: string;
		updated_at: string;
	}

	interface Props {
		work: WorkDetail;
		ownerUsername: string | null;
		isOwner?: boolean;
		onClose: () => void;
	}

	let { work, ownerUsername, isOwner = false, onClose }: Props = $props();

	let translate = $state<(key: string, params?: TranslateParams) => string>(get(t));
	let currentLocale = $state<Locale>('en');

	let panel = $state<HTMLElement>();
	let opener = $state<HTMLElement | null>(null);

	onMount(() => {
		const unsubscribeT = t.subscribe((value) => {
			translate = value;
		});

		const unsubscribeLocale = locale.subscribe((value) => {
			currentLocale = value;
		});

		opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		panel?.focus();

		return () => {
			unsubscribeT();
			unsubscribeLocale();
		};
	});

	let typeLabel = $derived(translate(`workType.${work.type}`));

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

	let createdDate = $derived(formatDate(work.created_at, currentLocale));
	let updatedDate = $derived(formatDate(work.updated_at, currentLocale));

	function handleClose() {
		if (opener?.isConnected) {
			opener.focus();
		}
		onClose();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			handleClose();
		}
	}

	function handleBackdropClick(event: MouseEvent) {
		if (event.target === event.currentTarget) {
			handleClose();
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
		aria-label={work.title}
		tabindex="-1"
		bind:this={panel}
	>
		<button
			type="button"
			class="close-button"
			aria-label={translate('common.close')}
			onclick={handleClose}
		>
			✕
		</button>

		<article class="work-card">
			<header class="work-header">
				<span class="work-type">{typeLabel}</span>
				<h2 class="work-title">{work.title}</h2>
				<div class="work-meta">
					{#if work.year}
						<span class="work-year">{work.year}</span>
						<span class="meta-separator">·</span>
					{/if}
					{#if ownerUsername}
						<span class="work-owner">@{ownerUsername}</span>
					{/if}
				</div>
			</header>

			{#if isOwner}
				<div class="owner-actions">
					<a href={resolve('/works/[id]/edit', { id: work.id })} class="btn-edit">
						✎ {translate('workDetail.edit')}
					</a>
				</div>
			{/if}

			{#if work.synopsis}
				<section class="work-section">
					<h3 class="section-title">{translate('workDetail.synopsis')}</h3>
					<p class="section-body">{work.synopsis}</p>
				</section>
			{/if}

			{#if work.notes}
				<section class="work-section">
					<h3 class="section-title">{translate('workDetail.notes')}</h3>
					<p class="section-body notes-body">{work.notes}</p>
				</section>
			{/if}

			<footer class="work-footer">
				<span>{translate('workDetail.addedOn', { date: createdDate })}</span>
				{#if work.updated_at !== work.created_at}
					<span>· {translate('workDetail.updatedOn', { date: updatedDate })}</span>
				{/if}
			</footer>
		</article>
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
		padding: 1rem;
		background: rgba(0, 0, 0, 0.55);
	}

	.modal {
		position: relative;
		width: 100%;
		max-width: 700px;
		max-height: calc(100vh - 2rem);
		overflow-y: auto;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		box-shadow: var(--shadow);
		outline: none;
	}

	.close-button {
		position: absolute;
		top: 0.85rem;
		right: 0.85rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--surface);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 1rem;
		line-height: 1;
		cursor: pointer;
		transition:
			color 0.2s ease,
			border-color 0.2s ease;
		z-index: 1;
	}

	.close-button:hover {
		color: var(--text);
		border-color: var(--text-faint);
	}

	.work-card {
		padding: 2.5rem;
	}

	.work-header {
		margin-bottom: 2rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid var(--border-soft);
	}

	.work-type {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 4px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		margin-bottom: 0.75rem;
	}

	.work-title {
		font-family: var(--font-serif);
		font-size: 2rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--text);
		margin: 0 0 0.5rem;
		line-height: 1.2;
		padding-right: 2.5rem;
	}

	.work-meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.meta-separator {
		color: var(--text-faint);
	}

	.owner-actions {
		display: flex;
		justify-content: flex-end;
		margin-top: -1rem;
		margin-bottom: 1.5rem;
	}

	.btn-edit {
		font-size: 0.75rem;
		padding: 0.4rem 0.9rem;
		border: 1px solid var(--border);
		border-radius: 4px;
		font-family: var(--font-mono);
		color: var(--text-muted);
		text-decoration: none;
		transition:
			color 0.2s ease,
			border-color 0.2s ease;
	}

	.btn-edit:hover {
		color: var(--text);
		border-color: var(--text-faint);
	}

	.work-section {
		margin-bottom: 1.75rem;
	}

	.section-title {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-faint);
		margin: 0 0 0.5rem;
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
		gap: 0.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--border-soft);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		color: var(--text-faint);
	}

	@media (max-width: 640px) {
		.modal-backdrop {
			padding: 0;
			align-items: stretch;
		}

		.modal {
			max-width: none;
			max-height: none;
			width: 100%;
			height: 100%;
			border-radius: 0;
			border: none;
		}

		.work-card {
			padding: 1.5rem;
		}
	}
</style>
