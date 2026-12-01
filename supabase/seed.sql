-- Placeholder Events for building the UI before GrokBot has run (ROADMAP.md step 0).
-- Venues and coordinates are real places; titles, dates and prices are made up.
-- Run after schema.sql. Safe to re-run: existing seed rows are left alone.
-- Remove later with: delete from public.events where url like 'https://example.com/seed/%';
--
-- Rows chosen to exercise the edge cases in REQUIREMENTS.md:
--   multi-week run (R16 overlap)      winter-village, harbourfront-skating, nutcracker
--   no coordinates (R11 list only)    kensington-food-crawl
--   already ended (R2 hidden)         high-park-fun-run

insert into public.events
  (url, title, description, category, starts_at, ends_at, schedule_text,
   venue_name, address, lat, lng, is_free, price_text)
values
  ('https://example.com/seed/winter-village',
   'Winter Village Holiday Market',
   'Open-air holiday market with lights, local vendors and a giant tree.',
   'holiday', '2026-11-13T11:00:00-05:00', '2026-12-31T22:00:00-05:00',
   'Daily 11am–10pm; timed entry on weekends',
   'The Distillery District', '55 Mill St, Toronto, ON', 43.6503, -79.3596,
   false, 'Free weekdays, $10 weekend entry'),

  ('https://example.com/seed/city-hall-lights',
   'Holiday Lights Skating Party',
   'Tree lighting, fireworks and free skating on the square.',
   'holiday', '2026-12-05T18:00:00-05:00', '2026-12-05T22:00:00-05:00', null,
   'Nathan Phillips Square', '100 Queen St W, Toronto, ON', 43.6525, -79.3835,
   true, null),

  ('https://example.com/seed/harbourfront-skating',
   'Lakeside Public Skating',
   'Outdoor rink on the waterfront with skate rentals and a DJ on Saturdays.',
   'outdoor', '2026-12-01T10:00:00-05:00', '2027-03-01T22:00:00-05:00',
   'Daily 10am–10pm, weather permitting',
   'Harbourfront Centre', '235 Queens Quay W, Toronto, ON', 43.6386, -79.3817,
   true, null),

  ('https://example.com/seed/st-lawrence-craft-market',
   'Handmade Holiday Craft Market',
   'Over 60 local makers selling gifts, ornaments and treats.',
   'market', '2026-12-12T10:00:00-05:00', '2026-12-12T17:00:00-05:00', null,
   'St. Lawrence Market', '93 Front St E, Toronto, ON', 43.6487, -79.3716,
   true, null),

  ('https://example.com/seed/nutcracker',
   'The Nutcracker',
   'The holiday ballet with full orchestra.',
   'arts', '2026-12-10T19:30:00-05:00', '2026-12-30T21:30:00-05:00',
   'Evenings 7:30pm, weekend matinees 2pm',
   'Four Seasons Centre', '145 Queen St W, Toronto, ON', 43.6505, -79.3857,
   false, '$45–180'),

  ('https://example.com/seed/gingerbread-workshop',
   'Family Gingerbread House Workshop',
   'Build and decorate a gingerbread house. Supplies included, ages 5+.',
   'family', '2026-12-13T13:00:00-05:00', '2026-12-13T15:00:00-05:00', null,
   'Toronto Reference Library', '789 Yonge St, Toronto, ON', 43.6719, -79.3868,
   true, null),

  ('https://example.com/seed/kensington-food-crawl',
   'Winter Street Food Crawl',
   'Guided walk tasting six winter dishes around the market.',
   'food', '2026-12-19T12:00:00-05:00', '2026-12-19T16:00:00-05:00', null,
   'Kensington Market', 'Kensington Ave, Toronto, ON', null, null,
   false, '$35'),

  ('https://example.com/seed/cathedral-carols',
   'Candlelight Carol Concert',
   'Community choir sings carols by candlelight.',
   'music', '2026-12-20T19:30:00-05:00', '2026-12-20T21:00:00-05:00', null,
   'St. James Cathedral', '106 King St E, Toronto, ON', 43.6506, -79.3727,
   false, 'PWYC'),

  ('https://example.com/seed/high-park-fun-run',
   'Autumn Fun Run',
   'A casual 5 km loop through the park, all paces welcome.',
   'sports', '2026-11-22T09:00:00-05:00', '2026-11-22T11:00:00-05:00', null,
   'High Park', '1873 Bloor St W, Toronto, ON', 43.6465, -79.4637,
   true, null)

on conflict (url) do nothing;
