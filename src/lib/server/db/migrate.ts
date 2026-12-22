import { migrate } from 'drizzle-orm/libsql/migrator';
import { db } from './index';

async function runMigrations() {
	await migrate(db, { migrationsFolder: './drizzle' });
	process.exit(0);
}

runMigrations().catch((error) => {
	console.error('Migration failed:', error);
	process.exit(1);
});
