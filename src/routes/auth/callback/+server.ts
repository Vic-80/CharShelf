import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/**
 * Handles the email confirmation callback from Supabase.
 *
 * When a user clicks the confirmation link in their email,
 * Supabase redirects here with either:
 * - A 'code' parameter (PKCE flow - default in Supabase v2)
 * - 'access_token' and 'refresh_token' (implicit flow)
 * - 'error_description' (if confirmation failed)
 */
export const GET: RequestHandler = async ({ url }) => {
	const code = url.searchParams.get('code');
	const access_token = url.searchParams.get('access_token');
	const error_description = url.searchParams.get('error_description');

	// Case 1: Confirmation failed
	if (error_description) {
		throw redirect(
			303,
			`/auth/login?error=confirmation_failed&message=${encodeURIComponent(error_description)}`
		);
	}

	// Case 2: Success with PKCE code (Supabase v2 default)
	if (code) {
		// The code will be exchanged for a session on the client side
		// We just redirect to login with a success flag
		throw redirect(303, '/auth/login?confirmed=true');
	}

	// Case 3: Success with implicit flow tokens (legacy)
	if (access_token) {
		throw redirect(303, '/auth/login?confirmed=true');
	}

	// Case 4: No tokens/code, redirect to signup
	throw redirect(303, '/auth/signup');
};
