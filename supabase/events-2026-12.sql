-- December 2026 refresh: free events scraped on 2026-12-15.
-- Every row was checked against its source_url on that date: the page gave the
-- date and said attending is free. Run this in the Supabase SQL editor.
-- Rows go in as approved, so read through them first; delete any you don't want.
-- Pins for Saul Kere, Lalbagh west gate and the two eChai venues are approximate.

insert into events
  (title, description, category, start_at, end_at, recurrence, venue_name, address, lat, lng, source_url, price_tier, status)
values

('From Subjects to Citizens: How Ordinary Indians Made a Nation', 'A history talk in the Seminar Halls. Free entry, first come first served; RSVP on the event page.', 'other',
  '2026-12-16T18:30:00+05:30', '2026-12-16T20:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/from-subjects-to-citizens/', 'rsvp', 'approved'),

('The Long Strong Happy Death', 'A Japanese collaboration on life, death and memory, performed in the Auditorium. Ages 7+. Free entry, first come first served; RSVP on the event page.', 'art',
  '2026-12-16T19:00:00+05:30', '2026-12-16T20:30:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/the-long-strong-happy-death/', 'rsvp', 'approved'),

('Loving Karma — documentary screening', '85-minute documentary about a monk''s Himalayan refuge for abandoned children, followed by a conversation with Lobsang Phuntsok. Free entry, first come first served; RSVP on the event page.', 'film',
  '2026-12-17T18:30:00+05:30', '2026-12-17T21:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/loving-karma/', 'rsvp', 'approved'),

('Aunusthan: A Celebration of Kathak in Diaspora', 'Kathak performance in the Auditorium. Ages 7+. Free entry, first come first served; RSVP on the event page.', 'art',
  '2026-12-18T19:00:00+05:30', '2026-12-18T20:15:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/aunusthan/', 'rsvp', 'approved'),

('Voice AI Mixer', 'Hands-on meetup by WeMakeDevs and Bolna AI: build a voice agent in teams, swap and test, then demo. Bring a laptop and headphones; food provided. Free, registration needs approval on Luma.', 'tech',
  '2026-12-19T10:00:00+05:30', '2026-12-19T16:00:00+05:30', null,
  'Bolna AI, Mantri Commercio', '2nd Floor, Tower B, Mantri Commercio, Outer Ring Rd, Bellandur, Bengaluru 560103', 12.9322, 77.6840,
  'https://lu.ma/voice-mixer', 'rsvp', 'approved'),

('Can Work Bring Joy and Purpose?', 'A health and wellness conversation on ditching the daily grind, in the Library. Free entry, first come first served; RSVP on the event page.', 'wellness',
  '2026-12-19T11:30:00+05:30', '2026-12-19T13:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/can-work-bring-joy-and-purpose/', 'rsvp', 'approved'),

('The Karnataka Dalit Movement Turns 50', 'An evening on struggle, creativity and hope marking 50 years of the Karnataka Dalit movement, in the Seminar Halls. Free entry, first come first served; RSVP on the event page.', 'art',
  '2026-12-19T17:00:00+05:30', '2026-12-19T19:30:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/the-karnataka-dalit-movement-turns-50/', 'rsvp', 'approved'),

('eChai Bengaluru Startup Meetup — HSR Edition', 'Founder meetup on early wins, go-to-market, team building and fundraising. Free to attend; RSVP on the event page.', 'tech',
  '2026-12-19T18:00:00+05:30', '2026-12-19T20:00:00+05:30', null,
  'Urban Vault 477, HSR Layout', '477, 18th Cross Rd, Parangi Palaya, 1st Sector, HSR Layout, Bengaluru 560102', 12.9186, 77.6520,
  'https://echai.ventures/events/bengaluru-startup-meetup-hsr-edition-dec-19-2026', 'rsvp', 'approved'),

('eChai Bengaluru Startup Meetup — Koramangala Edition', 'Founder meetup on early wins, go-to-market, team building and fundraising. Free to attend; RSVP on the event page.', 'tech',
  '2026-12-19T18:00:00+05:30', '2026-12-19T20:00:00+05:30', null,
  'Founder Startup House Koramangala', 'No. 384, 1st A Main Rd, 7th Block, Koramangala, Bengaluru 560095', 12.9366, 77.6140,
  'https://echai.ventures/events/bengaluru-startup-meetup-koramangala-edition-dec-19-2026', 'rsvp', 'approved'),

('Christmas Open Mic with Rock by the River', 'Christmas-themed open mic for poems and songs, a small flea market, and a headline set by Rock by the River. Free registration on Luma.', 'music',
  '2026-12-19T18:00:00+05:30', '2026-12-19T21:00:00+05:30', null,
  'Tapas Reading Cafe', '2nd Floor, 2628, 27th Main Rd, above Juice Junction, 1st Sector, HSR Layout, Bengaluru 560102', 12.9150, 77.6517,
  'https://lu.ma/b8bhe6sl', 'rsvp', 'approved'),

('The Curious Case of the Cursed Crystal: A Ballet Adventure', 'A ballet adventure for ages 6-10 in the Library, part of the Around the World in 50 Sundays series. Free entry, first come first served; RSVP on the event page.', 'art',
  '2026-12-20T11:00:00+05:30', '2026-12-20T12:30:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/the-curious-case-of-the-cursed-crystal/', 'rsvp', 'approved'),

('eChai Startup Open House', 'Sunday open house for founders. Free to attend; RSVP on the event page.', 'tech',
  '2026-12-20T11:00:00+05:30', '2026-12-20T13:00:00+05:30', null,
  'Founder Startup House Koramangala', 'No. 384, 1st A Main Rd, 7th Block, Koramangala, Bengaluru 560095', 12.9366, 77.6140,
  'https://echai.ventures/events/echai-s-startup-open-house-in-bengaluru-dec-20-2026', 'rsvp', 'approved'),

('Bridging Continents: Goans in Words and Worlds', 'A talk in the Seminar Halls. Free entry, first come first served; RSVP on the event page.', 'other',
  '2026-12-20T11:30:00+05:30', '2026-12-20T13:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/bridging-continents/', 'rsvp', 'approved'),

('Women''s Research Paper Club', 'Women-only gathering: pick a research paper or topic and present it in three minutes, then discuss. Free; registrations are reviewed on Luma.', 'books',
  '2026-12-20T12:30:00+05:30', '2026-12-20T15:00:00+05:30', null,
  'Tapas Reading Cafe', '2nd Floor, 2628, 27th Main Rd, above Juice Junction, 1st Sector, HSR Layout, Bengaluru 560102', 12.9150, 77.6517,
  'https://lu.ma/th5f6goj', 'rsvp', 'approved'),

('One Part Woman', 'Dance-theatre by Singapore''s Chowk Productions based on the final chapters of the novel. Ages 16+. Free entry, first come first served; RSVP on the event page.', 'art',
  '2026-12-21T19:00:00+05:30', '2026-12-21T20:30:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/one-part-woman/', 'rsvp', 'approved'),

('The Idea of India: Whose Lament for Idyllic India Gets Recorded?', 'A politics talk in the Seminar Halls. Free entry, first come first served; RSVP on the event page.', 'other',
  '2026-12-22T18:30:00+05:30', '2026-12-22T20:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/the-idea-of-india/', 'rsvp', 'approved'),

('Rain: A Poetic Confluence of Dance, Music and Cultures', 'Dance and music performance in the Auditorium. Free entry, first come first served; RSVP on the event page.', 'art',
  '2026-12-22T19:00:00+05:30', '2026-12-22T20:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/rain/', 'rsvp', 'approved'),

('Vāhini: A Kuchipudi Solo', 'Kuchipudi solo performance in the Auditorium. Free entry, first come first served; RSVP on the event page.', 'art',
  '2026-12-23T19:00:00+05:30', '2026-12-23T20:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/vahini/', 'rsvp', 'approved'),

('First Sunday Bird Walk — Saul Kere', 'BlrBirders'' monthly walk at Saul Kere; meet at 6:45am, walk starts 7am. Free and open to all, no registration.', 'other',
  '2027-01-03T07:00:00+05:30', '2027-01-03T09:30:00+05:30', null,
  'Saul Kere (Savala Kere), East Entrance', 'Saul Kere East Entrance, off Sarjapur Road, Bellandur, Bengaluru', 12.9193, 77.6818,
  'https://blrbirders.com/events/first-sunday-bird-walk/var/ri-27/', 'free', 'approved'),

('Afterlives of Bach: Tracking His Influence Down to the Present Day', 'A talk on Bach''s influence, in the Auditorium. Free entry, first come first served; RSVPs open on Wed 30 Dec at 6pm.', 'music',
  '2027-01-05T18:30:00+05:30', '2027-01-05T20:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/event/afterlives-of-bach-tracking-his-influence-down-to-the-present-day/', 'rsvp', 'approved'),

('Fifth Sunday Bird Walk — Lalbagh', 'BlrBirders'' walk through Lalbagh; meet at the west gate near the fountain, walk starts 6:45am and runs till about 9:45am. Free and open to all, no registration.', 'other',
  '2027-01-31T06:30:00+05:30', '2027-01-31T09:45:00+05:30', null,
  'Lalbagh Botanical Gardens', 'Lalbagh West Gate (near the fountain), Bengaluru', 12.9507, 77.5800,
  'https://blrbirders.com/events/fifth-sunday-walk/var/ri-3/', 'free', 'approved');
