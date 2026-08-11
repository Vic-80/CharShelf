import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/**
 * Handles the email confirmation callback from Supabase (PKCE flow).
 * Exchanges the code for a real session on the server,
 * so the user ends up logged in after confirming their email.
 */
export const GET: RequestHandler = async ({ url, locals }) => {
	const code = url.searchParams.get('code');
	const errorDescription = url.searchParams.get('error_description');

	// Case 1: Confirmation failed
	if (errorDescription) {
		redirect(303, '/auth/login?error=confirmation_failed');
	}

	// Case 2: PKCE code present → exchange for session
	if (code) {
		const { error } = await locals.supabase.auth.exchangeCodeForSession(code);

		if (error) {
			redirect(303, '/auth/login?error=confirmation_failed');
		}

		// Session established! Redirect to login page, which will
		// detect the session and route to the appropriate place
		// (/auth/username if temporary username, /@username otherwise)
		redirect(303, '/auth/login?confirmed=true');
	}

	// Case 3: Nothing to do
	redirect(303, '/auth/signup');
};
