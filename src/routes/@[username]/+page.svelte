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

	onMount(() => {
		const unsubscribe = t.subscribe((value) => {
			translate = value;
		});

		return unsubscribe;
	});

	function handleSortChange(event: Event) {
		sortKey = (event.currentTarget as HTMLSelectElement).value as SortKey;
	}

	function clearSearch() {
		searchQuery = '';
	}

	function setTypeFilter(value: TypeFilterValue) {
		typeFilter = typeFilter === value ? 'all' : value;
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
	<title>@{data.profile.username} — PaperShelf</title>
</svelte:head>

<main class="shelf">
	<header class="shelf-head">
		<div class="shelf-heading">
			<h1 class="shelf-title"><span class="shelf-at">@</span>{data.profile.username}</h1>
			<p class="shelf-subtitle">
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
					{translate(data.isOwner ? 'library.subtitle.empty' : 'library.subtitle.emptyVisitor')}
				{:else if data.works.length === 1}
					{translate('library.subtitle.one', { count: data.works.length })}
				{:else}
					{translate('library.subtitle.other', { count: data.works.length })}
				{/if}
			</p>
		</div>

		{#if data.works.length > 0}
			<div class="shelf-index" role="group" aria-label={translate('library.filters.ariaLabel')}>
				<button
					type="button"
					class="index-row"
					class:active={typeFilter === 'all'}
					aria-pressed={typeFilter === 'all'}
					onclick={() => (typeFilter = 'all')}
				>
					<span class="index-count">{data.works.length}</span>
					<span class="index-label">{translate('library.filters.all')}</span>
				</button>
				{#each Object.entries(stats) as [type, count] (type)}
					<button
						type="button"
						class="index-row"
						class:active={typeFilter === (type as TypeFilterValue)}
						aria-pressed={typeFilter === (type as TypeFilterValue)}
						onclick={() => setTypeFilter(type as TypeFilterValue)}
					>
						<span class="index-count">{count}</span>
						<span class="index-label">{translate(`workType.${type}`)}</span>
					</button>
				{/each}
			</div>
		{/if}
	</header>

	{#if data.works.length > 0}
		<div class="shelf-toolbar">
			<div class="search-bar">
				<span class="search-icon" aria-hidden="true">⌕</span>
				<input
					type="search"
					class="search-input"
					placeholder={translate('library.searchPlaceholder')}
					bind:value={searchQuery}
					aria-label={translate('library.searchAriaLabel')}
				/>
				{#if searchQuery !== ''}
					<button
						type="button"
						class="search-clear"
						onclick={clearSearch}
						aria-label={translate('library.searchClear')}
					>
						<span aria-hidden="true">×</span>
					</button>
				{/if}
			</div>

			<div class="sort-control">
				<label for="sort" class="form-label">{translate('library.sortLabel')}</label>
				<select id="sort" class="sort-select" value={sortKey} onchange={handleSortChange}>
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
			<div class="empty-icon" aria-hidden="true">▤</div>
			<h2 class="empty-title">
				{translate(data.isOwner ? 'library.subtitle.empty' : 'library.subtitle.emptyVisitor')}
			</h2>
			{#if data.isOwner}
				<a class="empty-cta" href={resolve('/add')}>{translate('nav.auth.addWork')}</a>
			{/if}
		</div>
	{:else if filteredWorks.length === 0}
		<div class="empty-state">
			<div class="empty-icon" aria-hidden="true">⌕</div>
			<h2 class="empty-title">{translate('library.noResults')}</h2>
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

<!-- ============ FOOTER ============ -->
<footer class="landing-footer">
	<div class="footer-grid">
		<div class="footer-col">
			<span class="footer-logo">PaperShelf</span>
			<p class="footer-tag">{translate('landing.footer.tagline')}</p>
		</div>
		<div class="footer-col">
			<span class="footer-heading">{translate('landing.footer.product')}</span>
			<a href={resolve('/')} class="footer-link">{translate('landing.footer.howItWorks')}</a>
			<a href={resolve('/@[username]', { username: data.profile.username })} class="footer-link">
				{translate('landing.footer.myLibrary')}
			</a>
		</div>
		<div class="footer-col">
			<span class="footer-heading">{translate('landing.footer.account')}</span>
			{#if data.isOwner}
				<a href={resolve('/add')} class="footer-link">{translate('landing.footer.addWork')}</a>
				<a href={resolve('/settings')} class="footer-link">{translate('nav.auth.settings')}</a>
			{:else}
				<a href={resolve('/auth/signup')} class="footer-link"
					>{translate('landing.footer.createAccount')}</a
				>
				<a href={resolve('/auth/login')} class="footer-link">{translate('landing.footer.login')}</a>
			{/if}
		</div>
	</div>
	<div class="footer-bottom">
		<span>{translate('landing.footer.rights')}</span>
	</div>
</footer>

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

	.shelf-head {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 2rem;
		align-items: end;
		padding-bottom: 1.5rem;
		margin-bottom: 1.5rem;
		border-bottom: 2px solid var(--brand);
	}

	.shelf-heading {
		min-width: 0;
	}

	.shelf-title {
		font-family: var(--font-serif);
		font-size: clamp(3rem, 7vw, 5.25rem);
		font-weight: 700;
		letter-spacing: -0.04em;
		line-height: 0.95;
		margin: 0 0 0.75rem;
		color: var(--text);
		overflow-wrap: anywhere;
	}

	.shelf-at {
		color: var(--brand);
		font-weight: 700;
	}

	.shelf-subtitle {
		font-family: var(--font-serif);
		font-style: italic;
		font-size: 1.05rem;
		line-height: 1.5;
		color: var(--text-muted);
		margin: 0;
		max-width: 36ch;
	}

	.shelf-index {
		display: flex;
		flex-direction: column;
		min-width: 220px;
		border: 1px solid var(--border);
		background: var(--surface);
	}

	.index-row {
		display: grid;
		grid-template-columns: 2.5rem 1fr;
		gap: 0.6rem;
		align-items: baseline;
		padding: 0.55rem 0.9rem;
		background: transparent;
		border: none;
		border-left: 3px solid transparent;
		color: var(--text-muted);
		font-family: var(--font-body);
		font-size: 0.78rem;
		text-align: left;
		cursor: pointer;
		transition: all 0.3s var(--ease-smooth);
	}

	.index-row + .index-row {
		border-top: 1px solid var(--border-soft);
	}

	.index-row:hover {
		color: var(--text);
		background: var(--cover-bg);
	}

	.index-row.active {
		color: var(--text);
		background: var(--brand-soft);
		border-left-color: var(--brand);
	}

	.index-count {
		font-family: var(--font-serif);
		font-size: 1.4rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		color: var(--text);
	}

	.index-row.active .index-count {
		color: var(--brand);
	}

	.index-label {
		font-family: var(--font-body);
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		font-weight: 500;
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
		.shelf-head {
			grid-template-columns: 1fr;
			align-items: start;
			gap: 1.25rem;
		}

		.shelf-index {
			flex-direction: row;
			flex-wrap: wrap;
			min-width: 0;
		}

		.index-row {
			flex: 1 1 auto;
			grid-template-columns: auto 1fr;
			gap: 0.5rem;
			border-left: none;
			border-bottom: 3px solid transparent;
		}

		.index-row.active {
			border-bottom-color: var(--brand);
			border-left-color: transparent;
		}

		.shelf-cell,
		.shelf-cell.featured {
			grid-column: span 12;
		}

		.shelf-cell.featured :global(.card-cover) {
			min-height: 220px;
		}
	}

	/* ---------- FOOTER ---------- */
	.landing-footer {
		border-top: 1px solid var(--border);
		background: var(--surface);
	}

	.footer-grid {
		max-width: 1100px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		gap: 2rem;
	}

	.footer-logo {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		font-weight: 700;
		color: var(--text);
	}

	.footer-tag {
		font-family: var(--font-serif);
		font-size: 0.85rem;
		color: var(--text-muted);
		margin: 0.5rem 0 0;
		max-width: 280px;
	}

	.footer-heading {
		display: block;
		font-family: var(--font-body);
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--text-faint);
		margin-bottom: 0.75rem;
		font-weight: 500;
	}

	.footer-col {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		align-items: flex-start;
	}

	.footer-link {
		font-family: var(--font-body);
		font-size: 0.8rem;
		color: var(--text-muted);
		text-decoration: none;
		transition: color 0.3s var(--ease-smooth);
	}

	.footer-link:hover {
		color: var(--brand);
	}

	.footer-bottom {
		display: flex;
		justify-content: center;
		max-width: 1100px;
		margin: 0 auto;
		padding: 1rem 1.5rem;
		border-top: 1px solid var(--border-soft);
		font-family: var(--font-body);
		font-size: 0.7rem;
		color: var(--text-faint);
	}

	@media (max-width: 720px) {
		.footer-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
