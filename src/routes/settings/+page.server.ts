import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { validateUsername } from '$lib/utils/usernameValidation';
import { hashPassword, verifyPassword } from '$lib/server/auth/password';
import { deleteSessionTokenCookie } from '$lib/server/auth/cookies';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/auth/login');
	}
	return {
		email: locals.user.email,
		username: locals.user.username
	};
};

function validateEmail(value: string): string | null {
	if (!value.trim()) return 'auth.validation.emailRequired';
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailRegex.test(value)) return 'auth.validation.emailInvalid';
	return null;
}

export const actions: Actions = {
	updateUsername: async ({ request, locals }) => {
		if (!locals.user)
			return fail(401, { updateUsername: { error: 'auth.validation.notAuthenticated' } });

		const formData = await request.formData();
		const username = String(formData.get('username') ?? '')
			.trim()
			.toLowerCase();

		const validation = validateUsername(username);
		if (!validation.valid) {
			return fail(400, { updateUsername: { error: validation.message } });
		}

		if (username === locals.user.username) {
			return fail(400, { updateUsername: { error: 'auth.validation.usernameUnchanged' } });
		}

		const taken = await db
			.select({ id: users.id })
			.from(users)
			.where(eq(users.username, username))
			.get();
		if (taken) {
			return fail(400, { updateUsername: { error: 'auth.validation.usernameTaken' } });
		}

		await db
			.update(users)
			.set({ username, updatedAt: new Date().toISOString() })
			.where(eq(users.id, locals.user.id));

		return { updateUsername: { success: true, username } };
	},

	changeEmail: async ({ request, locals }) => {
		if (!locals.user)
			return fail(401, { changeEmail: { error: 'auth.validation.notAuthenticated' } });
		const formData = await request.formData();
		const email = String(formData.get('email') ?? '')
			.trim()
			.toLowerCase();
		const validationError = validateEmail(email);
		if (validationError) return fail(400, { changeEmail: { error: validationError } });
		if (email === locals.user.email) {
			return fail(400, { changeEmail: { error: 'settings.sections.email.unchanged' } });
		}
		const taken = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).get();
		if (taken) {
			return fail(400, { changeEmail: { error: 'settings.sections.email.alreadyRegistered' } });
		}
		await db
			.update(users)
			.set({ email, updatedAt: new Date().toISOString() })
			.where(eq(users.id, locals.user.id));
		return { changeEmail: { success: true } };
	},
	changePassword: async ({ request, locals }) => {
		if (!locals.user)
			return fail(401, { changePassword: { error: 'auth.validation.notAuthenticated' } });
		const formData = await request.formData();
		const currentPassword = String(formData.get('currentPassword') ?? '');
		const newPassword = String(formData.get('newPassword') ?? '');
		const confirmPassword = String(formData.get('confirmPassword') ?? '');
		if (newPassword.length < 6)
			return fail(400, { changePassword: { error: 'settings.sections.password.minLength' } });
		if (newPassword !== confirmPassword)
			return fail(400, { changePassword: { error: 'settings.sections.password.mismatch' } });
		const user = await db.select().from(users).where(eq(users.id, locals.user.id)).get();
		if (!user) return fail(400, { changePassword: { error: 'auth.errors.unexpected' } });
		const validPassword = await verifyPassword(currentPassword, user.passwordHash);
		if (!validPassword)
			return fail(400, { changePassword: { error: 'settings.sections.password.wrongCurrent' } });
		const newHash = await hashPassword(newPassword);
		await db
			.update(users)
			.set({ passwordHash: newHash, updatedAt: new Date().toISOString() })
			.where(eq(users.id, locals.user.id));
		return { changePassword: { success: true } };
	},
	deleteAccount: async (event) => {
		const { request, locals } = event;
		if (!locals.user)
			return fail(401, { deleteAccount: { error: 'auth.validation.notAuthenticated' } });
		const formData = await request.formData();
		const typedUsername = String(formData.get('usernameConfirmation') ?? '')
			.trim()
			.toLowerCase();
		if (typedUsername !== locals.user.username.toLowerCase()) {
			return fail(400, { deleteAccount: { error: 'settings.sections.delete.mismatch' } });
		}
		await db.delete(users).where(eq(users.id, locals.user.id));
		deleteSessionTokenCookie(event);
		redirect(303, '/');
	}
};
