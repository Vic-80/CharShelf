import { supabase } from '$lib/supabase';

/**
 * Checks if the current user has a temporary username
 * (created by the handle_new_user trigger).
 * Temporary usernames are derived from email or UUID.
 */
export async function hasTemporaryUsername(): Promise<boolean> {
	const {
		data: { user }
	} = await supabase.auth.getUser();

	if (!user) return false;

	const { data: profile, error } = await supabase
		.from('profiles')
		.select('username')
		.eq('id', user.id)
		.single();

	if (error || !profile) return true; // Assume temporary if can't fetch

	const username = profile.username;

	// Temporary usernames match these patterns:
	// 1. Start with 'user_' (UUID fallback)
	// 2. Derived from email (contains common email prefixes or is just the email prefix)
	if (username.startsWith('user_')) return true;

	// If it looks like it came from an email (common patterns)
	const emailPrefix = user.email?.split('@')[0].toLowerCase() || '';
	if (username === emailPrefix) return true;

	return false;
}

/**
 * Redirects user based on their authentication state:
 * - Not logged in → /auth/login
 * - Temporary username → /auth/username
 * - Valid username → /@username (their library)
 */
export async function redirectToAppropriatePage() {
	const {
		data: { user }
	} = await supabase.auth.getUser();

	if (!user) {
		return '/auth/login';
	}

	const hasTempUsername = await hasTemporaryUsername();
	if (hasTempUsername) {
		return '/auth/username';
	}

	const { data: profile } = await supabase
		.from('profiles')
		.select('username')
		.eq('id', user.id)
		.single();

	if (profile?.username) {
		return `/@${profile.username}`;
	}

	return '/auth/username';
}
