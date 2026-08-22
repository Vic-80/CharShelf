import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { validateUsername, checkUsernameAvailability } from '$lib/utils/usernameValidation';
import { adminDeleteUser } from '$lib/supabaseAdmin';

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

function validateEmail(value: string): string | null {
	if (!value.trim()) {
		return 'auth.validation.emailRequired';
	}

	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailRegex.test(value)) {
		return 'auth.validation.emailInvalid';
	}

	return null;
}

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
			return fail(400, {
				updateUsername: { error: validation.message || 'auth.validation.usernameFormat' }
			});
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
	},

	changeEmail: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { changeEmail: { error: 'auth.validation.notAuthenticated' } });
		}

		const formData = await request.formData();
		const rawEmail = formData.get('email');
		const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';

		const validationError = validateEmail(email);
		if (validationError) {
			return fail(400, { changeEmail: { error: validationError } });
		}

		const currentEmail = (locals.user.email ?? '').toLowerCase();
		if (email === currentEmail) {
			return fail(400, { changeEmail: { error: 'settings.email.unchanged' } });
		}

		const { error } = await locals.supabase.auth.updateUser({ email });

		if (error) {
			const message = error.message.toLowerCase();
			const isAlreadyRegistered =
				message.includes('already') ||
				message.includes('registered') ||
				error.code === 'email_exists' ||
				error.code === 'email_taken';

			if (isAlreadyRegistered) {
				return fail(400, { changeEmail: { error: 'settings.email.alreadyRegistered' } });
			}

			return fail(500, { changeEmail: { error: 'auth.errors.unexpected' } });
		}

		// Supabase sends a confirmation email to the new address.
		// The current email remains active until the new one is confirmed.
		return { changeEmail: { success: true } };
	},

	changePassword: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { changePassword: { error: 'auth.validation.notAuthenticated' } });
		}

		const email = locals.user.email;
		if (!email) {
			return fail(400, { changePassword: { error: 'auth.errors.unexpected' } });
		}

		const formData = await request.formData();
		const currentPassword = String(formData.get('currentPassword') ?? '');
		const newPassword = String(formData.get('newPassword') ?? '');
		const confirmPassword = String(formData.get('confirmPassword') ?? '');

		if (newPassword.length < 6) {
			return fail(400, { changePassword: { error: 'settings.password.minLength' } });
		}

		if (newPassword !== confirmPassword) {
			return fail(400, { changePassword: { error: 'settings.password.mismatch' } });
		}

		const { error: reauthError } = await locals.supabase.auth.signInWithPassword({
			email,
			password: currentPassword
		});

		if (reauthError) {
			return fail(400, { changePassword: { error: 'settings.password.wrongCurrent' } });
		}

		const { error: updateError } = await locals.supabase.auth.updateUser({
			password: newPassword
		});

		if (updateError) {
			return fail(500, { changePassword: { error: 'auth.errors.unexpected' } });
		}

		return { changePassword: { success: true } };
	},

	deleteAccount: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { deleteAccount: { error: 'auth.validation.notAuthenticated' } });
		}

		const formData = await request.formData();
		const rawConfirmation = formData.get('usernameConfirmation');
		const typedUsername =
			typeof rawConfirmation === 'string' ? rawConfirmation.trim().toLowerCase() : '';

		const { data: currentProfile } = await locals.supabase
			.from('profiles')
			.select('username')
			.eq('id', locals.user.id)
			.single();

		const currentUsername = currentProfile?.username ?? null;

		if (!currentUsername || typedUsername !== currentUsername.toLowerCase()) {
			return fail(400, { deleteAccount: { error: 'settings.delete.mismatch' } });
		}

		const result = await adminDeleteUser(locals.user.id);

		if (result.error === 'missing_key') {
			return fail(500, { deleteAccount: { error: 'settings.delete.missingKey' } });
		}

		if (result.error === 'delete_failed') {
			return fail(500, { deleteAccount: { error: 'settings.delete.failed' } });
		}

		// Sign out the current session, then redirect home.
		// The database ON DELETE CASCADE removes profile and works rows.
		await locals.supabase.auth.signOut();
		redirect(303, '/');
	}
};
