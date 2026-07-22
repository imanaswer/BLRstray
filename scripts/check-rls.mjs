// Verifies RLS: anon insert lands pending & is invisible; forcing approved fails.
// Run: node --env-file=.env.local scripts/check-rls.mjs
// Leaves one pending row titled RLS-CHECK ... — delete it in the dashboard.
import { createClient } from '@supabase/supabase-js'
import assert from 'node:assert'

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
const title = `RLS-CHECK ${Math.random().toString(36).slice(2, 8)}`
const row = {
  title, category: 'other', start_at: new Date(Date.now() + 864e5).toISOString(),
  venue_name: 'Test Venue', lat: 12.97, lng: 77.59,
}

const ins = await db.from('events').insert(row)
assert.equal(ins.error, null, `pending insert should succeed: ${ins.error?.message}`)

const sel = await db.from('events').select('id').eq('title', title)
assert.equal(sel.data.length, 0, 'pending row must be invisible to anon select')

const forced = await db.from('events').insert({ ...row, status: 'approved' })
assert.notEqual(forced.error, null, 'inserting status=approved must be rejected')

console.log('RLS OK: insert→pending, pending invisible, approved-insert blocked')
