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
