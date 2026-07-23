# 🐕 BLR Strays

**A working field guide to free events in Bengaluru.**

Gigs, open mics, exhibitions, markets, reading circles, park hangs — everything on
the map is free to attend, honestly badged (₹0 · free entry · RSVP needed), and
reviewed by a human before it appears.

Inspired by the spirit of scrappy city field guides. Built for Bengaluru's strays —
the people who wander the city and find the good stuff.

## Stack

- **Next.js** (App Router) · **Leaflet** + CARTO tiles · **Supabase** (Postgres + RLS)
- Public API is insert-only into a moderation queue; row-level security means
  nobody can edit or remove listings through the public key
- Events auto-expire client-side; weekly events roll forward automatically
- `/agents` page lets AI assistants contribute events via a copy-paste prompt

## Develop

```bash
npm install
cp .env.local.example .env.local   # fill in your Supabase project URL + publishable key
npm run dev
```

Apply [supabase/schema.sql](supabase/schema.sql) in your Supabase SQL editor,
seed with [supabase/seed.sql](supabase/seed.sql), and moderate by flipping
`status` in the dashboard.

```bash
npm test            # filter/recurrence/link-builder unit tests
npx tsc --noEmit    # types
npm run build       # production build
```

## Deploy

Push to GitHub → import into Vercel → set `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key), and optionally
`DISCORD_WEBHOOK_URL` for submission pings.
