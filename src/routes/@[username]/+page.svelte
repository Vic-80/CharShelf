<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { SvelteURL } from 'svelte/reactivity';
	import type { PageData } from './$types';
	import { locale, t } from '$lib/i18n';
	import { ShelfFilters } from '$lib/shelf/filters.svelte';
	import WorkDetailModal from '$lib/components/WorkDetailModal.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import ShelfHeader from '$lib/components/shelf/ShelfHeader.svelte';
	import ShelfToolbar from '$lib/components/shelf/ShelfToolbar.svelte';
	import WorksGrid from '$lib/components/shelf/WorksGrid.svelte';
	import EmptyState from '$lib/components/shelf/EmptyState.svelte';

	let { data }: { data: PageData } = $props();

	let filters = new ShelfFilters(() => data.works, page.url.searchParams);

	let activeWorkId = $derived(page.url.searchParams.get('work'));
	let activeWork = $derived(
		activeWorkId
			? (data.works.find((work: { id: string }) => work.id === activeWorkId) ?? null)
			: null
	);

	let activeIndex = $derived(
		activeWorkId ? filters.visibleWorks.findIndex((work) => work.id === activeWorkId) : -1
	);

	let hasPrev = $derived(activeIndex > 0);
	let hasNext = $derived(activeIndex >= 0 && activeIndex < filters.visibleWorks.length - 1);

	let noResultsDescription = $derived.by(() => {
		const query = filters.searchQuery.trim();
		const hasType = filters.typeFilter !== 'all';
		const typeName = hasType ? $t(`workType.${filters.typeFilter}`) : '';

		if ($locale === 'es') {
			if (query && hasType) {
				return `No se encontraron obras que coincidan con "${query}" en la categoría ${typeName}.`;
			}
			if (query) {
				return `No se encontraron obras que coincidan con "${query}".`;
			}
			if (hasType) {
				return `Aún no hay obras registradas en la categoría ${typeName}.`;
			}
			return 'No se encontraron resultados con los filtros actuales.';
		} else {
			if (query && hasType) {
				return `No works found matching "${query}" in ${typeName}.`;
			}
			if (query) {
				return `No works found matching "${query}".`;
			}
			if (hasType) {
				return `No works found in ${typeName}.`;
			}
			return 'No works found with the current filters.';
		}
	});

	let resetLabel = $derived($locale === 'es' ? 'Restablecer filtros' : 'Reset filters');

	function openModal(id: string) {
		const url = new SvelteURL(page.url);
		url.searchParams.set('work', id);
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(url, { keepFocus: true, noScroll: true });
	}

	function closeModal() {
		const url = new SvelteURL(page.url);
		url.searchParams.delete('work');
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(url, {
			replaceState: true,
			noScroll: true
		});
	}

	function handlePrev() {
		if (hasPrev) {
			const prevWork = filters.visibleWorks[activeIndex - 1];
			if (prevWork) openModal(prevWork.id);
		}
	}

	function handleNext() {
		if (hasNext) {
			const nextWork = filters.visibleWorks[activeIndex + 1];
			if (nextWork) openModal(nextWork.id);
		}
	}

	$effect(() => {
		void filters.searchQuery;
		void filters.typeFilter;
		void filters.sortKey;
		void filters.sortOrder;

		if (typeof window === 'undefined') return;

		const nextParams = filters.toSearchParams(page.url.searchParams);
		if (activeWorkId) {
			nextParams.set('work', activeWorkId);
		} else {
			nextParams.delete('work');
		}

		const currentSearch = page.url.searchParams.toString();
		const nextSearch = nextParams.toString();

		if (currentSearch !== nextSearch) {
			const nextUrl = new SvelteURL(page.url);
			nextUrl.search = nextSearch;
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			goto(nextUrl, { replaceState: true, keepFocus: true, noScroll: true });
		}
	});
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
		<ShelfToolbar
			bind:searchQuery={filters.searchQuery}
			bind:sortKey={filters.sortKey}
			bind:sortOrder={filters.sortOrder}
			isOwner={data.isOwner}
		/>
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
		<EmptyState icon="⌕" title={$t('library.noResults')} description={noResultsDescription}>
			<button type="button" class="empty-cta" onclick={() => filters.resetFilters()}>
				{resetLabel}
			</button>
		</EmptyState>
	{:else}
		<WorksGrid works={filters.visibleWorks} isOwner={data.isOwner} onOpen={openModal} />
	{/if}
</main>

<SiteFooter variant="profile" username={data.profile.username} isOwner={data.isOwner} />

{#if activeWork}
	<WorkDetailModal
		work={activeWork}
		ownerUsername={data.profile.username}
		isOwner={data.isOwner}
		{hasPrev}
		{hasNext}
		currentIndex={activeIndex}
		totalCount={filters.visibleWorks.length}
		onPrev={handlePrev}
		onNext={handleNext}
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
