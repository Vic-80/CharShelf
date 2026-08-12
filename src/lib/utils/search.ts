/**
 * Filters a list of works by title using a case-insensitive
 * partial match. An empty/blank query returns the full list.
 */
export function filterByTitle<T extends { title: string }>(works: T[], query: string): T[] {
	const q = query.trim().toLowerCase();
	if (!q) return works;
	return works.filter((w) => w.title.toLowerCase().includes(q));
}
