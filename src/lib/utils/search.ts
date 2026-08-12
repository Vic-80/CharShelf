import type { WorkType } from '$lib/types/database';

export interface LibraryWork {
	id: string;
	title: string;
	type: WorkType;
	year: number | null;
	created_at: string;
	ascii_art?: string | null;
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
