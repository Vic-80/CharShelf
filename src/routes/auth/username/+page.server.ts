import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { validateUsername } from '$lib/utils/usernameValidation';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/auth/login');
	}
	return { username: locals.user.username };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'auth.validation.notAuthenticated' });
		}

		const formData = await request.formData();
		const username = String(formData.get('username') ?? '')
			.trim()
			.toLowerCase();

		const validation = validateUsername(username);
		if (!validation.valid) {
			return fail(400, { error: validation.message });
		}

		const taken = await db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.username, username))
			.get();
		if (taken && taken.id !== locals.user.id) {
			return fail(400, { error: 'auth.validation.usernameTaken' });
		}

		await db
			.update(users)
			.set({ username, updatedAt: new Date().toISOString() })
			.where(eq(users.id, locals.user.id));

		redirect(303, `/@${username}`);
	}
};
