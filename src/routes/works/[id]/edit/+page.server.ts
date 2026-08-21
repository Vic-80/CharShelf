import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { WorkType } from '$lib/types/database';
import type { AsciiMetadata } from '$lib/types/database';

/**
 * Loads a work for editing.
 * SECURITY: Only the owner can access this page.
 * Returns 404 (not 403) to avoid leaking work existence to non-owners.
 */
export const load: PageServerLoad = async ({ params, locals }) => {
	// Must be authenticated
	if (!locals.user) {
		redirect(303, '/auth/login');
	}

	const { data, error: fetchError } = await locals.supabase
		.from('works')
		.select('*')
		.eq('id', params.id)
		.maybeSingle();

	// 404 if missing OR if not the owner (no existence leak)
	if (fetchError || !data || data.user_id !== locals.user.id) {
		error(404, 'Obra no encontrada');
	}

	const { data: profile } = await locals.supabase
		.from('profiles')
		.select('username')
		.eq('id', locals.user.id)
		.single();

	return {
		username: profile?.username ?? null,
		work: {
			id: data.id as string,
			title: data.title as string,
			type: data.type as WorkType,
			year: (data.year as number | null) ?? null,
			synopsis: (data.synopsis as string | null) ?? null,
			notes: (data.notes as string | null) ?? null,
			ascii_art: (data.ascii_art as string | null) ?? null,
			ascii_metadata: (data.ascii_metadata as AsciiMetadata | null) ?? null
		}
	};
};
