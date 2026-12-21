import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import type { AsciiMetadata, WorkType } from '../../types/database';

export const users = sqliteTable('users', {
	id: text('id').primaryKey(),
	email: text('email').notNull().unique(),
	username: text('username').notNull().unique(),
	passwordHash: text('password_hash').notNull(),
	createdAt: text('created_at').notNull(),
	updatedAt: text('updated_at').notNull()
});

export const sessions = sqliteTable('sessions', {
	// The id stores the SHA-256 hash of the plain session token, never the token itself
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => users.id, { onDelete: 'cascade' }),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
});

export const works = sqliteTable('works', {
	id: text('id').primaryKey(),
	userId: text('user_id')
		.notNull()
		.references(() => users.id, { onDelete: 'cascade' }),
	title: text('title').notNull(),
	type: text('type').$type<WorkType>().notNull(),
	synopsis: text('synopsis'),
	notes: text('notes'),
	year: integer('year'),
	asciiArt: text('ascii_art'),
	asciiMetadata: text('ascii_metadata', { mode: 'json' }).$type<AsciiMetadata>(),
	createdAt: text('created_at').notNull(),
	updatedAt: text('updated_at').notNull()
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type Work = typeof works.$inferSelect;
export type NewWork = typeof works.$inferInsert;
