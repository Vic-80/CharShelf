import type { WorkType } from '$lib/types/database';

/**
 * Shape of a work as rendered in library grids.
 * Matches what the home and public profile loads return.
 */
export interface LibraryWork {
	id: string;
	title: string;
	type: WorkType;
	year: number | null;
	created_at: string;
	ascii_art?: string | null;
}

/**
 * Filters works by title using a case-insensitive partial match.
 * A blank query returns the full list.
 */
export function filterByTitle(works: LibraryWork[], query: string): LibraryWork[] {
	const q = query.trim().toLowerCase();
	if (!q) return works;
	return works.filter((w) => w.title.toLowerCase().includes(q));
}
