import type { WorkType } from '$lib/types/database';

/**
 * Value for the shelf type filter.
 * `'all'` means no type filter; otherwise it's a specific WorkType.
 */
export type TypeFilterValue = 'all' | WorkType;
