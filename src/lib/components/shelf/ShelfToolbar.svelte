<script lang="ts">
	import { t } from '$lib/i18n';
	import type { SortKey } from '$lib/utils/search';

	interface Props {
		searchQuery: string;
		sortKey: SortKey;
	}

	let { searchQuery = $bindable(), sortKey = $bindable() }: Props = $props();

	function clearSearch() {
		searchQuery = '';
	}
</script>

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
		<select id="sort" class="sort-select" bind:value={sortKey}>
			<option value="added">{$t('library.sort.added')}</option>
			<option value="updated">{$t('library.sort.updated')}</option>
			<option value="title">{$t('library.sort.title')}</option>
			<option value="year">{$t('library.sort.year')}</option>
		</select>
	</div>
</div>

<style>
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
</style>
