import { applyFilters, sortWorks } from '$lib/utils/search';
import type { LibraryWork, SortKey } from '$lib/utils/search';
import type { WorkType } from '$lib/types/database';
import type { TypeFilterValue } from '$lib/components/TypeFilter.svelte';

/**
 * Reactive filter/sort state for a user's public shelf.
 *
 * Instantiate once per page with a getter, so the works list stays
 * reactive to prop changes without an explicit \$effect:
 *
 *   const filters = new ShelfFilters(() => data.works);
 *
 * All fields and derived values are runes, so component props can bind
 * directly:
 *   <ShelfToolbar bind:searchQuery={filters.searchQuery} />
 */
export class ShelfFilters {
	#worksSource: () => LibraryWork[] = () => [];

	searchQuery = $state('');
	typeFilter = $state<TypeFilterValue>('all');
	sortKey = $state<SortKey>('added');

	constructor(worksSource: () => LibraryWork[]) {
		this.#worksSource = worksSource;
	}

	/** The current works list, re-read reactively from the source getter. */
	works = $derived(this.#worksSource());

	/** Works matching the current search + type filter. */
	filteredWorks = $derived(
		applyFilters(this.works, { query: this.searchQuery, type: this.typeFilter })
	);

	/** filteredWorks, sorted according to sortKey. */
	visibleWorks = $derived(sortWorks(this.filteredWorks, this.sortKey));

	/** True when any filter is active (search or type). */
	isFiltering = $derived(this.searchQuery.trim() !== '' || this.typeFilter !== 'all');

	/** Whether the first work should be rendered in featured layout. */
	showFeatured = $derived(!this.isFiltering && this.visibleWorks.length > 1);

	/** Count of works per type. */
	stats = $derived.by((): Record<WorkType, number> => {
		const counts: Record<WorkType, number> = {
			movie: 0,
			series: 0,
			anime: 0,
			game: 0,
			book: 0
		};

		for (const work of this.works) {
			counts[work.type] += 1;
		}

		return counts;
	});
}
