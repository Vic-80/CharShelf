import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { createSupabaseServerClient } from '$lib/supabaseServer';

/**
 * Server-side auth guard for /auth/username.
 * Redirects unauthenticated visitors to the login page.
 * The session is read from cookies via @supabase/ssr.
 */
export const load: LayoutServerLoad = async ({ cookies }) => {
	const supabase = createSupabaseServerClient(cookies);

	const {
		data: { user }
	} = await supabase.auth.getUser();

	if (!user) {
		redirect(303, '/auth/login');
	}

	return { userId: user.id };
};
