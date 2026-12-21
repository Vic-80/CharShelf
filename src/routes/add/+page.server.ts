import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { works } from '$lib/server/db/schema';
import { validateTitle, validateYear } from '$lib/utils/validation';
import { isValidAsciiHtml } from '$lib/utils/sanitizeAscii';
import type { WorkType, AsciiMetadata } from '$lib/types/database';
import { randomUUID } from 'node:crypto';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/auth/login');
	}
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'auth.validation.notAuthenticated' });
		}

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

		const workId = randomUUID();
		const now = new Date().toISOString();

		await db.insert(works).values({
			id: workId,
			userId: locals.user.id,
			title,
			type,
			year,
			synopsis,
			notes,
			asciiArt,
			asciiMetadata,
			createdAt: now,
			updatedAt: now
		});

		redirect(303, `/@${locals.user.username}?work=${workId}`);
	}
};
