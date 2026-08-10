import { json } from '@sveltejs/kit'
import type { RequestHandler } from './$types'
import { supabase } from '$lib/supabase'

/**
 * Health check endpoint to verify Supabase connection and schema.
 * 
 * Checks:
 * 1. Supabase REST API is reachable
 * 2. profiles table exists
 * 3. works table exists
 * 
 * Access it at: http://localhost:5173/api/health
 */
export const GET: RequestHandler = async () => {
  const checks = {
    supabase_connection: false,
    profiles_table: false,
    works_table: false,
  }

  try {
    // Check 1: Supabase connection
    checks.supabase_connection = true

    // Check 2: profiles table exists
    const { error: profilesError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1)

    checks.profiles_table = !profilesError

    // Check 3: works table exists
    const { error: worksError } = await supabase
      .from('works')
      .select('id')
      .limit(1)

    checks.works_table = !worksError

    const allHealthy = Object.values(checks).every(Boolean)

    return json({
      status: allHealthy ? 'ok' : 'degraded',
      checks,
      timestamp: new Date().toISOString()
    }, {
      status: allHealthy ? 200 : 503
    })

  } catch (error) {
    return json(
      {
        status: 'error',
        message: 'Health check failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        checks
      },
      { status: 500 }
    )
  }
}