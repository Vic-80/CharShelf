<script lang="ts">
	import { resolve } from '$app/paths';
	import { locale, t } from '$lib/i18n';
	import { getDefaultSortOrder } from '$lib/utils/search';
	import type { SortKey } from '$lib/utils/search';
	import type { SortOrder } from '$lib/shelf/types';

	interface Props {
		searchQuery: string;
		sortKey: SortKey;
		sortOrder: SortOrder;
		isOwner?: boolean;
	}

	let {
		searchQuery = $bindable(),
		sortKey = $bindable(),
		sortOrder = $bindable(),
		isOwner = false
	}: Props = $props();

	function clearSearch() {
		searchQuery = '';
	}

	function handleSearchKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && searchQuery !== '') {
			event.preventDefault();
			clearSearch();
		}
	}

	function handleSortChange(event: Event) {
		const nextKey = (event.currentTarget as HTMLSelectElement).value as SortKey;
		sortKey = nextKey;
		sortOrder = getDefaultSortOrder(nextKey);
	}

	function toggleOrder() {
		sortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
	}

	let orderLabel = $derived(
		$locale === 'es'
			? sortOrder === 'asc'
				? 'Orden ascendente (cambiar a descendente)'
				: 'Orden descendente (cambiar a ascendente)'
			: sortOrder === 'asc'
				? 'Ascending order (switch to descending)'
				: 'Descending order (switch to ascending)'
	);
</script>

<div class="shelf-toolbar">
	<div class="search-bar">
		<span class="search-icon" aria-hidden="true">⌕</span>
		<input
			type="search"
			class="search-input"
			placeholder={$t('library.searchPlaceholder')}
			bind:value={searchQuery}
			onkeydown={handleSearchKeydown}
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

	<div class="toolbar-controls">
		<div class="sort-control">
			<label for="sort" class="form-label">{$t('library.sortLabel')}</label>
			<div class="sort-group">
				<select id="sort" class="sort-select" value={sortKey} onchange={handleSortChange}>
					<option value="added">{$t('library.sort.added')}</option>
					<option value="updated">{$t('library.sort.updated')}</option>
					<option value="title">{$t('library.sort.title')}</option>
					<option value="year">{$t('library.sort.year')}</option>
				</select>
				<button
					type="button"
					class="btn-sort-order"
					onclick={toggleOrder}
					aria-label={orderLabel}
					title={orderLabel}
				>
					<span class="order-arrow" aria-hidden="true">{sortOrder === 'asc' ? '↑' : '↓'}</span>
				</button>
			</div>
		</div>

		{#if isOwner}
			<a href={resolve('/add')} class="btn-add-work">
				{$t('nav.auth.addWork')}
			</a>
		{/if}
	</div>
</div>

<style>
	.shelf-toolbar {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 1rem;
		padding-bottom: 1.25rem;
		margin-bottom: 1.75rem;
		border-bottom: 1px solid var(--border);
	}

	.search-bar {
		flex: 1 1 260px;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0 0.75rem;
		border: 1px solid var(--border);
		background: var(--input-bg);
		border-radius: var(--radius-sm);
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

	.toolbar-controls {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.sort-control {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.sort-group {
		display: flex;
		align-items: center;
		gap: 0.4rem;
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

	.btn-sort-order {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.15rem;
		height: 2.15rem;
		padding: 0;
		border: 1px solid var(--border);
		background: var(--surface);
		color: var(--text);
		border-radius: var(--radius-sm);
		font-family: var(--font-mono);
		font-size: 0.9rem;
		cursor: pointer;
		transition: all 0.2s var(--ease-smooth);
	}

	.btn-sort-order:hover {
		border-color: var(--brand);
		color: var(--brand);
		background: var(--brand-soft);
	}

	.order-arrow {
		line-height: 1;
	}

	.btn-add-work {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.55rem 0.95rem;
		border-radius: var(--radius-sm);
		background: var(--brand);
		color: var(--bg);
		border: 1px solid var(--brand);
		font-family: var(--font-body);
		font-size: 0.82rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
		transition: all 0.25s var(--ease-smooth);
	}

	.btn-add-work:hover {
		background: var(--brand-hover);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(176, 138, 75, 0.25);
	}

	@media (max-width: 600px) {
		.toolbar-controls {
			width: 100%;
			justify-content: space-between;
		}

		.btn-add-work {
			flex: 1;
			justify-content: center;
		}
	}
</style>
