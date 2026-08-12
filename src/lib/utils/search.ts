import type { WorkType } from '$lib/types/database';

export interface LibraryWork {
	id: string;
	title: string;
	type: WorkType;
	year: number | null;
	created_at: string;
	updated_at: string;
	ascii_art?: string | null;
}

export type SortKey = 'title' | 'added' | 'year' | 'updated';

/**
 * Returns a new array sorted by the given criterion.
 * - title:   A→Z, case/diacritic-insensitive (localeCompare 'es')
 * - added:   newest first (created_at desc)
 * - updated: recently updated first (updated_at desc)
 * - year:    oldest→newest; works without year go last
 */
export function sortWorks(works: LibraryWork[], sort: SortKey): LibraryWork[] {
	const copy = [...works];

	switch (sort) {
		case 'title':
			return copy.sort((a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }));
		case 'year':
			return copy.sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));
		case 'updated':
			return copy.sort(
				(a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
			);
		case 'added':
		default:
			return copy.sort(
				(a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
			);
	}
}

export function filterByTitle(works: LibraryWork[], query: string): LibraryWork[] {
	const q = query.trim().toLowerCase();
	if (!q) return works;
	return works.filter((w) => w.title.toLowerCase().includes(q));
}

export interface LibraryFilters {
	query?: string;
	type?: WorkType | 'all';
}

/**
 * Applies title search and type filter together.
 * Both are optional; omitted filters pass everything through.
 */
export function applyFilters(works: LibraryWork[], filters: LibraryFilters = {}): LibraryWork[] {
	const byTitle = filterByTitle(works, filters.query ?? '');
	const type = filters.type ?? 'all';
	if (type === 'all') return byTitle;
	return byTitle.filter((w) => w.type === type);
}
