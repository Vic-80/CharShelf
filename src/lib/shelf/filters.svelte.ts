import { SvelteURLSearchParams } from 'svelte/reactivity';
import { applyFilters, getDefaultSortOrder, sortWorks } from '$lib/utils/search';
import type { LibraryWork, SortKey } from '$lib/utils/search';
import type { WorkType } from '$lib/types/database';
import type { SortOrder, TypeFilterValue } from '$lib/shelf/types';

const VALID_TYPES: WorkType[] = ['movie', 'series', 'anime', 'game', 'book'];
const VALID_SORTS: SortKey[] = ['title', 'added', 'year', 'updated'];

function parseType(value: string | null): TypeFilterValue {
	if (value && VALID_TYPES.includes(value as WorkType)) {
		return value as WorkType;
	}
	return 'all';
}

function parseSort(value: string | null): SortKey {
	if (value && VALID_SORTS.includes(value as SortKey)) {
		return value as SortKey;
	}
	return 'added';
}

function parseOrder(value: string | null, fallback: SortOrder): SortOrder {
	if (value === 'asc' || value === 'desc') {
		return value;
	}
	return fallback;
}

export class ShelfFilters {
	#worksSource: () => LibraryWork[] = () => [];

	searchQuery = $state('');
	typeFilter = $state<TypeFilterValue>('all');
	sortKey = $state<SortKey>('added');
	sortOrder = $state<SortOrder>('desc');

	constructor(worksSource: () => LibraryWork[], initialParams?: URLSearchParams) {
		this.#worksSource = worksSource;

		if (initialParams) {
			this.searchQuery = initialParams.get('q') ?? '';
			this.typeFilter = parseType(initialParams.get('type'));
			this.sortKey = parseSort(initialParams.get('sort'));
			this.sortOrder = parseOrder(initialParams.get('order'), getDefaultSortOrder(this.sortKey));
		} else {
			this.sortOrder = getDefaultSortOrder(this.sortKey);
		}
	}

	works = $derived(this.#worksSource());

	filteredWorks = $derived(
		applyFilters(this.works, { query: this.searchQuery, type: this.typeFilter })
	);

	visibleWorks = $derived(sortWorks(this.filteredWorks, this.sortKey, this.sortOrder));

	isFiltering = $derived(this.searchQuery.trim() !== '' || this.typeFilter !== 'all');

	showFeatured = $derived(!this.isFiltering && this.visibleWorks.length > 1);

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

	setSort(key: SortKey, order?: SortOrder) {
		this.sortKey = key;
		this.sortOrder = order ?? getDefaultSortOrder(key);
	}

	toggleSortOrder() {
		this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
	}

	resetFilters() {
		this.searchQuery = '';
		this.typeFilter = 'all';
	}

	syncFromParams(params: URLSearchParams) {
		const nextQuery = params.get('q') ?? '';
		const nextType = parseType(params.get('type'));
		const nextSort = parseSort(params.get('sort'));
		const nextOrder = parseOrder(params.get('order'), getDefaultSortOrder(nextSort));

		if (this.searchQuery !== nextQuery) this.searchQuery = nextQuery;
		if (this.typeFilter !== nextType) this.typeFilter = nextType;
		if (this.sortKey !== nextSort) this.sortKey = nextSort;
		if (this.sortOrder !== nextOrder) this.sortOrder = nextOrder;
	}

	toSearchParams(baseParams?: URLSearchParams): URLSearchParams {
		const params = new SvelteURLSearchParams(baseParams ?? '');

		const query = this.searchQuery.trim();
		if (query) {
			params.set('q', query);
		} else {
			params.delete('q');
		}

		if (this.typeFilter !== 'all') {
			params.set('type', this.typeFilter);
		} else {
			params.delete('type');
		}

		if (this.sortKey !== 'added') {
			params.set('sort', this.sortKey);
		} else {
			params.delete('sort');
		}

		const defaultOrder = getDefaultSortOrder(this.sortKey);
		if (this.sortOrder !== defaultOrder) {
			params.set('order', this.sortOrder);
		} else {
			params.delete('order');
		}

		return params;
	}
}
