import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

/**
 * Server-side auth guard for /settings.
 * Anonymous users are redirected to /auth/login before the page renders.
 * The session is already loaded by hooks.server.ts and exposed via locals.
 */
export const load: LayoutServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/auth/login');
	}

	return { userId: locals.user.id };
};
