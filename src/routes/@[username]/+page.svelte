<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types';
	import { t } from '$lib/i18n';
	import { ShelfFilters } from '$lib/shelf/filters.svelte';
	import WorkDetailModal from '$lib/components/WorkDetailModal.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import ShelfHeader from '$lib/components/shelf/ShelfHeader.svelte';
	import ShelfToolbar from '$lib/components/shelf/ShelfToolbar.svelte';
	import WorksGrid from '$lib/components/shelf/WorksGrid.svelte';
	import EmptyState from '$lib/components/shelf/EmptyState.svelte';

	let { data }: { data: PageData } = $props();

	let filters = new ShelfFilters(() => data.works);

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
		bind:typeFilter={filters.typeFilter}
		username={data.profile.username}
		worksCount={data.works.length}
		filteredCount={filters.filteredWorks.length}
		stats={filters.stats}
		isFiltering={filters.isFiltering}
		isOwner={data.isOwner}
	/>

	{#if data.works.length > 0}
		<ShelfToolbar bind:searchQuery={filters.searchQuery} bind:sortKey={filters.sortKey} />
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
	{:else if filters.filteredWorks.length === 0}
		<EmptyState icon="⌕" title={$t('library.noResults')} />
	{:else}
		<WorksGrid
			works={filters.visibleWorks}
			showFeatured={filters.showFeatured}
			onOpen={openModal}
		/>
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
