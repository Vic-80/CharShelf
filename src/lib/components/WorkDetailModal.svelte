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
				<div class="header-badges">
					<span class="work-type">{typeLabel}</span>
					{#if work.year}
						<span class="work-year">{work.year}</span>
					{/if}
				</div>

				<h2 class="work-title">{work.title}</h2>

				{#if ownerUsername}
					<p class="work-owner">@{ownerUsername}</p>
				{/if}

				{#if isOwner}
					<div class="owner-actions">
						<a href={resolve('/works/[id]/edit', { id: work.id })} class="btn-edit">
							✎ {translate('workDetail.edit')}
						</a>
					</div>
				{/if}
			</header>

			<div class="work-body">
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
			</div>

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
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(10px);
		animation: backdrop-in 0.22s ease both;
	}

	.modal {
		position: relative;
		width: 100%;
		max-width: 760px;
		max-height: calc(100vh - 3rem);
		overflow-y: auto;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow);
		outline: none;
		animation: modal-in 0.26s ease both;
		scrollbar-width: thin;
		scrollbar-color: var(--border) transparent;
	}

	.modal::-webkit-scrollbar {
		width: 10px;
	}

	.modal::-webkit-scrollbar-track {
		background: transparent;
	}

	.modal::-webkit-scrollbar-thumb {
		background: var(--border);
		border-radius: 999px;
		border: 2px solid var(--surface);
	}

	.modal::-webkit-scrollbar-thumb:hover {
		background: var(--text-faint);
	}

	.close-button {
		position: absolute;
		top: 0.85rem;
		right: 0.85rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.1rem;
		height: 2.1rem;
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
			border-color 0.2s ease,
			background-color 0.2s ease;
		z-index: 2;
	}

	.close-button:hover {
		color: var(--text);
		border-color: color-mix(in srgb, var(--text) 26%, var(--border));
		background: color-mix(in srgb, var(--text) 6%, var(--surface));
	}

	.work-card {
		padding: 2.5rem;
	}

	.work-header {
		margin-bottom: 2rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid var(--border-soft);
	}

	.header-badges {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.85rem;
	}

	.work-type {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.work-year {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-faint);
	}

	.work-title {
		font-family: var(--font-serif);
		font-size: clamp(1.8rem, 4vw, 2.4rem);
		font-weight: 700;
		letter-spacing: -0.025em;
		color: var(--text);
		margin: 0 0 0.5rem;
		line-height: 1.15;
		padding-right: 2.5rem;
	}

	.work-owner {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		margin: 0;
	}

	.owner-actions {
		position: absolute;
		top: 0.85rem;
		left: 0.85rem;
		z-index: 2;
	}

	.btn-edit {
		font-size: 0.75rem;
		padding: 0.45rem 0.95rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		font-family: var(--font-mono);
		color: var(--text-muted);
		text-decoration: none;
		transition:
			color 0.2s ease,
			border-color 0.2s ease,
			background-color 0.2s ease;
	}

	.btn-edit:hover {
		color: var(--text);
		border-color: color-mix(in srgb, var(--text) 26%, var(--border));
		background: color-mix(in srgb, var(--text) 6%, var(--surface));
	}

	.work-body {
		display: grid;
		gap: 1.75rem;
	}

	.work-section {
		margin: 0;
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
			transform: translateY(14px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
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
