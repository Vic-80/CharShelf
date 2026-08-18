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
	</header>

	{#if data.works.length > 0}
		<div class="library-toolbar">
			<div class="search-bar">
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
		<!-- existing empty states (owner / visitor) unchanged -->
	{:else if filteredWorks.length === 0}
		<div class="empty-state">
			<div class="empty-icon">🔍</div>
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
		padding: 2rem 1.5rem;
		max-width: 1200px;
		margin: 0 auto;
	}

	.library-header {
		margin-bottom: 2rem;
	}

	.library-title {
		font-family: var(--font-serif);
		font-size: 2rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.5rem;
		letter-spacing: -0.02em;
	}

	.library-subtitle {
		font-family: var(--font-serif);
		font-size: 0.95rem;
		color: var(--text-muted);
		font-style: italic;
		margin: 0;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 50vh;
		text-align: center;
		padding: 2rem;
	}

	.empty-icon {
		font-size: 4rem;
		margin-bottom: 1rem;
		opacity: 0.6;
	}

	.empty-title {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--text);
		margin: 0 0 0.75rem;
	}

	.works-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1.25rem;
	}

	.library-toolbar {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 1rem;
		margin-bottom: 1.5rem;
		align-items: center;
	}

	.search-bar {
		min-width: 220px;
		max-width: 420px;
		grid-column: 1 / 2;
	}

	.sort-control {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		grid-column: 1 / 1;
		grid-row: 2;
		margin: 15px 0 15px 0;
	}

	.sort-select {
		width: auto;
		min-width: 180px;
	}

	@media (max-width: 640px) {
		.works-grid {
			grid-template-columns: 1fr;
		}

		.library-title {
			font-size: 1.5rem;
		}
	}
</style>
