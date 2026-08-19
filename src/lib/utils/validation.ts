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
	if (!Number.isInteger(yearNum)) return 'workForm.validation.yearInteger';
	if (yearNum <= 0) return 'workForm.validation.yearPositive'; // nuevo mensaje
	if (!Number.isSafeInteger(yearNum)) return 'workForm.validation.yearTooLarge'; // evita números gigantes
	// Opcional: limitar a 10 dígitos (por si el número es seguro pero aún demasiado largo)
	if (String(value).length > 10) return 'workForm.validation.yearTooLarge';

	return null;
}
