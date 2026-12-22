<script lang="ts">
	import { t } from '$lib/i18n';
	import type { WorkType } from '$lib/types/database';
	import type { TypeFilterValue } from '$lib/shelf/types';

	interface Props {
		username: string;
		worksCount: number;
		filteredCount: number;
		stats: Record<WorkType, number>;
		typeFilter: TypeFilterValue;
		isFiltering: boolean;
		isOwner: boolean;
	}

	let {
		username,
		worksCount,
		filteredCount,
		stats,
		typeFilter = $bindable(),
		isFiltering,
		isOwner
	}: Props = $props();

	function setTypeFilter(value: TypeFilterValue) {
		typeFilter = typeFilter === value ? 'all' : value;
	}
</script>

<header class="shelf-head">
	<div class="shelf-heading">
		<h1 class="shelf-title"><span class="shelf-at">@</span>{username}</h1>
		<p class="shelf-subtitle">
			{#if isFiltering}
				{#if filteredCount === 1}
					{$t('library.subtitle.filteredOne', {
						visible: filteredCount,
						total: worksCount
					})}
				{:else}
					{$t('library.subtitle.filteredOther', {
						visible: filteredCount,
						total: worksCount
					})}
				{/if}
			{:else if worksCount === 0}
				{$t(isOwner ? 'library.subtitle.empty' : 'library.subtitle.emptyVisitor')}
			{:else if worksCount === 1}
				{$t('library.subtitle.one', { count: worksCount })}
			{:else}
				{$t('library.subtitle.other', { count: worksCount })}
			{/if}
		</p>
	</div>

	{#if worksCount > 0}
		<div class="shelf-index" role="group" aria-label={$t('library.filters.ariaLabel')}>
			<button
				type="button"
				class="index-row"
				class:active={typeFilter === 'all'}
				aria-pressed={typeFilter === 'all'}
				onclick={() => (typeFilter = 'all')}
			>
				<span class="index-count">{worksCount}</span>
				<span class="index-label">{$t('library.filters.all')}</span>
			</button>
			{#each Object.entries(stats) as [type, count] (type)}
				<button
					type="button"
					class="index-row"
					class:active={typeFilter === (type as TypeFilterValue)}
					class:is-empty={count === 0 && typeFilter !== type}
					disabled={count === 0 && typeFilter !== type}
					aria-pressed={typeFilter === (type as TypeFilterValue)}
					onclick={() => setTypeFilter(type as TypeFilterValue)}
				>
					<span class="index-count">{count}</span>
					<span class="index-label">{$t(`workType.${type}`)}</span>
				</button>
			{/each}
		</div>
	{/if}
</header>

<style>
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
		transition: all 0.25s var(--ease-smooth);
	}

	.index-row + .index-row {
		border-top: 1px solid var(--border-soft);
	}

	.index-row:hover:not(:disabled) {
		color: var(--text);
		background: var(--cover-bg);
	}

	.index-row.active {
		color: var(--text);
		background: var(--brand-soft);
		border-left-color: var(--brand);
	}

	.index-row.is-empty {
		opacity: 0.4;
		cursor: not-allowed;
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

	@media (max-width: 720px) {
		.shelf-head {
			grid-template-columns: 1fr;
			align-items: start;
			gap: 1.25rem;
		}

		.shelf-index {
			flex-direction: row;
			flex-wrap: wrap;
			gap: 0.35rem;
			border: none;
			background: transparent;
			min-width: 0;
		}

		.index-row {
			flex: 1 1 auto;
			grid-template-columns: auto 1fr;
			gap: 0.45rem;
			border: 1px solid var(--border);
			border-radius: var(--radius-sm);
			background: var(--surface);
			padding: 0.45rem 0.75rem;
		}

		.index-row + .index-row {
			border-top: 1px solid var(--border);
		}

		.index-row.active {
			border-color: var(--brand);
			background: var(--brand-soft);
			border-left-color: var(--brand);
		}
	}
</style>
