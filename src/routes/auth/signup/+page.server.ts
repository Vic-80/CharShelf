import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from '$lib/server/auth/password';
import { createSession, generateSessionToken } from '$lib/server/auth/session';
import { setSessionTokenCookie } from '$lib/server/auth/cookies';
import { randomUUID } from 'node:crypto';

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

		const existingUser = await db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.email, email))
			.get();
		if (existingUser) {
			return fail(400, { error: 'auth.signup.errors.alreadyRegistered' });
		}

		const usernamePrefix =
			email
				.split('@')[0]
				.toLowerCase()
				.replace(/[^a-z0-9_-]/g, '') || 'user';
		let candidateUsername = usernamePrefix.slice(0, 24);
		const taken = await db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.username, candidateUsername))
			.get();
		if (taken) {
			candidateUsername = `${candidateUsername}_${randomUUID().slice(0, 4)}`;
		}

		const passwordHash = await hashPassword(password);
		const now = new Date().toISOString();
		const userId = randomUUID();

		await db.insert(users).values({
			id: userId,
			email,
			username: candidateUsername,
			passwordHash,
			createdAt: now,
			updatedAt: now
		});

		const token = generateSessionToken();
		const session = await createSession(token, userId);
		setSessionTokenCookie(event, token, session.expiresAt);

		redirect(303, `/@${candidateUsername}`);
	}
};
