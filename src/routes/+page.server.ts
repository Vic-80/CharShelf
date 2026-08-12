import type { PageServerLoad } from './$types';
import type { WorkType } from '$lib/types/database';

/**
 * Loads either:
 * - All works for the authenticated user (library view)
 * - Nothing (landing page for anonymous visitors)
 */
export const load: PageServerLoad = async ({ parent, locals }) => {
	const { user } = await parent();

	if (!user) {
		// Anonymous visitor → landing page (no data needed)
		return { user: null, works: [] };
	}

	// Authenticated user → load their library
	const { data, error } = await locals.supabase
		.from('works')
		.select('*')
		.eq('user_id', user.id)
		.order('created_at', { ascending: false });

	if (error) {
		console.error('Error loading works:', error);
		return { user, works: [] };
	}

	const works = (data ?? []).map((work) => ({
		id: work.id as string,
		title: work.title as string,
		type: work.type as WorkType,
		year: (work.year as number | null) ?? null,
		created_at: work.created_at as string,
		ascii_art: (work.ascii_art as string | null) ?? null
	}));

	return { user, works };
};
