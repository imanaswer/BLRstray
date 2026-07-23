import { createClient } from '@supabase/supabase-js'

// Fallbacks keep builds/prerenders alive when env vars are missing (e.g. a
// misconfigured deploy) — the app then renders its "couldn't load events"
// notice at runtime instead of failing the whole build.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://unconfigured.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'unconfigured',
)
