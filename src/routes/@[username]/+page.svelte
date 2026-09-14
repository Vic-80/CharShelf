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
	import ShelfToolbar from '$lib/components/shelf/ShelfToolbar.svelte';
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
		<ShelfToolbar bind:searchQuery bind:sortKey />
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
