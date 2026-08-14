import { createSupabaseServerClient } from '$lib/supabaseServer';
import type { Handle } from '@sveltejs/kit';

/**
 * Runs on EVERY request.
 * Creates a server-side Supabase client bound to cookies,
 * verifies the user via getUser() (server-authenticated),
 * and exposes it via event.locals.
 *
 * After this hook, any load function can use:
 *   locals.supabase / locals.session / locals.user
 *
 * Note: We use getUser() instead of getSession().user because
 * getUser() verifies the JWT against the Supabase Auth server,
 * while getSession() only reads the locally-stored cookie.
 * This eliminates the "insecure getSession()" warning.
 */
export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createSupabaseServerClient(event.cookies);

	// Verify the user against the Supabase Auth server.
	// This makes an HTTP request but guarantees the user is authentic.
	const {
		data: { user }
	} = await event.locals.supabase.auth.getUser();

	// Keep session available for code that needs access_token or refresh_token.
	const {
		data: { session }
	} = await event.locals.supabase.auth.getSession();

	event.locals.session = session;
	event.locals.user = user ?? null;

	return resolve(event, {
		filterSerializedResponseHeaders: (name) => name === 'set-cookie' || name === 'content-range'
	});
};
