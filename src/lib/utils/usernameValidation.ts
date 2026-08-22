/**
 * Shared username validation and availability utilities.
 *
 * Used by /auth/username (onboarding) and /settings (account management)
 * to keep one source of truth for username rules and lookup logic.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '$lib/supabase';

export interface UsernameValidationResult {
	valid: boolean;
	message?: string;
}

export type UsernameAvailabilityStatus = 'available' | 'taken' | 'invalid';

export interface UsernameAvailabilityResult {
	status: UsernameAvailabilityStatus;
	message?: string;
}

/**
 * Validates a username against PaperShelf rules:
 * 3-30 chars, lowercase alphanumeric + underscores/hyphens,
 * must start with a letter or number.
 */
export function validateUsername(value: string): UsernameValidationResult {
	if (!value.trim()) {
		return { valid: false, message: 'auth.validation.usernameRequired' };
	}

	if (value.length < 3) {
		return { valid: false, message: 'auth.validation.usernameMin' };
	}

	if (value.length > 30) {
		return { valid: false, message: 'auth.validation.usernameMax' };
	}

	const usernameRegex = /^[a-z0-9][a-z0-9_-]{2,29}$/;
	if (!usernameRegex.test(value)) {
		return {
			valid: false,
			message: 'auth.validation.usernameFormat'
		};
	}

	return { valid: true };
}

/**
 * Checks whether a username is available against the profiles table.
 * Returns 'invalid' when the value fails validation or the lookup errors.
 *
 * `client` defaults to the browser client for client-side checks
 * (/auth/username). Server code (+page.server.ts) can pass its own
 * Supabase client from `locals`.
 */
export async function checkUsernameAvailability(
	value: string,
	client: SupabaseClient = supabase
): Promise<UsernameAvailabilityResult> {
	const validation = validateUsername(value);

	if (!validation.valid) {
		return { status: 'invalid', message: validation.message };
	}

	try {
		const { data, error } = await client
			.from('profiles')
			.select('id')
			.eq('username', value.toLowerCase())
			.maybeSingle();

		if (error) throw error;

		if (data) {
			return { status: 'taken', message: 'auth.validation.usernameTaken' };
		}

		return { status: 'available' };
	} catch (err) {
		console.error('Error checking username:', err);
		return { status: 'invalid', message: 'auth.validation.usernameCheckError' };
	}
}
