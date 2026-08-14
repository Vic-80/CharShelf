/**
 * Shared validation utilities for work forms
 * (used by both /add and /works/[id]/edit).
 */
export function validateTitle(value: string): string | null {
	if (!value.trim()) return 'workForm.validation.titleRequired';
	if (value.length > 500) return 'workForm.validation.titleMax';
	return null;
}

export function validateYear(value: number | ''): string | null {
	if (value === '') return null; // Year is optional

	const yearNum = Number(value);

	if (isNaN(yearNum)) return 'workForm.validation.yearInvalid';
	if (yearNum < 1900) return 'workForm.validation.yearTooOld';
	if (yearNum > 2100) return 'workForm.validation.yearTooFuture';
	if (!Number.isInteger(yearNum)) return 'workForm.validation.yearInteger';

	return null;
}
