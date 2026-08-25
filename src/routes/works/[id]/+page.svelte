<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { locale, t } from '$lib/i18n';
	import type { Locale, TranslateParams } from '$lib/i18n/types';
	import type { WorkType } from '$lib/types/database';

	let { data } = $props<{ data: PageData }>();

	let translate = $state<(key: string, params?: TranslateParams) => string>(get(t));
	let currentLocale = $state<Locale>('en');

	onMount(() => {
		const unsubscribeT = t.subscribe((value) => {
			translate = value;
		});

		const unsubscribeLocale = locale.subscribe((value) => {
			currentLocale = value;
		});

		return () => {
			unsubscribeT();
			unsubscribeLocale();
		};
	});

	let typeLabel = $derived(translate(`workType.${data.work.type as WorkType}`));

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

	let createdDate = $derived(formatDate(data.work.created_at, currentLocale));
	let updatedDate = $derived(formatDate(data.work.updated_at, currentLocale));
</script>

<svelte:head>
	<title>{data.work.title} — PaperShelf</title>
</svelte:head>

<main class="work-detail">
	<a href={resolve('/')} class="back-link">← {translate('workDetail.back')}</a>

	<article class="work-card">
		<header class="work-header">
			<span class="work-type">{typeLabel}</span>
			<h1 class="work-title">{data.work.title}</h1>
			<div class="work-meta">
				{#if data.work.year}
					<span class="work-year">{data.work.year}</span>
					<span class="meta-separator">·</span>
				{/if}
				{#if data.work.ownerUsername}
					<span class="work-owner">@{data.work.ownerUsername}</span>
				{/if}
			</div>
		</header>

		{#if data.isOwner}
			<div class="owner-actions">
				<a
					href={resolve('/works/[id]/edit', { id: data.work.id })}
					class="btn btn-secondary btn-edit"
				>
					✎ {translate('workDetail.edit')}
				</a>
			</div>
		{/if}

		{#if data.work.synopsis}
			<section class="work-section">
				<h2 class="section-title">{translate('workDetail.synopsis')}</h2>
				<p class="section-body">{data.work.synopsis}</p>
			</section>
		{/if}

		{#if data.work.notes}
			<section class="work-section">
				<h2 class="section-title">{translate('workDetail.notes')}</h2>
				<p class="section-body notes-body">{data.work.notes}</p>
			</section>
		{/if}

		<footer class="work-footer">
			<span>{translate('workDetail.addedOn', { date: createdDate })}</span>
			{#if data.work.updated_at !== data.work.created_at}
				<span>· {translate('workDetail.updatedOn', { date: updatedDate })}</span>
			{/if}
		</footer>
	</article>
</main>

<style>
	.work-detail {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 2rem 1.5rem;
	}

	.back-link {
		align-self: flex-start;
		max-width: 700px;
		width: 100%;
		font-family: var(--font-body);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		margin-bottom: 1.5rem;
		transition: color 0.3s var(--ease-smooth);
	}

	.back-link:hover {
		color: var(--brand);
	}

	.work-card {
		width: 100%;
		max-width: 700px;
		padding: 2.5rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		box-shadow: var(--shadow);
	}

	.work-header {
		margin-bottom: 2rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid var(--border-soft);
	}

	.work-type {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--brand);
		border-radius: 4px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--brand);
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
		font-family: var(--font-body);
		font-size: 0.95rem;
		line-height: 1.7;
		color: var(--text);
		margin: 0;
		white-space: pre-line;
		font-weight: 300;
	}

	/* Personal notes styled like a handwritten diary entry */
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

	.owner-actions {
		display: flex;
		justify-content: flex-end;
		margin-top: -1rem;
		margin-bottom: 1.5rem;
	}

	.btn-edit {
		font-size: 0.75rem;
		padding: 0.4rem 0.9rem;
	}
</style>
