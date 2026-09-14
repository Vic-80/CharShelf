<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import WorkCard from '$lib/components/WorkCard.svelte';
	import WorkDetailModal from '$lib/components/WorkDetailModal.svelte';
	import type { TypeFilterValue } from '$lib/components/TypeFilter.svelte';
	import { applyFilters, sortWorks } from '$lib/utils/search';
	import type { SortKey } from '$lib/utils/search';
	import { t } from '$lib/i18n';
	import ShelfHeader from '$lib/components/shelf/ShelfHeader.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';

	let searchQuery = $state('');
	let typeFilter = $state<TypeFilterValue>('all');
	let sortKey = $state<SortKey>('added');

	let { data } = $props<{ data: PageData }>();

	let filteredWorks = $derived(applyFilters(data.works, { query: searchQuery, type: typeFilter }));
	let visibleWorks = $derived(sortWorks(filteredWorks, sortKey));
	let isFiltering = $derived(searchQuery.trim() !== '' || typeFilter !== 'all');
	let showFeatured = $derived(!isFiltering && visibleWorks.length > 1);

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

	let activeWorkId = $derived(page.url.searchParams.get('work'));
	let activeWork = $derived(
		activeWorkId
			? (data.works.find((work: { id: string }) => work.id === activeWorkId) ?? null)
			: null
	);

	function handleSortChange(event: Event) {
		sortKey = (event.currentTarget as HTMLSelectElement).value as SortKey;
	}

	function clearSearch() {
		searchQuery = '';
	}

	function openModal(id: string) {
		const url = new URL(page.url);
		url.searchParams.set('work', id);
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(url, { keepFocus: true, noScroll: true });
	}

	function closeModal() {
		goto(resolve('/@[username]', { username: data.profile.username }), {
			replaceState: true,
			noScroll: true
		});
	}
</script>

<svelte:head>
	<title>@{data.profile.username} — CharShelf</title>
</svelte:head>

<main class="shelf">
	<ShelfHeader
		bind:typeFilter
		username={data.profile.username}
		worksCount={data.works.length}
		filteredCount={filteredWorks.length}
		{stats}
		{isFiltering}
		isOwner={data.isOwner}
	/>

	{#if data.works.length > 0}
		<div class="shelf-toolbar">
			<div class="search-bar">
				<span class="search-icon" aria-hidden="true">⌕</span>
				<input
					type="search"
					class="search-input"
					placeholder={$t('library.searchPlaceholder')}
					bind:value={searchQuery}
					aria-label={$t('library.searchAriaLabel')}
				/>
				{#if searchQuery !== ''}
					<button
						type="button"
						class="search-clear"
						onclick={clearSearch}
						aria-label={$t('library.searchClear')}
					>
						<span aria-hidden="true">×</span>
					</button>
				{/if}
			</div>

			<div class="sort-control">
				<label for="sort" class="form-label">{$t('library.sortLabel')}</label>
				<select id="sort" class="sort-select" value={sortKey} onchange={handleSortChange}>
					<option value="added">{$t('library.sort.added')}</option>
					<option value="updated">{$t('library.sort.updated')}</option>
					<option value="title">{$t('library.sort.title')}</option>
					<option value="year">{$t('library.sort.year')}</option>
				</select>
			</div>
		</div>
	{/if}

	{#if data.works.length === 0}
		<div class="empty-state">
			<div class="empty-icon" aria-hidden="true">▤</div>
			<h2 class="empty-title">
				{$t(data.isOwner ? 'library.subtitle.empty' : 'library.subtitle.emptyVisitor')}
			</h2>
			{#if data.isOwner}
				<a class="empty-cta" href={resolve('/add')}>{$t('nav.auth.addWork')}</a>
			{/if}
		</div>
	{:else if filteredWorks.length === 0}
		<div class="empty-state">
			<div class="empty-icon" aria-hidden="true">⌕</div>
			<h2 class="empty-title">{$t('library.noResults')}</h2>
		</div>
	{:else}
		<div class="shelf-grid">
			{#each visibleWorks as work, i (work.id)}
				<div class="shelf-cell" class:featured={showFeatured && i === 0}>
					<WorkCard {work} onOpen={openModal} />
				</div>
			{/each}
		</div>
	{/if}
</main>

<SiteFooter variant="profile" username={data.profile.username} isOwner={data.isOwner} />

{#if activeWork}
	<WorkDetailModal
		work={activeWork}
		ownerUsername={data.profile.username}
		isOwner={data.isOwner}
		onClose={closeModal}
	/>
{/if}

<style>
	.shelf {
		min-height: 100vh;
		max-width: 1200px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem 5rem;
	}

	.shelf-toolbar {
		display: flex;
		align-items: flex-end;
		flex-wrap: wrap;
		gap: 1rem;
		padding-bottom: 1.25rem;
		margin-bottom: 1.75rem;
		border-bottom: 1px solid var(--border);
	}

	.search-bar {
		flex: 1 1 280px;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0 0.75rem;
		border: 1px solid var(--border);
		background: var(--input-bg);
		transition: all 0.3s var(--ease-smooth);
	}

	.search-bar:focus-within {
		border-color: var(--brand);
		background: var(--surface);
		box-shadow: 0 0 0 3px var(--focus-ring);
	}

	.search-icon {
		font-family: var(--font-serif);
		font-size: 1.25rem;
		line-height: 1;
		color: var(--text-faint);
	}

	.search-input {
		flex: 1;
		padding: 0.65rem 0;
		border: none;
		background: transparent;
		font-family: var(--font-body);
		font-size: 0.95rem;
		color: var(--text);
		outline: none;
	}

	.search-input::placeholder {
		color: var(--text-faint);
		font-style: italic;
	}
	.search-clear {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border: none;
		background: transparent;
		color: var(--text-faint);
		font-family: var(--font-mono);
		font-size: 1rem;
		line-height: 1;
		cursor: pointer;
		border-radius: var(--radius-sm);
		transition: all 0.2s var(--ease-smooth);
	}

	.search-clear:hover {
		color: var(--brand);
		background: var(--brand-soft);
	}

	.sort-control {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.sort-select {
		padding: 0.55rem 0.75rem;
		border: 1px solid var(--border);
		background: var(--surface);
		font-family: var(--font-body);
		font-size: 0.8rem;
		color: var(--text);
		border-radius: var(--radius-sm);
		transition: border-color 0.3s var(--ease-smooth);
	}

	.sort-select:focus {
		border-color: var(--brand);
		outline: none;
	}

	.shelf-grid {
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		gap: 1.25rem;
		align-items: start;
	}

	.shelf-cell {
		grid-column: span 4;
		display: flex;
	}

	.shelf-cell.featured {
		grid-column: span 8;
	}

	.shelf-cell :global(.work-card) {
		width: 100%;
	}

	.shelf-cell.featured :global(.card-cover) {
		min-height: 340px;
	}

	.shelf-cell.featured :global(.card-title) {
		font-size: 1.65rem;
	}

	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
		padding: 3rem 2rem;
		border: 1px dashed var(--border);
		background: var(--surface);
	}

	.empty-icon {
		font-family: var(--font-serif);
		font-size: 2.5rem;
		line-height: 1;
		color: var(--brand);
	}

	.empty-title {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		font-weight: 600;
		margin: 0;
		color: var(--text);
	}

	.empty-cta {
		display: inline-flex;
		align-items: center;
		padding: 0.6rem 1.2rem;
		background: var(--brand);
		color: var(--bg);
		border-radius: var(--radius-sm);
		font-family: var(--font-body);
		font-size: 0.8rem;
		font-weight: 500;
		text-decoration: none;
		transition: all 0.3s var(--ease-smooth);
	}

	.empty-cta:hover {
		background: var(--brand-hover);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(176, 138, 75, 0.25);
	}

	@media (max-width: 960px) {
		.shelf-cell {
			grid-column: span 6;
		}

		.shelf-cell.featured {
			grid-column: span 12;
		}

		.shelf-cell.featured :global(.card-cover) {
			min-height: 260px;
		}
	}

	@media (max-width: 600px) {
		.shelf-cell,
		.shelf-cell.featured {
			grid-column: span 12;
		}

		.shelf-cell.featured :global(.card-cover) {
			min-height: 220px;
		}
	}
</style>
