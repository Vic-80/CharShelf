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
