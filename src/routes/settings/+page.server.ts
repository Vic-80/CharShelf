import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

/**
 * Loads the signed-in user's account data for /settings.
 *
 * The +layout.server.ts guard already redirects anonymous visitors,
 * but the null check here keeps the page defensive and satisfies
 * TypeScript's `locals.user: User | null` type.
 *
 * Only public-safe fields are returned: email and username.
 * The Supabase client, session, and any service_role key stay server-side.
 */
export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/auth/login');
	}

	const { data: profile } = await locals.supabase
		.from('profiles')
		.select('username')
		.eq('id', locals.user.id)
		.single();

	return {
		email: locals.user.email ?? null,
		username: profile?.username ?? null
	};
};
