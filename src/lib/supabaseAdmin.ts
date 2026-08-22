/**
 * Server-only Supabase admin client.
 *
 * SECURITY: Uses the service_role key, which BYPASSES Row Level Security.
 * This client must ONLY be imported from server-side code (form actions,
 * +page.server.ts, +server.ts). Never import it from +page.svelte or any
 * module that ships to the browser, or the key will leak.
 */
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_SERVICE_ROLE_KEY } from '$env/static/private';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';

export const supabaseAdmin = createClient(
	PUBLIC_SUPABASE_URL,
	SUPABASE_SERVICE_ROLE_KEY,
	{
		auth: {
			persistSession: false
		}
	}
);

export type AdminDeleteResult =
	| { error: null }
	| { error: 'missing_key' }
	| { error: 'delete_failed' };

/**
 * Deletes an auth user via the Supabase admin API.
 *
 * Guards against a missing service_role key so callers can fail safely
 * WITHOUT performing a partial deletion (profile/works cleanup happens
 * via the database's ON DELETE CASCADE once the auth user is removed).
 */
export async function adminDeleteUser(userId: string): Promise<AdminDeleteResult> {
	if (!SUPABASE_SERVICE_ROLE_KEY) {
		return { error: 'missing_key' };
	}

	const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

	if (error) {
		return { error: 'delete_failed' };
	}

	return { error: null };
}
