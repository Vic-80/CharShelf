import type { PageServerLoad } from './$types';

/**
 * Landing page load.
 * Only needs to know if the visitor is logged in and their username,
 * so the hero/nav can show "Ir a mi biblioteca" vs "Crear cuenta".
 * The library itself lives at /@username.
 */
export const load: PageServerLoad = async ({ parent, locals }) => {
	const { user } = await parent();

	if (!user) {
		return { user: null, username: null };
	}

	const { data } = await locals.supabase
		.from('profiles')
		.select('username')
		.eq('id', user.id)
		.maybeSingle();

	return {
		user,
		username: (data?.username as string | null) ?? null
	};
};
