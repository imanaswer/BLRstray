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
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '<SUPABASE_URL>'
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '<ANON_KEY>'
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
  -H 'apikey: ${anonKey}' \\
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
