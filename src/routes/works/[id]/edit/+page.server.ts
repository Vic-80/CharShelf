import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { works } from '$lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { validateTitle, validateYear } from '$lib/utils/validation';
import { isValidAsciiHtml } from '$lib/utils/sanitizeAscii';
import type { WorkType, AsciiMetadata } from '$lib/types/database';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) {
		redirect(303, '/auth/login');
	}

	const work = await db
		.select()
		.from(works)
		.where(and(eq(works.id, params.id), eq(works.userId, locals.user.id)))
		.get();

	if (!work) {
		error(404, 'Obra no encontrada');
	}

	return {
		username: locals.user.username,
		work: {
			id: work.id,
			title: work.title,
			type: work.type,
			year: work.year,
			synopsis: work.synopsis,
			notes: work.notes,
			ascii_art: work.asciiArt,
			ascii_metadata: work.asciiMetadata
		}
	};
};

export const actions: Actions = {
	update: async ({ params, request, locals }) => {
		if (!locals.user) return fail(401, { error: 'auth.validation.notAuthenticated' });

		const formData = await request.formData();
		const title = String(formData.get('title') ?? '').trim();
		const type = String(formData.get('type') ?? 'movie') as WorkType;
		const yearRaw = formData.get('year');
		const year = yearRaw ? Number(yearRaw) : null;
		const synopsis = String(formData.get('synopsis') ?? '').trim() || null;
		const notes = String(formData.get('notes') ?? '').trim() || null;
		const asciiArt = String(formData.get('ascii_art') ?? '') || null;
		const asciiMetadataRaw = String(formData.get('ascii_metadata') ?? '');

		const titleError = validateTitle(title);
		if (titleError) return fail(400, { error: titleError });

		if (year !== null) {
			const yearError = validateYear(year);
			if (yearError) return fail(400, { error: yearError });
		}

		if (asciiArt && !isValidAsciiHtml(asciiArt)) {
			return fail(400, { error: 'workForm.errors.invalidAscii' });
		}

		let asciiMetadata: AsciiMetadata | null = null;
		if (asciiMetadataRaw) {
			try {
				asciiMetadata = JSON.parse(asciiMetadataRaw);
			} catch {
				asciiMetadata = null;
			}
		}

		const now = new Date().toISOString();

		await db
			.update(works)
			.set({
				title,
				type,
				year,
				synopsis,
				notes,
				asciiArt,
				asciiMetadata,
				updatedAt: now
			})
			.where(and(eq(works.id, params.id), eq(works.userId, locals.user.id)));

		redirect(303, `/@${locals.user.username}?work=${params.id}`);
	},
	delete: async ({ params, locals }) => {
		if (!locals.user) return fail(401, { error: 'auth.validation.notAuthenticated' });

		await db.delete(works).where(and(eq(works.id, params.id), eq(works.userId, locals.user.id)));

		redirect(303, `/@${locals.user.username}`);
	}
};
