/**
 * Server-only Supabase admin client.
 *
 * SECURITY: Uses the service_role key, which BYPASSES Row Level Security.
 * This module must ONLY be imported from server-side code (form actions,
 * +page.server.ts, +server.ts). Never import it from +page.svelte or any
 * module that ships to the browser, or the key will leak.
 */
import { createClient } from '@supabase/supabase-js';
import { env } from '$env/dynamic/private';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';

export type AdminDeleteResult =
	{ error: null } | { error: 'missing_key' } | { error: 'delete_failed' };

/**
 * Deletes an auth user via the Supabase admin API.
 *
 * The admin client is created lazily ONLY when the service_role key is
 * present. This keeps `vite build` and `svelte-check` from failing when
 * SUPABASE_SERVICE_ROLE_KEY is not set in the build environment (CI,
 * Cloudflare Pages).
 */
export async function adminDeleteUser(userId: string): Promise<AdminDeleteResult> {
	const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

	if (!serviceRoleKey) {
		return { error: 'missing_key' };
	}

	const supabaseAdmin = createClient(PUBLIC_SUPABASE_URL, serviceRoleKey, {
		auth: { persistSession: false }
	});

	const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

	if (error) {
		return { error: 'delete_failed' };
	}

	return { error: null };
}
