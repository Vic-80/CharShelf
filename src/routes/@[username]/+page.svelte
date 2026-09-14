<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import WorkDetailModal from '$lib/components/WorkDetailModal.svelte';
	import type { TypeFilterValue } from '$lib/components/TypeFilter.svelte';
	import { applyFilters, sortWorks } from '$lib/utils/search';
	import type { SortKey } from '$lib/utils/search';
	import { t } from '$lib/i18n';
	import ShelfHeader from '$lib/components/shelf/ShelfHeader.svelte';
	import ShelfToolbar from '$lib/components/shelf/ShelfToolbar.svelte';
	import EmptyState from '$lib/components/shelf/EmptyState.svelte';
	import WorksGrid from '$lib/components/shelf/WorksGrid.svelte';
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
		<EmptyState
			icon="▤"
			title={$t(data.isOwner ? 'library.subtitle.empty' : 'library.subtitle.emptyVisitor')}
		>
			{#if data.isOwner}
				<a class="empty-cta" href={resolve('/add')}>{$t('nav.auth.addWork')}</a>
			{/if}
		</EmptyState>
	{:else if filteredWorks.length === 0}
		<EmptyState icon="⌕" title={$t('library.noResults')} />
	{:else}
		<WorksGrid works={visibleWorks} {showFeatured} onOpen={openModal} />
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
</style>
