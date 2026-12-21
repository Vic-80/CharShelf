import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { verifyPassword } from '$lib/server/auth/password';
import { createSession, generateSessionToken } from '$lib/server/auth/session';
import { setSessionTokenCookie } from '$lib/server/auth/cookies';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) {
		redirect(303, `/@${locals.user.username}`);
	}
};

export const actions: Actions = {
	default: async (event) => {
		const formData = await event.request.formData();
		const email = String(formData.get('email') ?? '')
			.trim()
			.toLowerCase();
		const password = String(formData.get('password') ?? '');

		if (!email || !password) {
			return fail(400, { error: 'auth.validation.emailRequired' });
		}

		const user = await db.select().from(users).where(eq(users.email, email)).get();
		if (!user) {
			return fail(400, { error: 'auth.login.errors.invalidCredentials' });
		}

		const validPassword = await verifyPassword(password, user.passwordHash);
		if (!validPassword) {
			return fail(400, { error: 'auth.login.errors.invalidCredentials' });
		}

		const token = generateSessionToken();
		const session = await createSession(token, user.id);
		setSessionTokenCookie(event, token, session.expiresAt);

		redirect(303, `/@${user.username}`);
	}
};
