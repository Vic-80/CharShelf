/**
 * Database types for PaperShelf.
 * These will be updated as we add more tables.
 * 
 * In the future, we can auto-generate these with:
 * npx supabase gen types typescript --project-id=YOUR_PROJECT_ID
 */

export type WorkType = 'movie' | 'series' | 'anime' | 'game' | 'book'

export interface Profile {
  id: string
  username: string
  created_at: string
}

export interface Work {
  id: string
  user_id: string
  title: string
  type: WorkType
  synopsis: string | null
  notes: string | null
  year: number | null
  ascii_art: string | null
  ascii_metadata: Record<string, unknown> | null
  created_at: string
  updated_at: string
}