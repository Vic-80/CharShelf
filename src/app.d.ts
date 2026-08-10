// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
    namespace App {
        // interface Error {}
        // interface Locals {}
        // interface PageData {}
        // interface PageState {}
        // interface Platform {}
    }
}

// Environment variables type declarations
declare module '$env/static/public' {
    export const PUBLIC_SUPABASE_URL: string
    export const PUBLIC_SUPABASE_ANON_KEY: string
}

declare module '$env/static/private' {
    // Add private env vars here later if needed
    // export const SUPABASE_SERVICE_ROLE_KEY: string
}

export {}