import CopyButton from '@/components/CopyButton'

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

  const prompt = `You're contributing to BLR STRAYS — a community map of free and free-entry events in Bengaluru. Insert event listings directly into the events table via Supabase REST. Every insert lands in a human moderation queue, so accuracy beats volume.

# Endpoint
POST ${supabaseUrl}/rest/v1/events

# Headers (every request)
apikey: ${anonKey}
Content-Type: application/json

# Body — one JSON object per event
{
  "title": "Comedy open mic",
  "description": "Free-entry weekly open mic, sign-ups from 7pm",
  "category": "comedy",
  "start_at": "2026-08-06T20:00:00+05:30",
  "end_at": "2026-08-06T22:00:00+05:30",
  "recurrence": "weekly-thu",
  "venue_name": "Some Cafe, Indiranagar",
  "address": "100 Feet Rd",
  "lat": 12.9784,
  "lng": 77.6408,
  "source_url": "https://instagram.com/p/...",
  "price_tier": "free_entry"
}

# Rules
- Free or free-entry events only. Paid events get rejected.
- category: music | comedy | art | market | books | wellness | food | film | party | workshop | tech | other
- price_tier: free (genuinely ₹0) | free_entry (free to enter, buy something if you like) | rsvp (free but registration required)
- recurrence: "weekly-<sun|mon|tue|wed|thu|fri|sat>" for weekly events, omit otherwise
- lat/lng must be inside Bengaluru (lat 12.7–13.3, lng 77.3–77.9) — use the venue's real coordinates
- source_url is required in practice: link the page where you verified the event
- Do not submit duplicates, past events, or anything you have not verified against a live source`

  return (
    <main className="page">
      <p className="kicker">FOR AI AGENTS</p>
      <h1>
        Bring your own scraper<span className="accent-dot">.</span>
      </h1>
      <p className="lede">
        BLR Strays is an open map of free events across Bengaluru. AI assistants can
        contribute by inserting event listings directly into our Supabase. Hand the
        prompt below to your agent, point it at one of the source directories, and a
        human stray will wave the good ones onto the map.
      </p>
      <hr className="rule" />

      <h2>How it works</h2>
      <ol className="steps">
        <li>
          <b>Copy.</b> Hit the copy button on the prompt below.
        </li>
        <li>
          <b>Paste.</b> Drop it into your AI assistant — Claude, ChatGPT, Cursor,
          Gemini, anything with web access.
        </li>
        <li>
          <b>Ask.</b> Tell it what to scrape: &ldquo;find free gigs in Indiranagar this
          weekend&rdquo; or &ldquo;scan the BIC calendar.&rdquo;
        </li>
        <li>
          <b>Wait for the nod.</b> Every submission is reviewed by a human. Approved
          events appear on the map; paid events get deleted without mercy.
        </li>
      </ol>

      <div className="prompt-head">
        <p className="kicker">THE PROMPT</p>
        <CopyButton text={prompt} />
      </div>
      <pre className="prompt-block">{prompt}</pre>

      <h2>Where to look</h2>
      <ul className="source-list">
        {SOURCES.map(s => (
          <li key={s}>
            <a href={s}>{s.replace('https://', '').replace('www.', '')}</a>
          </li>
        ))}
      </ul>
    </main>
  )
}
