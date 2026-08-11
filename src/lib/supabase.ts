import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_URL } from '$env/static/public';
import { createBrowserClient } from '@supabase/ssr';

/**
 * Supabase browser client.
 * Uses @supabase/ssr so the session is stored in COOKIES
 * (instead of localStorage). This allows server-side code
 * (load functions, actions) to read the same session.
 */
export const supabase = createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);
