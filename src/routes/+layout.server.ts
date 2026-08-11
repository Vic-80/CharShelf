import type { LayoutServerLoad } from './$types';

/**
 * Root layout load function.
 * Exposes the current user to all pages for conditional rendering.
 */
export const load: LayoutServerLoad = async ({ locals }) => {
	return {
		user: locals.user
	};
};
