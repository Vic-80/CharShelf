import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { WorkType } from '$lib/types/database';

/**
 * Loads a public profile and all its works.
 * Both profiles and works are publicly readable (RLS select_all),
 * so this page works for anonymous visitors and owners alike.
 */
export const load: PageServerLoad = async ({ params, locals }) => {
	const username = params.username.toLowerCase();

	// Fetch the profile by username
	const { data: profile, error: profileError } = await locals.supabase
		.from('profiles')
		.select('id, username, created_at')
		.eq('username', username)
		.maybeSingle();

	if (profileError || !profile) {
		error(404, 'Profile not found');
	}

	// Fetch all works for this user (public read), newest first
	const { data: works, error: worksError } = await locals.supabase
		.from('works')
		.select('*')
		.eq('user_id', profile.id)
		.order('created_at', { ascending: false });

	if (worksError) {
		error(500, 'Error loading works');
	}

	const typedWorks = (works ?? []).map((w) => ({
		id: w.id as string,
		title: w.title as string,
		type: w.type as WorkType,
		year: (w.year as number | null) ?? null,
		synopsis: (w.synopsis as string | null) ?? null,
		notes: (w.notes as string | null) ?? null,
		created_at: w.created_at as string,
		updated_at: w.updated_at as string,
		ascii_art: (w.ascii_art as string | null) ?? null
	}));

	return {
		profile: {
			id: profile.id as string,
			username: profile.username as string,
			created_at: profile.created_at as string
		},
		works: typedWorks,
		isOwner: locals.user?.id === profile.id
	};
};
