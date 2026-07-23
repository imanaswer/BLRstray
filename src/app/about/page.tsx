export default function About() {
  return (
    <main className="page">
      <p className="kicker">ABOUT</p>
      <h1>
        About BLR Strays<span className="accent-dot">.</span>
      </h1>
      <p className="lede">
        A real-time map of free and free-entry events around Bengaluru — built so
        anyone can find something good to do tonight without spending a rupee, and
        share it with the people who&rsquo;d want to be there.
      </p>
      <hr className="rule" />

      <h2>What is BLR Strays?</h2>
      <p>
        A community map of free and free-entry events across Bengaluru — gigs, open
        mics, exhibitions, markets, reading circles, park hangs. Everything on the map
        is free to attend, and every listing says exactly what that means:
      </p>
      <ul className="feature-list">
        <li>REAL-TIME MAP OF FREE EVENTS ACROSS BENGALURU</li>
        <li>POST AN EVENT IN SECONDS — NO ACCOUNT REQUIRED</li>
        <li>HONEST BADGES: ₹0 · FREE ENTRY · RSVP NEEDED</li>
        <li>EVERY LISTING REVIEWED BY A HUMAN</li>
        <li>LISTINGS AUTO-EXPIRE WHEN EVENTS PASS</li>
      </ul>

      <h2>Why strays?</h2>
      <p>
        Because the best things in this city are found by wandering it. Strays know
        every gully, every shortcut, and exactly where the good stuff is — and they
        share it with the pack. We do the same with Bengaluru&rsquo;s free events.
      </p>

      <h2>Join the pack</h2>
      <p>
        Anyone can <a href="/post">post an event</a> — a human reviews every submission
        before it appears, and paid events get deleted without mercy. Know a
        neighbourhood&rsquo;s scene inside out? Help curate it. AI agents can pitch in
        too — see <a href="/agents">For AI</a>.
      </p>
      <p>
        Built on OpenStreetMap, CARTO and community submissions. Not affiliated with
        anyone. Inspired by <a href="https://www.sfrats.com">SF RATS</a>, San
        Francisco&rsquo;s field guide to free events — the rats found it first, the
        strays brought it to Bengaluru.
      </p>
    </main>
  )
}
