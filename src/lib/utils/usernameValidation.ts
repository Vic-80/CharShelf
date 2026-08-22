/**
 * Shared username validation and availability utilities.
 *
 * Used by /auth/username (onboarding) and /settings (account management)
 * to keep one source of truth for username rules and lookup logic.
 */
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
		return { valid: false, message: 'auth.validation.usernameFormat' };
	}
	return { valid: true };
}

export async function checkUsernameAvailability(value: string): Promise<UsernameAvailabilityResult> {
	const validation = validateUsername(value);
	if (!validation.valid) {
		return { status: 'invalid', message: validation.message };
	}
	try {
		const { data, error } = await supabase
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
