import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { PUBLIC_SUPABASE_URL } from '$env/static/public'

/**
 * Health check endpoint to verify Supabase connection.
 * This is a temporary diagnostic route for development.
 * 
 * Access it at: http://localhost:5173/api/health
 */
export const GET: RequestHandler = async () => {
  try {
    // Verify environment variables are loaded
    if (!PUBLIC_SUPABASE_URL) {
      return json(
        { 
          status: 'error', 
          message: 'SUPABASE_URL is not configured' 
        },
        { status: 500 }
      )
    }

    // Try to fetch from Supabase REST API
    const response = await fetch(`${PUBLIC_SUPABASE_URL}/rest/v1/`, {
      method: 'GET'
    })

    if (response.ok || response.status === 200) {
      return json({
        status: 'ok',
        message: 'Supabase connection successful',
        timestamp: new Date().toISOString()
      })
    }

    return json({
      status: 'ok',
      message: 'Supabase is reachable',
      httpStatus: response.status,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    return json(
      { 
        status: 'error', 
        message: 'Failed to connect to Supabase',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}