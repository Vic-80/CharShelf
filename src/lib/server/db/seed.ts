import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from './index';
import { users, works } from './schema';
import { hashPassword } from '../auth/password';
import type { AsciiMetadata } from '../../types/database';

function generateSampleAscii(primaryRgb: string, secondaryRgb: string): string {
	const lines: string[] = [];
	const width = 38;
	const height = 18;

	for (let y = 0; y < height; y++) {
		let line = '';
		for (let x = 0; x < width; x++) {
			const isBorder = y === 0 || y === height - 1 || x === 0 || x === width - 1;
			const isCenter = Math.abs(x - width / 2) < 8 && Math.abs(y - height / 2) < 4;

			if (isBorder) {
				line += `<span style="color:rgb(${primaryRgb})">█</span>`;
			} else if (isCenter) {
				line += `<span style="color:rgb(${secondaryRgb})">▓</span>`;
			} else {
				line += `<span style="color:rgb(${primaryRgb})">░</span>`;
			}
		}
		lines.push(line);
	}

	return lines.join('\n');
}

async function seed() {
	const demoEmail = 'demo@charshelf.local';
	const demoUsername = 'demo';
	const now = new Date().toISOString();

	const existingUser = await db
		.select({ id: users.id })
		.from(users)
		.where(eq(users.username, demoUsername))
		.get();
	if (existingUser) {
		await db.delete(users).where(eq(users.id, existingUser.id));
	}

	const userId = randomUUID();
	const passwordHash = await hashPassword('demo1234');

	await db.insert(users).values({
		id: userId,
		email: demoEmail,
		username: demoUsername,
		passwordHash,
		createdAt: now,
		updatedAt: now
	});

	const defaultMetadata: AsciiMetadata = {
		columns: 38,
		charset: 'blocks',
		contrast: 1.2,
		inverted: false
	};

	const seedWorks = [
		{
			id: randomUUID(),
			userId,
			title: 'Blade Runner 2049',
			type: 'movie' as const,
			year: 2017,
			synopsis:
				'Thirty years after the events of the first film, a new Blade Runner discovers a long-buried secret.',
			notes: 'Masterpiece of visual atmospheric design and pacing.',
			asciiArt: generateSampleAscii('230,120,30', '40,160,220'),
			asciiMetadata: defaultMetadata,
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
			updatedAt: now
		},
		{
			id: randomUUID(),
			userId,
			title: 'Cowboy Bebop',
			type: 'anime' as const,
			year: 1998,
			synopsis:
				'The futuristic misadventures of an easygoing bounty hunter and his eccentric partners.',
			notes: 'Iconic Yoko Kanno soundtrack. The standard for 90s animation.',
			asciiArt: generateSampleAscii('200,40,40', '240,210,60'),
			asciiMetadata: defaultMetadata,
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
			updatedAt: now
		},
		{
			id: randomUUID(),
			userId,
			title: 'Dune',
			type: 'book' as const,
			year: 1965,
			synopsis: 'Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides.',
			notes: 'Foundational sci-fi worldbuilding. Incredible political depth.',
			asciiArt: generateSampleAscii('210,160,70', '130,80,20'),
			asciiMetadata: defaultMetadata,
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
			updatedAt: now
		},
		{
			id: randomUUID(),
			userId,
			title: 'Chrono Trigger',
			type: 'game' as const,
			year: 1995,
			synopsis:
				'A young man is accidentally propelled across historical eras to prevent an apocalyptic future.',
			notes: 'The peak of 16-bit RPG design and dual/triple tech mechanics.',
			asciiArt: generateSampleAscii('60,140,230', '180,60,200'),
			asciiMetadata: defaultMetadata,
			createdAt: now,
			updatedAt: now
		}
	];

	for (const work of seedWorks) {
		await db.insert(works).values(work);
	}

	process.exit(0);
}

seed().catch((error) => {
	console.error('Seed script failed:', error);
	process.exit(1);
});
