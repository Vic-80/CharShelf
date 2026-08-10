/**
 * Database types for PaperShelf.
 * These match the schema defined in supabase/migrations/001_initial_schema.sql
 * 
 * In the future, we can auto-generate these with:
 * npx supabase gen types typescript --project-id=YOUR_PROJECT_ID > src/lib/types/database.ts
 */

// ============================================
// ENUMS & UNIONS
// ============================================

export type WorkType = 'movie' | 'series' | 'anime' | 'game' | 'book'

// ============================================
// TABLE INTERFACES
// ============================================

/**
 * Public user profile.
 * Table: profiles
 * One per registered user. Linked to Supabase Auth.
 */
export interface Profile {
  id: string
  username: string
  created_at: string
}

/**
 * Library work (movie, series, anime, game, or book).
 * Table: works
 */
export interface Work {
  id: string
  user_id: string
  title: string
  type: WorkType
  synopsis: string | null
  notes: string | null
  year: number | null
  ascii_art: string | null
  ascii_metadata: AsciiMetadata | null
  created_at: string
  updated_at: string
}

// ============================================
// METADATA TYPES
// ============================================

/**
 * Parameters used to generate the ASCII art.
 * Stored as JSONB in the ascii_metadata column.
 */
export interface AsciiMetadata {
  columns: number
  charset: string
  contrast: number
  inverted: boolean
  original_width?: number
  original_height?: number
}

// ============================================
// FORM / INPUT TYPES
// ============================================

/**
 * Data required to create a new work.
 * Used in the "Add Work" form.
 */
export interface WorkCreateInput {
  title: string
  type: WorkType
  synopsis?: string
  notes?: string
  year?: number
  ascii_art?: string
  ascii_metadata?: AsciiMetadata
}

/**
 * Data that can be updated on an existing work.
 * All fields are optional for partial updates.
 */
export interface WorkUpdateInput {
  title?: string
  type?: WorkType
  synopsis?: string
  notes?: string
  year?: number
  ascii_art?: string
  ascii_metadata?: AsciiMetadata
}

// ============================================
// QUERY / FILTER TYPES
// ============================================

/**
 * Filters for querying the works table.
 */
export interface WorkFilters {
  search?: string
  type?: WorkType
  sortBy?: 'title' | 'created_at' | 'year' | 'updated_at'
  sortOrder?: 'asc' | 'desc'
}

// ============================================
// CONSTANTS
// ============================================

export const WORK_TYPES: { value: WorkType; label: string }[] = [
  { value: 'movie', label: 'Movie' },
  { value: 'series', label: 'Series' },
  { value: 'anime', label: 'Anime' },
  { value: 'game', label: 'Game' },
  { value: 'book', label: 'Book' },
]

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
  game: 'Game',
  book: 'Book',
}