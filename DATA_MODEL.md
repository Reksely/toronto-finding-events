# Data Model

There is one table: `events` in Supabase (Postgres). Each Venue is stored inside its Event's row, and there are no other tables. The exact SQL is in [`supabase/schema.sql`](supabase/schema.sql), which is the source of truth. This page explains what that SQL means.

**This document is the contract with GrokBot.** GrokBot writes rows; the app only reads them.

## `events`

| Field | Type | Required | Meaning |
|---|---|---|---|
| `id` | uuid | auto | Internal id. GrokBot doesn't set it. |
| `url` | text, **unique** | yes | The public Sign-up URL. This is the Event's identity (see Upserts below). |
| `title` | text | yes | Short public name, e.g. "Distillery Winter Village". |
| `description` | text | yes | 1–3 plain-text sentences. Use an empty string if nothing is known. |
| `category` | text | yes | One of `holiday`, `market`, `music`, `arts`, `outdoor`, `food`, `family`, `sports`, `other`. |
| `starts_at` | timestamptz | yes | When the Event's run begins, with a timezone offset, e.g. `2026-12-05T11:00:00-05:00`. |
| `ends_at` | timestamptz | yes | When the run ends. Must be at or after `starts_at`. If the end time is unknown, use the end of the start day (23:59 Toronto time). |
| `schedule_text` | text | no | Opening hours within the run, e.g. "Daily 11am–10pm, closed Dec 25". |
| `venue_name` | text | yes | e.g. "The Distillery District". |
| `address` | text | yes | Street address, e.g. "55 Mill St, Toronto, ON". |
| `lat` | double | no | Latitude in WGS84. Must be in the Toronto area (43.0 – 44.5). |
| `lng` | double | no | Longitude in WGS84. Must be in the Toronto area (−80.5 – −78.5). |
| `is_free` | boolean | yes | `true` if a person can attend without paying. |
| `price_text` | text | no | A human-readable price, e.g. "$15–25", "PWYC". Leave it empty when the Event is free. |
| `image_url` | text | no | A public image of the Event. |
| `created_at` | timestamptz | auto | When the row was first inserted. |
| `updated_at` | timestamptz | auto on insert | GrokBot sets it to `now()` on every upsert. |

`lat` and `lng` must both be set or both be empty. An Event without coordinates is shown in the list but gets no pin on the map.

## Rules GrokBot must follow

1. **Leisure events only.** The Event must be public and open to anyone, either walk-in or with public sign-up, and be for leisure. Leave out private, invite-only and professional events (networking, conferences, B2B workshops). The app trusts the table and doesn't filter these out again.
2. **Upserts, keyed on `url`.** Write with `insert ... on conflict (url) do update`, or `supabase.from('events').upsert(rows, { onConflict: 'url' })`. Finding the same Event again updates its row and never creates a duplicate.
3. **One row per run.** Something that runs on many days, such as a market open daily for six weeks, is one row whose `starts_at`/`ends_at` cover the whole run. The daily hours go in `schedule_text`.
4. **Find the coordinates yourself.** Look up `lat`/`lng` from the address before writing. The app never does geocoding.
5. **Write with the service-role key.** Row-level security lets the anon key read only.

## Access

| Who | Key | Can |
|---|---|---|
| This app | anon key | `SELECT` only (RLS policy `events_public_read`) |
| GrokBot | service-role key (bypasses RLS) | insert / update / delete |

## How the app queries

The app loads every upcoming Event in a single query, `ends_at >= now()` ordered by `starts_at`, then filters in the browser. A date filter matches an Event when `starts_at <= range_end` **and** `ends_at >= range_start`, meaning the two date ranges overlap.

## Example row

```json
{
  "url": "https://www.thedistillerydistrict.com/winter-village",
  "title": "Distillery Winter Village",
  "description": "Open-air holiday market with lights, vendors and a giant tree.",
  "category": "holiday",
  "starts_at": "2026-11-13T11:00:00-05:00",
  "ends_at": "2026-12-31T22:00:00-05:00",
  "schedule_text": "Daily 11am–10pm; weekend timed entry",
  "venue_name": "The Distillery District",
  "address": "55 Mill St, Toronto, ON M5A 3C4",
  "lat": 43.6503,
  "lng": -79.3596,
  "is_free": false,
  "price_text": "Free weekdays, $10 weekend entry",
  "image_url": null
}
```
