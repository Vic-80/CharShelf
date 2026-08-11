import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { WorkType } from '$lib/types/database';

/**
 * Loads a single work by ID for the detail page.
 * Works are publicly readable (RLS: works_select_all),
 * so this page works for both owners and anonymous visitors.
 */
export const load: PageServerLoad = async ({ params, locals }) => {
	const { data, error: fetchError } = await locals.supabase
		.from('works')
		.select('*, profiles(username)')
		.eq('id', params.id)
		.maybeSingle();

	if (fetchError || !data) {
		error(404, 'Obra no encontrada');
	}

	const profile = data.profiles as { username: string } | null;

	// Clean typed contract for the page component
	return {
		work: {
			id: data.id as string,
			title: data.title as string,
			type: data.type as WorkType,
			year: data.year as number | null,
			synopsis: data.synopsis as string | null,
			notes: data.notes as string | null,
			created_at: data.created_at as string,
			updated_at: data.updated_at as string,
			ownerUsername: profile?.username ?? null
		},
		isOwner: locals.user?.id === data.user_id
	};
};
