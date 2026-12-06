import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isConfigured = Boolean(url && anonKey)

// Only the public URL and publishable key ever reach the browser (section 15).
export const supabase = createClient(url ?? 'http://127.0.0.1:54321', anonKey ?? 'missing-key', {
  auth: {
    flowType: 'pkce',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

export const RECORDINGS_BUCKET = 'recordings'

// Asks Auth whether the Google provider is switched on, so the sign-in page can explain
// instead of redirecting to a raw "provider is not enabled" error. Returns null when the
// settings cannot be read, in which case the caller just tries the redirect.
export async function isGoogleEnabled(): Promise<boolean | null> {
  try {
    const res = await fetch(`${url ?? 'http://127.0.0.1:54321'}/auth/v1/settings`, {
      headers: { apikey: anonKey ?? '' },
    })
    if (!res.ok) return null
    const body = (await res.json()) as { external?: { google?: boolean } }
    return body.external?.google ?? null
  } catch {
    return null
  }
}

export const config = {
  devLogin: import.meta.env.VITE_ENABLE_DEV_LOGIN === 'true',
  supportEmail: (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) ?? 'support@example.com',
  policyVersion: (import.meta.env.VITE_POLICY_VERSION as string | undefined) ?? '2026-10-31',
}
