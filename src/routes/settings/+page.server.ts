import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { validateUsername, checkUsernameAvailability } from '$lib/utils/usernameValidation';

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

export const actions: Actions = {
	updateUsername: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { updateUsername: { error: 'auth.validation.notAuthenticated' } });
		}

		const formData = await request.formData();
		const rawUsername = formData.get('username');
		const username = typeof rawUsername === 'string' ? rawUsername.trim().toLowerCase() : '';

		const { data: currentProfile } = await locals.supabase
			.from('profiles')
			.select('username')
			.eq('id', locals.user.id)
			.single();

		const currentUsername = currentProfile?.username ?? null;

		const validation = validateUsername(username);
		if (!validation.valid) {
			return fail(400, { updateUsername: { error: validation.message || 'auth.validation.usernameFormat' } });
		}

		if (username === currentUsername) {
			return fail(400, { updateUsername: { error: 'auth.validation.usernameUnchanged' } });
		}

		const availability = await checkUsernameAvailability(username, locals.supabase);
		if (availability.status !== 'available') {
			return fail(400, {
				updateUsername: { error: availability.message || 'auth.validation.usernameCheckError' }
			});
		}

		const { error: updateError } = await locals.supabase
			.from('profiles')
			.update({ username })
			.eq('id', locals.user.id);

		if (updateError) {
			if (updateError.code === '23505') {
				return fail(400, { updateUsername: { error: 'auth.validation.usernameTaken' } });
			}
			return fail(500, { updateUsername: { error: 'auth.errors.unexpected' } });
		}

		return { updateUsername: { success: true, username } };
	}
};
