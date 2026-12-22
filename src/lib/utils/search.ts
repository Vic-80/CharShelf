import type { WorkType } from '$lib/types/database';
import type { SortOrder } from '$lib/shelf/types';

export type { SortOrder };

export interface LibraryWork {
	id: string;
	title: string;
	type: WorkType;
	year: number | null;
	synopsis?: string | null;
	notes?: string | null;
	created_at: string;
	updated_at: string;
	ascii_art?: string | null;
}

export type SortKey = 'title' | 'added' | 'year' | 'updated';

function normalizeText(text: string): string {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();
}

export function filterWorks(works: LibraryWork[], query: string): LibraryWork[] {
	const q = normalizeText(query.trim());
	if (!q) return works;

	return works.filter((work) => {
		const matchTitle = normalizeText(work.title).includes(q);
		const matchSynopsis = work.synopsis ? normalizeText(work.synopsis).includes(q) : false;
		const matchNotes = work.notes ? normalizeText(work.notes).includes(q) : false;
		return matchTitle || matchSynopsis || matchNotes;
	});
}

export const filterByTitle = filterWorks;

export function getDefaultSortOrder(sort: SortKey): SortOrder {
	return sort === 'title' ? 'asc' : 'desc';
}

export function sortWorks(
	works: LibraryWork[],
	sort: SortKey,
	order: SortOrder = getDefaultSortOrder(sort)
): LibraryWork[] {
	const copy = [...works];

	switch (sort) {
		case 'title':
			return copy.sort((a, b) => {
				const comp = a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
				return order === 'desc' ? -comp : comp;
			});

		case 'year':
			return copy.sort((a, b) => {
				if (a.year == null && b.year == null) return 0;
				if (a.year == null) return 1;
				if (b.year == null) return -1;
				return order === 'asc' ? a.year - b.year : b.year - a.year;
			});

		case 'updated':
			return copy.sort((a, b) => {
				const timeA = new Date(a.updated_at).getTime() || 0;
				const timeB = new Date(b.updated_at).getTime() || 0;
				return order === 'asc' ? timeA - timeB : timeB - timeA;
			});

		case 'added':
		default:
			return copy.sort((a, b) => {
				const timeA = new Date(a.created_at).getTime() || 0;
				const timeB = new Date(b.created_at).getTime() || 0;
				return order === 'asc' ? timeA - timeB : timeB - timeA;
			});
	}
}

export interface LibraryFilters {
	query?: string;
	type?: WorkType | 'all';
}

export function applyFilters(works: LibraryWork[], filters: LibraryFilters = {}): LibraryWork[] {
	const filtered = filterWorks(works, filters.query ?? '');
	const type = filters.type ?? 'all';
	if (type === 'all') return filtered;
	return filtered.filter((w) => w.type === type);
}
