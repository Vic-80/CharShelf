/**
 * Shared validation utilities for work forms
 * (used by both /add and /works/[id]/edit).
 */

export function validateTitle(value: string): string | null {
	if (!value.trim()) return 'El título es obligatorio';
	if (value.length > 500) return 'Máximo 500 caracteres';
	return null;
}

export function validateYear(value: number | ''): string | null {
	if (value === '') return null; // Year is optional
	const yearNum = Number(value);
	if (isNaN(yearNum)) return 'Ingresa un año válido';
	if (yearNum < 1900) return 'Año muy antiguo';
	if (yearNum > 2100) return 'Año muy futuro';
	if (!Number.isInteger(yearNum)) return 'El año debe ser un número entero';
	return null;
}
