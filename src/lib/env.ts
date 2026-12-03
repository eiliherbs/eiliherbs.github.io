export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

export const isSupabaseConfigured = supabaseUrl.length > 0 && supabaseAnonKey.length > 0

/**
 * True only when VITE_DEMO_MODE is the string "true".
 * `npm run dev` sets that in .env.development. Production builds do not.
 */
export const isDemoEnabled = import.meta.env.VITE_DEMO_MODE === 'true'
