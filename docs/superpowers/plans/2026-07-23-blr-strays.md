# BLR Strays Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A map-first field guide to free events in Bangalore (sfrats.com clone): Leaflet map with emoji pins, filters, public submissions moderated via Supabase, About + For-AI pages.

**Architecture:** Next.js App Router app. The home page is a client component that fetches approved events straight from Supabase (anon key, RLS-guarded) and filters them client-side. Leaflet renders client-only via `next/dynamic`. Submissions insert as `pending`; a Next API route pings a Discord webhook. No custom backend beyond that route.

**Tech Stack:** Next.js (App Router, TS, src dir, plain CSS), @supabase/supabase-js, Leaflet + CARTO Voyager tiles, Nominatim geocoding, Vitest.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-07-23-blr-strays-design.md`. App lives at repo root.
- Categories (exact): `music 🎵, comedy 😂, art 🎨, market 🛒, books 📚, wellness 🧘, food 🍽️, film 🎬, party 🎉, workshop ✂️, tech 🔧, other 📅`.
- Price tiers (exact): `free` → "₹0", `free_entry` → "FREE ENTRY", `rsvp` → "RSVP NEEDED".
- Recurrence format: `weekly-<sun|mon|tue|wed|thu|fri|sat>` or null. No other forms in v1.
- DB constrains lat to [12.7, 13.3] and lng to [77.3, 77.9] (Bangalore bounds).
- RLS: anonymous SELECT only `status='approved'`; anonymous INSERT only `status='pending'`.
- Dependencies: ONLY next, react, react-dom, @supabase/supabase-js, leaflet (+ dev: typescript, @types/react, @types/node, @types/leaflet, vitest). No others.
- Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `DISCORD_WEBHOOK_URL` (optional).
- Copy/branding: "BLR STRAYS." wordmark, tagline "a working field guide to free events in Bengaluru", 🐕 mascot, paper `#f4efe6` / ink `#181614` / accent `#e8590c`.
- Commit after every task. Messages end with `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

---

### Task 1: Scaffold Next.js app + zine shell

**Files:**
- Create: `package.json`, `tsconfig.json`, `.gitignore`, `.env.local.example`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (placeholder), `public/manifest.json`

**Interfaces:**
- Produces: app shell with header nav (`/`, `/about`, `/agents`, `/post`, WhatsApp link) and global CSS classes `pin`, `pin-count`, `btn`, `badge`, `stamp` used by later tasks. Path alias `@/*` → `src/*`.

- [ ] **Step 1: Write config files**

`package.json`:
```json
{
  "name": "blr-strays",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "TZ=Asia/Kolkata vitest run"
  }
}
```

(The `TZ` pin matters: the date tests construct IST datetimes and assert "today"/"weekend" bucketing, which uses the local timezone — without the pin they fail on non-IST machines.)

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`.gitignore`:
```
node_modules/
.next/
.env*.local
next-env.d.ts
*.tsbuildinfo
```

`.env.local.example`:
```
NEXT_PUBLIC_SUPABASE_URL=https://YOURPROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
DISCORD_WEBHOOK_URL=
```

`public/manifest.json`:
```json
{
  "name": "BLR Strays",
  "short_name": "BLR Strays",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f4efe6",
  "theme_color": "#e8590c",
  "icons": []
}
```

- [ ] **Step 2: Install dependencies**

Run:
```bash
npm install next react react-dom @supabase/supabase-js leaflet
npm install -D typescript @types/react @types/node @types/leaflet vitest
```
Expected: installs succeed, `package-lock.json` created.

- [ ] **Step 3: Write the shell**

`src/app/layout.tsx`:
```tsx
import type { Metadata } from 'next'
import { Space_Mono } from 'next/font/google'
import Link from 'next/link'
import './globals.css'

const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'BLR STRAYS — a working field guide to free events in Bengaluru',
  description: 'Free and free-entry events around Bangalore, on a map.',
  manifest: '/manifest.json',
}

// ponytail: WhatsApp channel URL is a constant, not env — it changes never
// (not exported: Next.js rejects unknown exports from layout files at build time)
const WHATSAPP_CHANNEL = 'https://whatsapp.com/channel/REPLACE_ME'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={mono.className}>
        <header className="site-header">
          <Link href="/" className="wordmark">🐕 BLR STRAYS.</Link>
          <nav>
            <Link href="/about">ABOUT</Link>
            <Link href="/agents">FOR AI</Link>
            <a href={WHATSAPP_CHANNEL}>WHATSAPP</a>
            <Link href="/post" className="btn btn-accent">+ POST AN EVENT</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  )
}
```

`src/app/globals.css`:
```css
:root {
  --paper: #f4efe6;
  --ink: #181614;
  --accent: #e8590c;
}
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; }
body {
  background: var(--paper);
  color: var(--ink);
  /* zine paper grain, same trick as SF RATS */
  background-image: url("data:image/svg+xml;utf8,<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.6' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.094  0 0 0 0 0.086  0 0 0 0 0.075  0 0 0 0.08 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
}
a { color: var(--ink); text-decoration: none; }
.site-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 20px; border-bottom: 2px solid var(--ink);
  background: var(--paper); position: sticky; top: 0; z-index: 1000;
}
.site-header nav { display: flex; gap: 18px; align-items: center; letter-spacing: 0.12em; font-size: 13px; }
.wordmark { font-weight: 700; font-size: 20px; letter-spacing: 0.06em; }
.btn {
  border: 2px solid var(--ink); background: var(--paper); color: var(--ink);
  padding: 8px 14px; letter-spacing: 0.12em; font: inherit; cursor: pointer;
}
.btn-accent { background: var(--accent); color: #fff; border-color: var(--ink); box-shadow: 3px 3px 0 var(--ink); }
.badge { border: 1.5px solid var(--ink); padding: 1px 7px; font-size: 11px; letter-spacing: 0.08em; }
.stamp {
  position: absolute; top: 16px; left: 16px; z-index: 500; background: var(--paper);
  border: 2px solid var(--ink); box-shadow: 3px 3px 0 var(--ink);
  padding: 6px 12px; text-align: center; letter-spacing: 0.15em; font-size: 11px;
}
.stamp b { display: block; font-size: 26px; letter-spacing: 0; }
.pin {
  width: 44px; height: 44px; border-radius: 50%;
  background: var(--accent); border: 2.5px solid var(--ink);
  box-shadow: 2px 2px 0 rgba(24,22,20,.55);
  display: flex; align-items: center; justify-content: center;
  font-size: 20px; position: relative; cursor: pointer;
}
.pin-count {
  position: absolute; top: -6px; right: -6px; background: var(--ink); color: #fff;
  border-radius: 50%; min-width: 20px; height: 20px; font-size: 11px;
  display: flex; align-items: center; justify-content: center; padding: 0 4px;
}
.map-root { position: absolute; inset: 0; }
@media (max-width: 640px) {
  .site-header { flex-wrap: wrap; gap: 8px; }
  .site-header nav { gap: 12px; font-size: 11px; }
}
```

`src/app/page.tsx` (placeholder, replaced in Task 5):
```tsx
export default function Home() {
  return <main style={{ padding: 40 }}>map coming in Task 5</main>
}
```

- [ ] **Step 4: Verify dev server**

Run: `npm run dev` then load http://localhost:3000
Expected: paper-textured page, sticky header with 🐕 BLR STRAYS. wordmark, nav links, orange POST AN EVENT button. No console errors.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: scaffold Next.js app with zine shell"
```

---

### Task 2: Supabase schema, RLS + integration check script

**Files:**
- Create: `supabase/schema.sql`, `src/lib/supabase.ts`, `scripts/check-rls.mjs`, `.env.local` (untracked, from user's Supabase project)

**Interfaces:**
- Produces: `supabase` — a `SupabaseClient` from `@/lib/supabase`; an `events` table matching the `StrayEvent` type of Task 3.

- [ ] **Step 1: Write `supabase/schema.sql`**

```sql
create table events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '',
  category text not null check (category in
    ('music','comedy','art','market','books','wellness','food','film','party','workshop','tech','other')),
  start_at timestamptz not null,
  end_at timestamptz,
  recurrence text check (recurrence is null or recurrence ~ '^weekly-(sun|mon|tue|wed|thu|fri|sat)$'),
  venue_name text not null check (char_length(venue_name) between 2 and 120),
  address text not null default '',
  lat double precision not null check (lat between 12.7 and 13.3),
  lng double precision not null check (lng between 77.3 and 77.9),
  source_url text,
  price_tier text not null default 'free' check (price_tier in ('free','free_entry','rsvp')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table events enable row level security;

create policy "public read approved" on events
  for select using (status = 'approved');

create policy "public submit pending" on events
  for insert with check (status = 'pending');
```

- [ ] **Step 2: Apply schema** — in the Supabase project dashboard (SQL Editor), run the file's contents. Copy the project URL + anon key into `.env.local` (same keys as `.env.local.example`).

- [ ] **Step 3: Write `src/lib/supabase.ts`**

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
)
```

- [ ] **Step 4: Write `scripts/check-rls.mjs`** (the schema's test)

```js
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
```

- [ ] **Step 5: Run it**

Run: `node --env-file=.env.local scripts/check-rls.mjs`
Expected: `RLS OK: insert→pending, pending invisible, approved-insert blocked`. Then delete the RLS-CHECK row in the Supabase dashboard.

- [ ] **Step 6: Commit**

```bash
git add supabase/ src/lib/supabase.ts scripts/ && git commit -m "feat: events schema with RLS + check script"
```

---

### Task 3: Event domain + filter logic (TDD)

**Files:**
- Create: `src/lib/events.ts`, `src/lib/filters.ts`, `src/lib/filters.test.ts`, `vitest.config.ts`

**Interfaces:**
- Consumes: `supabase` from Task 2.
- Produces (used by every UI task):
  - `StrayEvent` interface, `Category`, `PriceTier` types
  - `CATEGORIES: Record<Category, string>` (emoji), `PRICE_LABELS: Record<PriceTier, string>`
  - `NEIGHBORHOODS: { name: string; lat: number; lng: number }[]`
  - `fetchApprovedEvents(): Promise<StrayEvent[]>`
  - `gcalUrl(e: StrayEvent): string`, `mapsUrl(e: StrayEvent): string`, `waShareUrl(e: StrayEvent): string`
  - `nextOccurrence(e: StrayEvent, from: Date): Date | null`
  - `type WhenFilter = 'all' | 'today' | 'week' | 'weekend'`
  - `interface Filters { when: WhenFilter; types: Category[]; near: { lat: number; lng: number } | null; search: string }`
  - `filterEvents(events: StrayEvent[], f: Filters, now: Date): StrayEvent[]` (5 km radius for `near`)

- [ ] **Step 1: Write `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
})
```

- [ ] **Step 2: Write `src/lib/events.ts`**

```ts
import { supabase } from './supabase'

export const CATEGORIES = {
  music: '🎵', comedy: '😂', art: '🎨', market: '🛒', books: '📚', wellness: '🧘',
  food: '🍽️', film: '🎬', party: '🎉', workshop: '✂️', tech: '🔧', other: '📅',
} as const
export type Category = keyof typeof CATEGORIES

export type PriceTier = 'free' | 'free_entry' | 'rsvp'
export const PRICE_LABELS: Record<PriceTier, string> = {
  free: '₹0', free_entry: 'FREE ENTRY', rsvp: 'RSVP NEEDED',
}

export interface StrayEvent {
  id: string
  title: string
  description: string
  category: Category
  start_at: string
  end_at: string | null
  recurrence: string | null
  venue_name: string
  address: string
  lat: number
  lng: number
  source_url: string | null
  price_tier: PriceTier
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export const NEIGHBORHOODS = [
  { name: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
  { name: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { name: 'HSR Layout', lat: 12.9121, lng: 77.6446 },
  { name: 'Jayanagar', lat: 12.925, lng: 77.5938 },
  { name: 'Malleshwaram', lat: 13.0031, lng: 77.5643 },
  { name: 'Whitefield', lat: 12.9698, lng: 77.7499 },
  { name: 'Church Street / MG Rd', lat: 12.9755, lng: 77.6068 },
]

export async function fetchApprovedEvents(): Promise<StrayEvent[]> {
  const { data, error } = await supabase.from('events').select('*').order('start_at')
  if (error) throw new Error(error.message)
  return (data ?? []) as StrayEvent[]
}

const fmtGcal = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')

export function gcalUrl(e: StrayEvent): string {
  const start = new Date(e.start_at)
  const end = e.end_at ? new Date(e.end_at) : new Date(start.getTime() + 2 * 3600e3)
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${fmtGcal(start)}/${fmtGcal(end)}`,
    details: e.description + (e.source_url ? `\n${e.source_url}` : ''),
    location: [e.venue_name, e.address].filter(Boolean).join(', '),
  })
  return `https://www.google.com/calendar/render?${p}`
}

export const mapsUrl = (e: StrayEvent) => `https://www.google.com/maps?q=${e.lat},${e.lng}`

export const waShareUrl = (e: StrayEvent) =>
  `https://wa.me/?text=${encodeURIComponent(
    `${CATEGORIES[e.category]} ${e.title} — ${e.venue_name}. Free event via BLR Strays 🐕`,
  )}`
```

- [ ] **Step 3: Write the failing tests `src/lib/filters.test.ts`**

```ts
import { describe, expect, test } from 'vitest'
import type { StrayEvent } from './events'
import { filterEvents, nextOccurrence, type Filters } from './filters'

const base: StrayEvent = {
  id: '1', title: 'Cubbon Reads', description: 'silent reading', category: 'books',
  start_at: '2026-08-01T10:00:00+05:30', end_at: null, recurrence: null,
  venue_name: 'Cubbon Park', address: 'Kasturba Rd', lat: 12.9763, lng: 77.5929,
  source_url: null, price_tier: 'free', status: 'approved', created_at: '2026-07-01T00:00:00Z',
}
const ev = (o: Partial<StrayEvent>): StrayEvent => ({ ...base, ...o })
const now = new Date('2026-07-23T12:00:00+05:30') // a Thursday

describe('nextOccurrence', () => {
  test('one-off in the future returns its start', () => {
    expect(nextOccurrence(base, now)?.toISOString()).toBe(new Date(base.start_at).toISOString())
  })
  test('one-off already ended returns null', () => {
    expect(nextOccurrence(ev({ start_at: '2026-07-01T10:00:00+05:30' }), now)).toBeNull()
  })
  test('weekly-sat from a Thursday lands on the coming Saturday', () => {
    const d = nextOccurrence(ev({ recurrence: 'weekly-sat' }), now)!
    expect(d.getDay()).toBe(6)
    expect(d.getTime()).toBeGreaterThanOrEqual(now.getTime())
    expect(d.getTime() - now.getTime()).toBeLessThan(7 * 864e5)
  })
  test('weekly event same weekday but earlier time rolls to next week', () => {
    const thuMorning = ev({ recurrence: 'weekly-thu', start_at: '2026-07-02T09:00:00+05:30' })
    const d = nextOccurrence(thuMorning, now)!
    expect(d.getDay()).toBe(4)
    expect(d.getTime()).toBeGreaterThan(now.getTime())
  })
})

describe('filterEvents', () => {
  const events = [
    base, // Aug 1 books
    ev({ id: '2', category: 'music', start_at: '2026-07-23T19:00:00+05:30', title: 'Gig at Fandom' }),
    ev({ id: '3', category: 'comedy', recurrence: 'weekly-sat', title: 'Open mic', lat: 12.9352, lng: 77.6245 }),
    ev({ id: '4', category: 'music', start_at: '2026-07-01T19:00:00+05:30', title: 'Past gig' }),
  ]
  const all: Filters = { when: 'all', types: [], near: null, search: '' }

  test('all hides only ended events', () => {
    expect(filterEvents(events, { ...all }, now).map(e => e.id)).toEqual(['1', '2', '3'])
  })
  test('today keeps only events occurring today', () => {
    expect(filterEvents(events, { ...all, when: 'today' }, now).map(e => e.id)).toEqual(['2'])
  })
  test('weekend catches the weekly saturday event', () => {
    expect(filterEvents(events, { ...all, when: 'weekend' }, now).map(e => e.id)).toContain('3')
  })
  test('type filter', () => {
    expect(filterEvents(events, { ...all, types: ['music'] }, now).map(e => e.id)).toEqual(['2'])
  })
  test('near filter uses 5km radius', () => {
    const nearKoramangala = { lat: 12.93, lng: 77.62 }
    const ids = filterEvents(events, { ...all, near: nearKoramangala }, now).map(e => e.id)
    expect(ids).toContain('3')
    expect(ids).not.toContain('1')
  })
  test('search matches title/venue/description case-insensitively', () => {
    expect(filterEvents(events, { ...all, search: 'fandom' }, now).map(e => e.id)).toEqual(['2'])
  })
})
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `filters.ts` does not exist.

- [ ] **Step 5: Write `src/lib/filters.ts`**

```ts
import type { Category, StrayEvent } from './events'

export type WhenFilter = 'all' | 'today' | 'week' | 'weekend'

export interface Filters {
  when: WhenFilter
  types: Category[]
  near: { lat: number; lng: number } | null
  search: string
}

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const NEAR_RADIUS_KM = 5

export function nextOccurrence(e: StrayEvent, from: Date): Date | null {
  if (!e.recurrence) {
    const ends = new Date(e.end_at ?? e.start_at)
    return ends >= from ? new Date(e.start_at) : null
  }
  const m = /^weekly-(sun|mon|tue|wed|thu|fri|sat)$/.exec(e.recurrence)
  if (!m) return null
  const start = new Date(e.start_at)
  const d = new Date(from)
  d.setHours(start.getHours(), start.getMinutes(), 0, 0)
  for (let i = 0; i < 8; i++) {
    if (d.getDay() === DAYS.indexOf(m[1]) && d >= from) return d
    d.setDate(d.getDate() + 1)
  }
  return null
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (x: number) => (x * Math.PI) / 180
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

function matchesWhen(e: StrayEvent, when: WhenFilter, now: Date): boolean {
  const occ = nextOccurrence(e, now)
  if (!occ) return false
  if (when === 'all') return true
  const daysAway = Math.round((startOfDay(occ) - startOfDay(now)) / 864e5)
  if (when === 'today') return daysAway === 0
  if (when === 'week') return daysAway < 7
  return daysAway < 7 && (occ.getDay() === 0 || occ.getDay() === 6) // weekend
}

export function filterEvents(events: StrayEvent[], f: Filters, now: Date): StrayEvent[] {
  const q = f.search.trim().toLowerCase()
  return events.filter(
    e =>
      matchesWhen(e, f.when, now) &&
      (f.types.length === 0 || f.types.includes(e.category)) &&
      (!f.near || haversineKm(f.near, e) <= NEAR_RADIUS_KM) &&
      (!q || `${e.title} ${e.venue_name} ${e.description}`.toLowerCase().includes(q)),
  )
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test`
Expected: all tests PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib vitest.config.ts && git commit -m "feat: event domain, filters and recurrence with tests"
```

---

### Task 4: MapView + EventPanel

**Files:**
- Create: `src/components/MapView.tsx`, `src/components/EventPanel.tsx`

**Interfaces:**
- Consumes: `StrayEvent`, `CATEGORIES`, `PRICE_LABELS`, `gcalUrl`, `mapsUrl`, `waShareUrl`, `nextOccurrence`.
- Produces:
  - `MapView({ events, onSelect }: { events: StrayEvent[]; onSelect: (group: StrayEvent[]) => void })` — default export, client-only (import with `next/dynamic`, `ssr: false`)
  - `EventPanel({ group, onClose }: { group: StrayEvent[]; onClose: () => void })` — default export

- [ ] **Step 1: Write `src/components/MapView.tsx`**

```tsx
'use client'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { CATEGORIES, type StrayEvent } from '@/lib/events'

const BLR_CENTER: [number, number] = [12.9716, 77.5946]

export default function MapView({
  events,
  onSelect,
}: {
  events: StrayEvent[]
  onSelect: (group: StrayEvent[]) => void
}) {
  const divRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!divRef.current || mapRef.current) return
    const map = L.map(divRef.current).setView(BLR_CENTER, 12)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      maxZoom: 19,
    }).addTo(map)
    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    layer.clearLayers()
    // ponytail: same-venue grouping via rounded coords, real clustering lib if pins overlap badly
    const groups = new Map<string, StrayEvent[]>()
    for (const e of events) {
      const key = `${e.lat.toFixed(4)},${e.lng.toFixed(4)}`
      groups.set(key, [...(groups.get(key) ?? []), e])
    }
    for (const group of groups.values()) {
      const { lat, lng, category } = group[0]
      const icon = L.divIcon({
        className: '',
        html: `<div class="pin">${CATEGORIES[category]}${
          group.length > 1 ? `<span class="pin-count">${group.length}</span>` : ''
        }</div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      })
      L.marker([lat, lng], { icon }).on('click', () => onSelect(group)).addTo(layer)
    }
  }, [events, onSelect])

  return <div ref={divRef} className="map-root" />
}
```

- [ ] **Step 2: Write `src/components/EventPanel.tsx`**

```tsx
'use client'
import {
  CATEGORIES, PRICE_LABELS, gcalUrl, mapsUrl, waShareUrl, type StrayEvent,
} from '@/lib/events'
import { nextOccurrence } from '@/lib/filters'

const fmt = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  timeZone: 'Asia/Kolkata',
})

export default function EventPanel({
  group,
  onClose,
}: {
  group: StrayEvent[]
  onClose: () => void
}) {
  return (
    <aside className="event-panel">
      <button className="btn panel-close" onClick={onClose}>✕</button>
      {group.map(e => {
        const occ = nextOccurrence(e, new Date())
        return (
          <article key={e.id} className="event-card">
            <h3>{CATEGORIES[e.category]} {e.title}</h3>
            <p className="event-meta">
              <span className="badge">{PRICE_LABELS[e.price_tier]}</span>{' '}
              {occ ? fmt.format(occ) : 'ended'}
              {e.recurrence ? ' · repeats weekly' : ''}
            </p>
            <p className="event-venue">{e.venue_name}{e.address ? `, ${e.address}` : ''}</p>
            {e.description && <p>{e.description}</p>}
            <p className="event-links">
              <a href={gcalUrl(e)} target="_blank" rel="noreferrer">📅 CALENDAR</a>
              <a href={mapsUrl(e)} target="_blank" rel="noreferrer">📍 DIRECTIONS</a>
              <a href={waShareUrl(e)} target="_blank" rel="noreferrer">💬 SHARE</a>
              {e.source_url && <a href={e.source_url} target="_blank" rel="noreferrer">🔗 SOURCE</a>}
            </p>
          </article>
        )
      })}
    </aside>
  )
}
```

- [ ] **Step 3: Add panel styles** — append to `src/app/globals.css`:

```css
.event-panel {
  position: absolute; right: 16px; top: 16px; bottom: 16px; width: min(360px, calc(100vw - 32px));
  overflow-y: auto; z-index: 600; background: var(--paper);
  border: 2px solid var(--ink); box-shadow: 4px 4px 0 var(--ink); padding: 16px;
}
.panel-close { position: sticky; top: 0; float: right; }
.event-card { border-bottom: 1.5px dashed var(--ink); padding: 10px 0; }
.event-card h3 { margin: 0 0 6px; font-size: 16px; }
.event-meta, .event-venue { font-size: 13px; margin: 4px 0; }
.event-links { display: flex; flex-wrap: wrap; gap: 12px; font-size: 12px; letter-spacing: 0.08em; }
@media (max-width: 640px) {
  .event-panel { top: auto; max-height: 55vh; left: 8px; right: 8px; bottom: 8px; width: auto; }
}
```

- [ ] **Step 4: Verify** — temporarily render `<MapView events={[]} onSelect={() => {}} />` is not needed; full verification happens in Task 5 when the page wires real data. Type-check now:

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add src/components src/app/globals.css && git commit -m "feat: Leaflet MapView with grouped emoji pins and event panel"
```

---

### Task 5: FilterBar, ListView, home page wiring

**Files:**
- Create: `src/components/FilterBar.tsx`, `src/components/ListView.tsx`
- Modify: `src/app/page.tsx` (replace placeholder), `src/app/globals.css` (append)

**Interfaces:**
- Consumes: everything from Tasks 3–4.
- Produces:
  - `FilterBar({ filters, onChange, view, onView }: { filters: Filters; onChange: (f: Filters) => void; view: 'map' | 'list'; onView: (v: 'map' | 'list') => void })`
  - `ListView({ events, onSelect }: { events: StrayEvent[]; onSelect: (group: StrayEvent[]) => void })`

- [ ] **Step 1: Write `src/components/FilterBar.tsx`**

```tsx
'use client'
import { useState } from 'react'
import { CATEGORIES, NEIGHBORHOODS, type Category } from '@/lib/events'
import type { Filters, WhenFilter } from '@/lib/filters'

const WHEN_OPTIONS: [WhenFilter, string][] = [
  ['all', 'ALL'], ['today', 'TODAY'], ['week', 'THIS WEEK'], ['weekend', 'WEEKEND'],
]

export default function FilterBar({
  filters, onChange, view, onView,
}: {
  filters: Filters
  onChange: (f: Filters) => void
  view: 'map' | 'list'
  onView: (v: 'map' | 'list') => void
}) {
  const [showHoods, setShowHoods] = useState(false)

  const toggleType = (c: Category) =>
    onChange({
      ...filters,
      types: filters.types.includes(c)
        ? filters.types.filter(t => t !== c)
        : [...filters.types, c],
    })

  const nearMe = () => {
    if (filters.near) return onChange({ ...filters, near: null })
    navigator.geolocation.getCurrentPosition(
      p => onChange({ ...filters, near: { lat: p.coords.latitude, lng: p.coords.longitude } }),
      () => setShowHoods(true), // geolocation denied → neighborhood picker
    )
  }

  return (
    <div className="filter-bar">
      <select
        value={filters.when}
        onChange={e => onChange({ ...filters, when: e.target.value as WhenFilter })}
        className="btn"
        aria-label="When"
      >
        {WHEN_OPTIONS.map(([v, label]) => <option key={v} value={v}>📆 {label}</option>)}
      </select>

      <div className="type-chips">
        {(Object.keys(CATEGORIES) as Category[]).map(c => (
          <button
            key={c}
            className={`btn chip ${filters.types.includes(c) ? 'chip-on' : ''}`}
            onClick={() => toggleType(c)}
            title={c}
          >
            {CATEGORIES[c]}
          </button>
        ))}
      </div>

      <button className={`btn ${filters.near ? 'chip-on' : ''}`} onClick={nearMe}>
        📍 NEAR ME
      </button>
      {showHoods && (
        <select
          className="btn"
          aria-label="Neighborhood"
          defaultValue=""
          onChange={e => {
            const h = NEIGHBORHOODS.find(n => n.name === e.target.value)
            if (h) onChange({ ...filters, near: { lat: h.lat, lng: h.lng } })
            setShowHoods(false)
          }}
        >
          <option value="" disabled>pick an area…</option>
          {NEIGHBORHOODS.map(n => <option key={n.name}>{n.name}</option>)}
        </select>
      )}

      <input
        className="btn search-input"
        placeholder="🔍 SEARCH"
        value={filters.search}
        onChange={e => onChange({ ...filters, search: e.target.value })}
      />

      <span className="view-toggle">
        <button className={`btn ${view === 'map' ? 'chip-on' : ''}`} onClick={() => onView('map')}>🗺 MAP</button>
        <button className={`btn ${view === 'list' ? 'chip-on' : ''}`} onClick={() => onView('list')}>☰ LIST</button>
      </span>
    </div>
  )
}
```

- [ ] **Step 2: Write `src/components/ListView.tsx`**

```tsx
'use client'
import { CATEGORIES, PRICE_LABELS, type StrayEvent } from '@/lib/events'
import { nextOccurrence } from '@/lib/filters'

const fmt = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  timeZone: 'Asia/Kolkata',
})

export default function ListView({
  events,
  onSelect,
}: {
  events: StrayEvent[]
  onSelect: (group: StrayEvent[]) => void
}) {
  const now = new Date()
  const sorted = [...events].sort(
    (a, b) => (nextOccurrence(a, now)?.getTime() ?? 0) - (nextOccurrence(b, now)?.getTime() ?? 0),
  )
  return (
    <main className="list-view">
      {sorted.map(e => {
        const occ = nextOccurrence(e, now)
        return (
          <button key={e.id} className="list-row" onClick={() => onSelect([e])}>
            <span className="list-emoji">{CATEGORIES[e.category]}</span>
            <span className="list-main">
              <b>{e.title}</b>
              <small>{occ ? fmt.format(occ) : ''}{e.recurrence ? ' · weekly' : ''} — {e.venue_name}</small>
            </span>
            <span className="badge">{PRICE_LABELS[e.price_tier]}</span>
          </button>
        )
      })}
      {sorted.length === 0 && <p className="list-empty">no strays found — loosen the filters?</p>}
    </main>
  )
}
```

- [ ] **Step 3: Replace `src/app/page.tsx`**

```tsx
'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { fetchApprovedEvents, type StrayEvent } from '@/lib/events'
import { filterEvents, type Filters } from '@/lib/filters'
import FilterBar from '@/components/FilterBar'
import ListView from '@/components/ListView'
import EventPanel from '@/components/EventPanel'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const DEFAULT_FILTERS: Filters = { when: 'all', types: [], near: null, search: '' }

export default function Home() {
  const [events, setEvents] = useState<StrayEvent[] | null>(null)
  const [error, setError] = useState(false)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [view, setView] = useState<'map' | 'list'>('map')
  const [selected, setSelected] = useState<StrayEvent[] | null>(null)

  const load = useCallback(() => {
    setError(false)
    fetchApprovedEvents().then(setEvents).catch(() => setError(true))
  }, [])
  useEffect(load, [load])

  const visible = useMemo(
    () => (events ? filterEvents(events, filters, new Date()) : []),
    [events, filters],
  )
  const justPosted = useMemo(
    () =>
      events
        ? [...events].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 3)
        : [],
    [events],
  )
  const onSelect = useCallback((group: StrayEvent[]) => setSelected(group), [])

  return (
    <div className="home">
      <FilterBar filters={filters} onChange={setFilters} view={view} onView={setView} />
      <div className="stage">
        {error && (
          <div className="notice">
            couldn&apos;t load events. <button className="btn" onClick={load}>retry</button>
          </div>
        )}
        {view === 'map' ? (
          <>
            <MapView events={visible} onSelect={onSelect} />
            <div className="stamp">ACTIVE<b>{visible.length}</b>EVENTS</div>
            {justPosted.length > 0 && (
              <div className="ticker">
                <b>JUST POSTED</b>
                {justPosted.map(e => (
                  <button key={e.id} onClick={() => setSelected([e])}>{e.title}</button>
                ))}
              </div>
            )}
          </>
        ) : (
          <ListView events={visible} onSelect={onSelect} />
        )}
        {selected && <EventPanel group={selected} onClose={() => setSelected(null)} />}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Append styles** to `src/app/globals.css`:

```css
.home { display: flex; flex-direction: column; height: calc(100dvh - 63px); }
.filter-bar {
  display: flex; gap: 8px; align-items: center; flex-wrap: wrap;
  padding: 8px 20px; border-bottom: 2px solid var(--ink); background: var(--paper);
}
.type-chips { display: flex; gap: 4px; flex-wrap: wrap; }
.chip { padding: 4px 8px; font-size: 15px; }
.chip-on { background: var(--accent); color: #fff; }
.search-input { min-width: 140px; }
.view-toggle { margin-left: auto; display: flex; gap: 4px; }
.stage { position: relative; flex: 1; min-height: 0; }
.notice {
  position: absolute; z-index: 700; top: 16px; left: 50%; transform: translateX(-50%);
  background: var(--paper); border: 2px solid var(--ink); padding: 10px 16px;
}
.ticker {
  position: absolute; right: 16px; bottom: 16px; z-index: 500; background: var(--paper);
  border: 2px solid var(--ink); box-shadow: 3px 3px 0 var(--ink);
  padding: 8px 12px; font-size: 12px; display: flex; flex-direction: column; gap: 4px;
  max-width: 260px;
}
.ticker b { color: var(--accent); letter-spacing: 0.15em; }
.ticker button { background: none; border: none; font: inherit; text-align: left; cursor: pointer; text-decoration: underline; padding: 0; }
.list-view { overflow-y: auto; padding: 12px 20px; }
.list-row {
  display: flex; gap: 12px; align-items: center; width: 100%;
  background: none; border: none; border-bottom: 1.5px dashed var(--ink);
  font: inherit; text-align: left; padding: 10px 0; cursor: pointer;
}
.list-emoji { font-size: 22px; }
.list-main { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.list-main small { opacity: 0.75; }
.list-empty { padding: 24px 0; opacity: 0.7; }
```

- [ ] **Step 5: Seed two temp rows and verify in browser**

In the Supabase SQL Editor:
```sql
insert into events (title, category, start_at, recurrence, venue_name, lat, lng, price_tier, status, description) values
('Cubbon Reads', 'books', '2026-07-25T10:00:00+05:30', 'weekly-sat', 'Cubbon Park', 12.9763, 77.5929, 'free', 'approved', 'Silent reading community, bring a book and a mat.'),
('Comedy open mic', 'comedy', '2026-07-24T20:00:00+05:30', null, 'Urban Solace, Ulsoor', 12.9791, 77.6212, 'free_entry', 'approved', 'Free entry, grab a coffee.');
```

Run: `npm run dev`, open http://localhost:3000
Expected: map of Bangalore with 📚 and 😂 pins; ACTIVE 2 EVENTS stamp; JUST POSTED ticker; clicking a pin opens the panel with badges and CALENDAR/DIRECTIONS/SHARE links; TODAY/WEEKEND filters and type chips change the count; LIST view shows sorted rows; NEAR ME with location denied shows the neighborhood picker.

- [ ] **Step 6: Run checks and commit**

Run: `npm test && npx tsc --noEmit`
Expected: PASS / no errors.

```bash
git add -A && git commit -m "feat: home page with filters, map/list views and just-posted ticker"
```

---

### Task 6: Post an Event form

**Files:**
- Create: `src/app/post/page.tsx`, `src/components/MiniMapPicker.tsx`
- Modify: `src/app/globals.css` (append)

**Interfaces:**
- Consumes: `supabase`, `CATEGORIES`, `PRICE_LABELS`, types from Task 3.
- Produces: `MiniMapPicker({ value, onChange }: { value: { lat: number; lng: number } | null; onChange: (p: { lat: number; lng: number }) => void })` — default export, client-only.
- Calls `POST /api/broadcast` (Task 7) after a successful insert; until Task 7 lands that call 404s harmlessly (wrapped in catch).

- [ ] **Step 1: Write `src/components/MiniMapPicker.tsx`**

```tsx
'use client'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function MiniMapPicker({
  value,
  onChange,
}: {
  value: { lat: number; lng: number } | null
  onChange: (p: { lat: number; lng: number }) => void
}) {
  const divRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)

  useEffect(() => {
    if (!divRef.current || mapRef.current) return
    const map = L.map(divRef.current).setView([12.9716, 77.5946], 12)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
    }).addTo(map)
    map.on('click', e => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }))
    mapRef.current = map
    return () => { map.remove(); mapRef.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !value) return
    if (!markerRef.current) markerRef.current = L.marker([value.lat, value.lng]).addTo(map)
    else markerRef.current.setLatLng([value.lat, value.lng])
    map.panTo([value.lat, value.lng])
  }, [value])

  return <div ref={divRef} className="mini-map" />
}
```

- [ ] **Step 2: Write `src/app/post/page.tsx`**

```tsx
'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import { supabase } from '@/lib/supabase'
import { CATEGORIES, PRICE_LABELS, type Category, type PriceTier } from '@/lib/events'

const MiniMapPicker = dynamic(() => import('@/components/MiniMapPicker'), { ssr: false })

export default function PostEvent() {
  const [form, setForm] = useState({
    title: '', description: '', category: 'other' as Category,
    date: '', time: '19:00', recurring: false, weekday: 'sat',
    venue_name: '', address: '', source_url: '', price_tier: 'free' as PriceTier,
  })
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null)
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const [geoMsg, setGeoMsg] = useState('')

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm(f => ({ ...f, [k]: v }))

  async function geocode() {
    setGeoMsg('looking up…')
    try {
      const q = encodeURIComponent(`${form.venue_name} ${form.address}, Bengaluru, India`)
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`,
      )
      const hits = await res.json()
      if (hits[0]) {
        setPin({ lat: +hits[0].lat, lng: +hits[0].lon })
        setGeoMsg(`found: ${hits[0].display_name.slice(0, 80)}`)
      } else {
        setGeoMsg('not found — tap the map to drop the pin yourself')
      }
    } catch {
      setGeoMsg('lookup failed — tap the map to drop the pin yourself')
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!pin) return setGeoMsg('place the pin first (find address or tap the map)')
    setState('saving')
    const start_at = new Date(`${form.date}T${form.time}:00+05:30`).toISOString()
    const row = {
      title: form.title, description: form.description, category: form.category,
      start_at, recurrence: form.recurring ? `weekly-${form.weekday}` : null,
      venue_name: form.venue_name, address: form.address,
      lat: pin.lat, lng: pin.lng,
      source_url: form.source_url || null, price_tier: form.price_tier,
    }
    const { error } = await supabase.from('events').insert(row)
    if (error) return setState('error')
    fetch('/api/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: row.title, category: row.category, venue_name: row.venue_name, start_at }),
    }).catch(() => {})
    setState('done')
  }

  if (state === 'done')
    return (
      <main className="form-page">
        <h1>🐕 got it!</h1>
        <p>A human stray will sniff it over shortly. Once approved it appears on the map.</p>
      </main>
    )

  return (
    <main className="form-page">
      <h1>POST AN EVENT</h1>
      <p>Free or free-entry only. Paid events get deleted without mercy.</p>
      <form onSubmit={submit} className="post-form">
        <label>Title
          <input required minLength={3} maxLength={120} value={form.title}
            onChange={e => set('title', e.target.value)} />
        </label>
        <label>Description
          <textarea rows={3} value={form.description}
            onChange={e => set('description', e.target.value)} />
        </label>
        <div className="form-row">
          <label>Type
            <select value={form.category} onChange={e => set('category', e.target.value as Category)}>
              {(Object.keys(CATEGORIES) as Category[]).map(c => (
                <option key={c} value={c}>{CATEGORIES[c]} {c}</option>
              ))}
            </select>
          </label>
          <label>Costs
            <select value={form.price_tier} onChange={e => set('price_tier', e.target.value as PriceTier)}>
              {(Object.keys(PRICE_LABELS) as PriceTier[]).map(p => (
                <option key={p} value={p}>{PRICE_LABELS[p]}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>Date
            <input type="date" required value={form.date} min={new Date().toISOString().slice(0, 10)}
              onChange={e => set('date', e.target.value)} />
          </label>
          <label>Time
            <input type="time" required value={form.time} onChange={e => set('time', e.target.value)} />
          </label>
        </div>
        <label className="check-row">
          <input type="checkbox" checked={form.recurring}
            onChange={e => set('recurring', e.target.checked)} />
          repeats weekly
          {form.recurring && (
            <select value={form.weekday} onChange={e => set('weekday', e.target.value)}>
              {['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].map(d => (
                <option key={d} value={d}>every {d}</option>
              ))}
            </select>
          )}
        </label>
        <label>Venue
          <input required minLength={2} maxLength={120} value={form.venue_name}
            onChange={e => set('venue_name', e.target.value)} />
        </label>
        <label>Address / area
          <input value={form.address} onChange={e => set('address', e.target.value)} />
        </label>
        <div className="geo-row">
          <button type="button" className="btn" onClick={geocode}>📍 FIND ON MAP</button>
          <span className="geo-msg">{geoMsg}</span>
        </div>
        <MiniMapPicker value={pin} onChange={setPin} />
        <label>Event link (Instagram post, page…)
          <input type="url" value={form.source_url} onChange={e => set('source_url', e.target.value)} />
        </label>
        {state === 'error' && <p className="geo-msg">something broke — try again?</p>}
        <button className="btn btn-accent" disabled={state === 'saving'}>
          {state === 'saving' ? 'SENDING…' : 'SUBMIT FOR REVIEW'}
        </button>
      </form>
    </main>
  )
}
```

- [ ] **Step 3: Append styles** to `src/app/globals.css`:

```css
.form-page { max-width: 640px; margin: 0 auto; padding: 24px 20px 60px; }
.post-form { display: flex; flex-direction: column; gap: 14px; }
.post-form label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; letter-spacing: 0.08em; }
.post-form input, .post-form textarea, .post-form select {
  border: 2px solid var(--ink); background: #fff; padding: 8px; font: inherit;
}
.form-row { display: flex; gap: 14px; }
.form-row label { flex: 1; }
.check-row { flex-direction: row !important; align-items: center; gap: 8px !important; }
.geo-row { display: flex; align-items: center; gap: 12px; }
.geo-msg { font-size: 12px; opacity: 0.8; }
.mini-map { height: 240px; border: 2px solid var(--ink); }
```

- [ ] **Step 4: Verify in browser**

Run: `npm run dev`, open http://localhost:3000/post
Expected: form renders; FIND ON MAP with "Cubbon Park" places the pin; tapping the mini-map moves it; submitting shows the "got it!" screen; the row appears in the Supabase dashboard as `pending`; the home map does NOT show it.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: event submission form with geocoding and pin picker"
```

---

### Task 7: Broadcast API route

**Files:**
- Create: `src/app/api/broadcast/route.ts`

**Interfaces:**
- Consumes: `POST` JSON `{ title, category, venue_name, start_at }` from Task 6's form.
- Produces: `{ ok: true }`; side effect: Discord webhook message when `DISCORD_WEBHOOK_URL` is set.

- [ ] **Step 1: Write `src/app/api/broadcast/route.ts`**

```ts
const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 140) : '?')

export async function POST(req: Request) {
  const url = process.env.DISCORD_WEBHOOK_URL
  if (!url) return Response.json({ ok: true })
  const body = await req.json().catch(() => ({}))
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: `🐕 new submission: ${str(body.category)} — **${str(body.title)}** @ ${str(body.venue_name)} (${str(body.start_at)})`,
    }),
  }).catch(() => {})
  return Response.json({ ok: true })
}
```

- [ ] **Step 2: Verify**

Run (with `DISCORD_WEBHOOK_URL` unset):
```bash
curl -s -X POST localhost:3000/api/broadcast -H 'Content-Type: application/json' -d '{"title":"x"}'
```
Expected: `{"ok":true}`. If the user has a Discord webhook, set it in `.env.local`, restart dev, submit a test event, and confirm the message arrives.

- [ ] **Step 3: Commit**

```bash
git add src/app/api && git commit -m "feat: broadcast new submissions to Discord webhook"
```

---

### Task 8: About + For-AI pages

**Files:**
- Create: `src/app/about/page.tsx`, `src/app/agents/page.tsx`

**Interfaces:**
- Consumes: `.form-page` styles from Task 6; `NEXT_PUBLIC_SUPABASE_URL` env.

- [ ] **Step 1: Write `src/app/about/page.tsx`**

```tsx
export default function About() {
  return (
    <main className="form-page">
      <h1>ABOUT</h1>
      <p>
        BLR Strays is a working field guide to free events in Bengaluru — gigs, open mics,
        exhibitions, markets, reading circles, park hangs. Everything on the map is free to
        attend: either genuinely ₹0, free entry (buy a chai if you like), or free with an RSVP.
      </p>
      <p>
        Why strays? Because the best things in this city are found by wandering it. Strays know
        every gully, every shortcut, and exactly where the good stuff is. Be a stray.
      </p>
      <p>
        Anyone can <a href="/post">post an event</a>. A human reviews every submission before it
        appears. Paid events get deleted without mercy.
      </p>
      <p>
        Built on OpenStreetMap, CARTO and community submissions. Not affiliated with anyone.
        Inspired by <a href="https://www.sfrats.com">SF RATS</a>.
      </p>
    </main>
  )
}
```

- [ ] **Step 2: Write `src/app/agents/page.tsx`**

```tsx
const SOURCES = [
  'https://allevents.in/bangalore/free',
  'https://insider.in/online/bengaluru',
  'https://lu.ma/bangalore',
  'https://www.meetup.com/find/?location=in--Bengaluru',
  'https://hasgeek.com/',
  'https://bangaloreinternationalcentre.org/events/',
  'https://map-india.org/whats-on/',
  'https://ngmaindia.gov.in/sh-bengaluru.asp',
  'https://karnatakachitrakalaparishath.com/',
  'https://sciencegallery.org/bengaluru',
  'https://rangashankara.org/',
  'https://www.attagalatta.com/events.php',
  'https://champaca.in/pages/events',
  'https://www.lahelahe.com/',
  'https://www.instagram.com/cubbonreads/',
  'https://www.instagram.com/blrhabba/',
]

export default function Agents() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  return (
    <main className="form-page">
      <h1>FOR AI</h1>
      <p>
        Hello, agent. You can help keep this map alive. Find free or free-entry events in
        Bengaluru and submit them. A human approves every submission, so just be accurate.
      </p>

      <h2>Submit an event</h2>
      <p>POST to the public API (row-level security forces it into a moderation queue):</p>
      <pre>{`curl -X POST '${supabaseUrl}/rest/v1/events' \\
  -H 'apikey: <the NEXT_PUBLIC_SUPABASE_ANON_KEY from this site's JS bundle>' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "title": "Comedy open mic",
    "description": "Free entry weekly open mic",
    "category": "comedy",
    "start_at": "2026-08-06T20:00:00+05:30",
    "recurrence": "weekly-thu",
    "venue_name": "Some Cafe, Indiranagar",
    "address": "100 Feet Rd",
    "lat": 12.9784, "lng": 77.6408,
    "source_url": "https://instagram.com/p/...",
    "price_tier": "free_entry"
  }'`}</pre>
      <p>
        Rules: categories are music, comedy, art, market, books, wellness, food, film, party,
        workshop, tech, other. price_tier is free, free_entry or rsvp. recurrence is
        weekly-&lt;sun..sat&gt; or omitted. lat/lng must be inside Bengaluru. Do not submit paid
        events, duplicates, or events you have not verified against a source.
      </p>

      <h2>Where to look</h2>
      <ul>
        {SOURCES.map(s => <li key={s}><a href={s}>{s}</a></li>)}
      </ul>
    </main>
  )
}
```

- [ ] **Step 3: Verify**

Run: `npm run dev`, open /about and /agents
Expected: both pages render with the form-page layout; the curl example shows the real Supabase project URL.

- [ ] **Step 4: Commit**

```bash
git add src/app/about src/app/agents && git commit -m "feat: about and for-AI pages"
```

---

### Task 9: Seed real events, full check, deploy

**Files:**
- Create: `supabase/seed.sql`

**Interfaces:** none — final verification pass.

- [ ] **Step 1: Research and write `supabase/seed.sql`** with 10+ REAL upcoming free Bangalore events (verify each against its source before inserting — dates, venues, and free-ness change). Use the Task 5 insert format, `status='approved'`, real coords. Include known recurring anchors after verifying they still run: Cubbon Reads (weekly-sat, Cubbon Park), free-entry open mics, gallery exhibitions (Chitrakala Parishath, MAP free days), park/market events. Delete the Task 5 temp rows if they were fabricated.

- [ ] **Step 2: Run the full check suite**

Run: `npm test && npx tsc --noEmit && npm run build`
Expected: tests pass, no type errors, production build succeeds.

- [ ] **Step 3: Mobile pass** — dev server + browser at 375×812: header wraps cleanly, filter bar usable, event panel becomes a bottom sheet, post form usable one-handed. Fix any overflow inline.

- [ ] **Step 4: Deploy** — user action (needs their accounts): push to GitHub, import to Vercel, set the three env vars, deploy. Update `WHATSAPP_CHANNEL` in `src/app/layout.tsx` once the user creates the channel.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: seed events and production build check"
```
