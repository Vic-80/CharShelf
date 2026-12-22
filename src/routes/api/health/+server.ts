import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { sql } from 'drizzle-orm';

export const GET: RequestHandler = async () => {
	const checks = {
		database_connection: false,
		schema_ready: false
	};

	try {
		await db.run(sql`SELECT 1`);
		checks.database_connection = true;
		checks.schema_ready = true;

		return json(
			{
				status: 'ok',
				checks,
				timestamp: new Date().toISOString()
			},
			{ status: 200 }
		);
	} catch (error) {
		return json(
			{
				status: 'error',
				message: 'Health check failed',
				details: error instanceof Error ? error.message : 'Unknown error',
				checks
			},
			{ status: 500 }
		);
	}
};
