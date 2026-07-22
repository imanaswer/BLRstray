# BLR Strays — Design

**Date:** 2026-07-23
**Status:** Approved direction, pending final spec review

## What

A working field guide to free events around Bangalore — a faithful adaptation of
[sfrats.com](https://www.sfrats.com/) (map-first, community-sourced, zine-aesthetic),
rebranded for Bangalore with a street-dog mascot.

## Goals

- Real community product: fresh events weekly, actual Bangalore users.
- Coverage: truly-free **and** free-entry events, honestly badged.
- Sourcing: hybrid — public submissions + AI-agent submissions via a "For AI" page
  (SF RATS model: publish a source list and submission instructions; agents do the scraping).
- Distribution: WhatsApp Channel as primary broadcast; WhatsApp share on every event.

## Stack

Mirrors SF RATS, with Next.js substituted for their React+Vite SPA:

| Layer | Choice | Notes |
|---|---|---|
| Frontend | **Next.js (App Router)** | Map page is a client component; About and /agents are static pages. |
| Map | **Leaflet + CARTO Voyager tiles** | Loaded client-side only (`dynamic import, ssr: false`). Free tiles. |
| Backend | **Supabase** (Postgres + RLS) | Browser talks to Supabase directly with the anon key. No custom backend. |
| Geocoding | **Nominatim (OSM)** | Forward geocoding in the submit form (address → lat/lng), same as SF RATS. |
| Broadcast | **Next.js API route** `/api/broadcast` | Announces newly approved events to the community channel (Discord webhook first; WhatsApp Channel posted manually until an API path exists). |
| Hosting | Vercel (or Cloudflare Pages) | ₹0/month at this scale. |

## Data model

One table, `events`:

| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| title | text | |
| description | text | |
| category | text | maps to emoji pin: music 🎵, comedy 😂, art 🎨, market 🛒, books 📚, wellness 🧘, food 🍽️, film 🎬, party 🎉, workshop ✂️, tech 🔧, other 📅 |
| start_at / end_at | timestamptz | |
| recurrence | text nullable | e.g. `weekly-sat` — recurring events are first-class (Cubbon Reads etc.) |
| venue_name, address | text | |
| lat, lng | double | from Nominatim or map-pin drop |
| source_url | text | event page / Instagram post |
| price_tier | enum | `free` (₹0) / `free_entry` (free entry, expected purchase) / `rsvp` (free but RSVP-gated) |
| status | enum | `pending` / `approved` / `rejected` |
| created_at | timestamptz | |

**RLS:** anonymous `select` limited to `status = 'approved'`; anonymous `insert`
forced to `status = 'pending'`. Moderation = flipping status in the Supabase
dashboard. No admin UI in v1.

## Pages & features

1. **Map home (`/`)** — Leaflet map of Bangalore, emoji category pins with
   count-badge clustering, "ACTIVE N EVENTS" stamp, "JUST POSTED" ticker,
   paper-texture zine aesthetic (inline SVG fractal-noise filter, as SF RATS does),
   street-dog logo.
2. **Filters** — When (date ranges) / Types (categories) / Near Me (browser
   geolocation) / Search (text), plus Map ↔ List toggle. All client-side over the
   fetched approved-events set.
3. **Event popup/card** — details, price-tier badge, Add to Google Calendar link,
   Google Maps directions link, WhatsApp share button.
4. **Post an Event (`/post`)** — public form: title, description, category,
   date/time, recurrence, venue + address (Nominatim geocode → adjustable pin),
   source URL, price tier. Inserts as `pending`.
5. **About (`/about`)** — ethos page: who it's for, what counts as free, the
   stray-dog spirit.
6. **For AI (`/agents`)** — instructions for AI agents: the event schema, how to
   submit, and a curated Bangalore source list (allevents.in, insider.in free
   filter, lu.ma/bangalore, Meetup, HasGeek, Bangalore International Centre, MAP,
   NGMA Bengaluru, Chitrakala Parishath, Science Gallery, Ranga Shankara,
   Atta Galatta, Champaca, Lahe Lahe, Courtyard Koota, Cubbon Reads, brewery gig
   pages, library/park calendars).
7. **Community** — WhatsApp Channel link in the header (SF RATS's Discord slot);
   Discord optional later.

## Error handling

- Supabase fetch failure → map still renders with an inline "couldn't load events"
  notice and retry.
- Nominatim miss/rate-limit → user can drop the pin manually on a mini-map.
- Geolocation denied → "Near Me" falls back to a neighborhood picker.
- Submission validation: required fields, future date, URL format — client-side +
  DB constraints.

## Testing

- Unit: filter logic (when/type/near-me/search) and recurrence expansion.
- One integration check: submission insert lands as `pending` and is invisible to
  the public read.
- Manual: mobile PWA pass on a mid-range Android viewport (primary audience).

## Deferred (v2+)

User accounts, saved events, metro-line filter, monsoon/rain flags, admin
moderation UI, own scrapers, multi-city, monetization.
