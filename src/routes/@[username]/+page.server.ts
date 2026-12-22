import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { users, works } from '$lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';
import type { WorkType } from '$lib/types/database';

export const load: PageServerLoad = async ({ params, locals }) => {
	const username = params.username.toLowerCase();

	const profile = await db.select().from(users).where(eq(users.username, username)).get();
	if (!profile) {
		error(404, 'Profile not found');
	}

	const userWorks = await db
		.select()
		.from(works)
		.where(eq(works.userId, profile.id))
		.orderBy(desc(works.createdAt));

	const typedWorks = userWorks.map((w) => ({
		id: w.id,
		title: w.title,
		type: w.type as WorkType,
		year: w.year,
		synopsis: w.synopsis,
		notes: w.notes,
		created_at: w.createdAt,
		updated_at: w.updatedAt,
		ascii_art: w.asciiArt
	}));

	return {
		profile: {
			id: profile.id,
			username: profile.username,
			created_at: profile.createdAt
		},
		works: typedWorks,
		isOwner: locals.user?.id === profile.id
	};
};
