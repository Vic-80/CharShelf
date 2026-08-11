import { createSupabaseServerClient } from '$lib/supabaseServer';
import type { Handle } from '@sveltejs/kit';

/**
 * Runs on EVERY request.
 * Creates a server-side Supabase client bound to cookies,
 * refreshes the session, and exposes it via event.locals.
 *
 * After this hook, any load function can use:
 *   locals.supabase / locals.session / locals.user
 */
export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createSupabaseServerClient(event.cookies);

	const {
		data: { session }
	} = await event.locals.supabase.auth.getSession();

	event.locals.session = session;
	event.locals.user = session?.user ?? null;

	return resolve(event, {
		filterSerializedResponseHeaders: (name) => name === 'set-cookie' || name === 'content-range'
	});
};
