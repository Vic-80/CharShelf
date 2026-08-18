<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import WorkCard from '$lib/components/WorkCard.svelte';
	import WorkDetailModal from '$lib/components/WorkDetailModal.svelte';
	import TypeFilter from '$lib/components/TypeFilter.svelte';
	import type { TypeFilterValue } from '$lib/components/TypeFilter.svelte';
	import { applyFilters, sortWorks } from '$lib/utils/search';
	import type { SortKey } from '$lib/utils/search';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { t } from '$lib/i18n';
	import type { TranslateParams } from '$lib/i18n/types';

	let searchQuery = $state('');
	let typeFilter = $state<TypeFilterValue>('all');
	let sortKey = $state<SortKey>('added');
	let translate = $state<(key: string, params?: TranslateParams) => string>(get(t));

	let { data } = $props<{ data: PageData }>();

	let filteredWorks = $derived(applyFilters(data.works, { query: searchQuery, type: typeFilter }));
	let visibleWorks = $derived(sortWorks(filteredWorks, sortKey));
	let isFiltering = $derived(searchQuery.trim() !== '' || typeFilter !== 'all');

	// Type counts for the profile stats row.
	let stats = $derived.by(() => {
		const counts = { movie: 0, series: 0, anime: 0, game: 0, book: 0 };

		for (const work of data.works) {
			switch (work.type) {
				case 'movie':
					counts.movie += 1;
					break;
				case 'series':
					counts.series += 1;
					break;
				case 'anime':
					counts.anime += 1;
					break;
				case 'game':
					counts.game += 1;
					break;
				case 'book':
					counts.book += 1;
					break;
			}
		}

		return counts;
	});

	// Modal state driven by the URL: /@username?work=<id>
	// Deep-linking here opens the modal automatically, and the browser
	// back button closes it without leaving the library.
	let activeWorkId = $derived(page.url.searchParams.get('work'));
	let activeWork = $derived(
		activeWorkId
			? (data.works.find((work: { id: string }) => work.id === activeWorkId) ?? null)
			: null
	);

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	function handleSortChange(event: Event) {
		sortKey = (event.currentTarget as HTMLSelectElement).value as SortKey;
	}

	function openModal(id: string) {
		const url = new URL(page.url);
		url.searchParams.set('work', id);
		// `goto` accepts a URL object; the lint rule requires `resolve()` only
		// for plain strings.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(url, { keepFocus: true });
	}

	function closeModal() {
		// replaceState: closing the modal must not add a history entry.
		goto(resolve('/@[username]', { username: data.profile.username }), {
			replaceState: true
		});
	}
</script>

<svelte:head>
	<title>@{data.profile.username} — PaperShelf</title>
</svelte:head>

<main class="library">
	<header class="library-header">
		<h1 class="library-title">@{data.profile.username}</h1>
		<p class="library-subtitle">
			{#if isFiltering}
				{#if filteredWorks.length === 1}
					{translate('library.subtitle.filteredOne', {
						visible: filteredWorks.length,
						total: data.works.length
					})}
				{:else}
					{translate('library.subtitle.filteredOther', {
						visible: filteredWorks.length,
						total: data.works.length
					})}
				{/if}
			{:else if data.works.length === 0}
				{translate('library.subtitle.empty')}
			{:else if data.works.length === 1}
				{translate('library.subtitle.one', { count: data.works.length })}
			{:else}
				{translate('library.subtitle.other', { count: data.works.length })}
			{/if}
		</p>

		{#if data.works.length > 0}
			<div class="library-stats" aria-label="Library composition">
				<span class="stat-chip">
					<strong>{stats.movie}</strong>
					{translate('workType.movie')}
				</span>
				<span class="stat-chip">
					<strong>{stats.series}</strong>
					{translate('workType.series')}
				</span>
				<span class="stat-chip">
					<strong>{stats.anime}</strong>
					{translate('workType.anime')}
				</span>
				<span class="stat-chip">
					<strong>{stats.game}</strong>
					{translate('workType.game')}
				</span>
				<span class="stat-chip">
					<strong>{stats.book}</strong>
					{translate('workType.book')}
				</span>
			</div>
		{/if}
	</header>

	{#if data.works.length > 0}
		<div class="library-toolbar">
			<div class="search-bar">
				<span class="search-icon" aria-hidden="true">⌕</span>
				<input
					type="search"
					class="form-input search-input"
					placeholder={translate('library.searchPlaceholder')}
					bind:value={searchQuery}
					aria-label={translate('library.searchAriaLabel')}
				/>
			</div>

			<TypeFilter bind:value={typeFilter} />

			<div class="sort-control">
				<label for="sort" class="form-label">{translate('library.sortLabel')}</label>
				<select
					id="sort"
					class="form-input sort-select"
					value={sortKey}
					onchange={handleSortChange}
				>
					<option value="added">{translate('library.sort.added')}</option>
					<option value="updated">{translate('library.sort.updated')}</option>
					<option value="title">{translate('library.sort.title')}</option>
					<option value="year">{translate('library.sort.year')}</option>
				</select>
			</div>
		</div>
	{/if}

	{#if data.works.length === 0}
		<div class="empty-state">
			<div class="empty-icon" aria-hidden="true">📚</div>
			<h2 class="empty-title">{translate('library.subtitle.empty')}</h2>
		</div>
	{:else if filteredWorks.length === 0}
		<div class="empty-state">
			<div class="empty-icon" aria-hidden="true">🔍</div>
			<h2 class="empty-title">{translate('library.noResults')}</h2>
		</div>
	{:else}
		<div class="works-grid">
			{#each visibleWorks as work (work.id)}
				<WorkCard {work} onOpen={openModal} />
			{/each}
		</div>
	{/if}
</main>

{#if activeWork}
	<WorkDetailModal
		work={activeWork}
		ownerUsername={data.profile.username}
		isOwner={data.isOwner}
		onClose={closeModal}
	/>
{/if}

<style>
	.library {
		min-height: 100vh;
		padding: 2.5rem 1.5rem;
		max-width: 1200px;
		margin: 0 auto;
	}

	.library-header {
		margin-bottom: 2rem;
	}

	.library-title {
		font-family: var(--font-serif);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.5rem;
		letter-spacing: -0.03em;
		line-height: 1.05;
	}

	.library-subtitle {
		font-family: var(--font-serif);
		font-size: 0.95rem;
		color: var(--text-muted);
		font-style: italic;
		margin: 0 0 1.25rem;
	}

	.library-stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.stat-chip {
		display: inline-flex;
		align-items: baseline;
		gap: 0.35rem;
		padding: 0.35rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: var(--radius-full);
		background: var(--surface);
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		font-weight: 500;
		transition:
			border-color 0.2s ease,
			color 0.2s ease;
	}

	.stat-chip strong {
		color: var(--text);
		font-weight: 700;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 45vh;
		text-align: center;
		padding: 2rem;
		background: var(--surface);
		border: 1px dashed var(--border);
		border-radius: var(--radius-lg);
	}

	.empty-icon {
		font-size: 3.5rem;
		margin-bottom: 1rem;
		opacity: 0.6;
	}

	.empty-title {
		font-family: var(--font-serif);
		font-size: 1.4rem;
		font-weight: 700;
		color: var(--text);
		margin: 0;
	}

	.works-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 1.25rem;
	}

	.library-toolbar {
		display: grid;
		grid-template-columns: minmax(220px, 1fr) auto auto;
		gap: 1rem;
		align-items: end;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		padding: 1.25rem;
		margin-bottom: 1.5rem;
		box-shadow: var(--shadow);
	}

	.search-bar {
		position: relative;
		display: flex;
		align-items: center;
	}

	.search-icon {
		position: absolute;
		left: 0.9rem;
		top: 50%;
		transform: translateY(-50%);
		color: var(--text-faint);
		font-size: 1.25rem;
		pointer-events: none;
		line-height: 1;
	}

	.search-input {
		padding-left: 2.6rem;
	}

	.sort-control {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.sort-select {
		width: auto;
		min-width: 190px;
		appearance: none;
		background-image:
			linear-gradient(45deg, transparent 50%, var(--text-muted) 50%),
			linear-gradient(135deg, var(--text-muted) 50%, transparent 50%);
		background-position:
			calc(100% - 18px) 50%,
			calc(100% - 12px) 50%;
		background-size:
			6px 6px,
			6px 6px;
		background-repeat: no-repeat;
		padding-right: 2.4rem;
	}

	@media (max-width: 900px) {
		.library-toolbar {
			grid-template-columns: 1fr;
			align-items: stretch;
		}

		.search-bar,
		.sort-control {
			width: 100%;
		}

		.sort-select {
			width: 100%;
			min-width: 0;
		}
	}

	@media (max-width: 640px) {
		.library {
			padding: 1.5rem 1rem;
		}

		.works-grid {
			grid-template-columns: 1fr;
		}

		.library-title {
			font-size: 1.8rem;
		}
	}
</style>
