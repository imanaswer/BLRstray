-- Task 9 seed: replace Task 5 placeholder rows with verified real events.
-- Every row below was checked against a live source fetched on 2026-07-23;
-- see .superpowers/sdd/task-9-report.md for the source URL per row.

delete from events where title in ('Cubbon Reads', 'Comedy open mic') and status = 'approved';

insert into events
  (title, description, category, start_at, end_at, recurrence, venue_name, address, lat, lng, source_url, price_tier, status)
values

('Cubbon Reads', 'Silent reading community — bring a book (or two) and a mat, read quietly from 9am to 2pm, no membership or sign-up needed.', 'books',
  '2026-07-25T09:00:00+05:30', '2026-07-25T14:00:00+05:30', 'weekly-sat',
  'Cubbon Park', 'Near tree 3265, Cubbon Park, Bengaluru', 12.9763, 77.5929,
  'https://lbb.in/bangalore/cubbon-reads-bangalore/', 'free', 'approved'),

('MAP Free Tuesday', 'Museum of Art & Photography offers free entry to all exhibitions every Tuesday, all day.', 'art',
  '2026-07-28T10:00:00+05:30', '2026-07-28T18:30:00+05:30', 'weekly-tue',
  'Museum of Art & Photography (MAP)', '22, Kasturba Rd, Shanthala Nagar, Bengaluru 560001', 12.9745, 77.5969,
  'https://map-india.org/visit-us/', 'free', 'approved'),

('Cubbon Run', 'Free, timed 5K run/walk/jog through Cubbon Park every Sunday morning — register online, no fee.', 'wellness',
  '2026-07-26T08:00:00+05:30', '2026-07-26T09:30:00+05:30', 'weekly-sun',
  'Cubbon Park', 'Cubbon Park, Bengaluru', 12.9763, 77.5929,
  'https://cubbon.run/', 'rsvp', 'approved'),

('Jagriti Open Mic Saturdays', 'Free-entry open mic — 15 slots of 5 minutes each for comedy, music, poetry or storytelling. Sign-ups at the venue from 5pm.', 'comedy',
  '2026-07-25T17:30:00+05:30', '2026-07-25T20:00:00+05:30', 'weekly-sat',
  'Jagriti Theatre', 'No.5/28, Near Adarsh Palm Meadows, Ramagondanahalli, Varthur Road, Whitefield, Bengaluru 560066', 12.9576, 77.7409,
  'https://www.jagrititheatre.com/open-mic-saturdays', 'free_entry', 'approved'),

('Bangalore Toastmasters Club — Weekly Meeting', 'Public-speaking practice club; walk in as a guest, no charge, no obligation to speak.', 'workshop',
  '2026-07-24T18:30:00+05:30', '2026-07-24T20:30:00+05:30', 'weekly-fri',
  'Loyola Hall, Ashirvad', 'Ashirwad, Loyola Hall, St Mark''s Rd, Shanthala Nagar, Ashok Nagar, Bengaluru 560001', 12.9738, 77.6110,
  'https://www.meetup.com/bangalore-toastmasters-club/', 'free', 'approved'),

('Bangalore Drums Collective — Community Drum Circle', 'Monthly community drum circle on the last Sunday of the month; instruments and guidance provided, free workshop 3-4pm before the 4-6pm jam.', 'music',
  '2026-07-26T15:00:00+05:30', '2026-07-26T18:00:00+05:30', null,
  'Rangoli Metro Art Centre', 'MG Road Boulevard, beside MG Road Metro Station, Bengaluru 560001', 12.9755, 77.6068,
  'https://lbb.in/bangalore/drum-circle-in-bangalore/', 'free', 'approved'),

('The Eye That Defined India — Tribute to Raghu Rai', 'A talk in words and images honoring photographer Raghu Rai. Free, RSVP required.', 'art',
  '2026-07-24T18:30:00+05:30', '2026-07-24T20:00:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/events/', 'rsvp', 'approved'),

('Slytrix — Rhythm, Blues, Raga and Resonance', 'A free live-music evening blending rhythm, blues and raga. RSVP required.', 'music',
  '2026-07-28T19:00:00+05:30', '2026-07-28T20:30:00+05:30', null,
  'Bangalore International Centre', '7, 4th Main Road, Domlur II Stage, Bengaluru 560071', 12.9608, 77.6361,
  'https://bangaloreinternationalcentre.org/events/', 'rsvp', 'approved'),

('Hesaraghatta Grasslands Bird Walk', 'Free bird walk through the Hesaraghatta grasslands on the second Sunday of every month, no registration needed.', 'other',
  '2026-08-09T06:30:00+05:30', '2026-08-09T09:30:00+05:30', null,
  'Hesaraghatta Grasslands', 'Rassba Farms, near Animal Quarantine Office, Hesaraghatta, Bengaluru', 13.1386, 77.4779,
  'https://blrbirders.com/', 'free', 'approved'),

('Turahalli Third Sunday Bird Walk', 'Free, no-registration bird walk through Turahalli Tree Park, meeting 6:15am, walking 6:30-9:45am. Suitable for all ages; wear dull colors and walking shoes.', 'other',
  '2026-08-16T06:30:00+05:30', '2026-08-16T09:45:00+05:30', null,
  'Turahalli Tree Park', 'BM Kaval Reserve Forest, Turahalli, off Kanakapura Road, Bengaluru', 12.8817, 77.5250,
  'https://blrbirders.com/', 'free', 'approved');
