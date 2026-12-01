# Architecture

## System

```
 GrokBot (separate)                    this repo
 ───────────────────                   ──────────────────────────────────────────
 web search → filter →  upsert   ┌──────────────┐  select (anon)  ┌───────────────┐
 geocode → Event rows  ────────▶ │  Supabase    │ ◀────────────── │ Next.js page  │
   (service-role key)            │  events      │                 │ (server)      │
                                 └──────────────┘                 └──────┬────────┘
                                                                         │ events[] as props
                                                                  ┌──────▼────────┐
                                                                  │ Explorer      │
                                                                  │ (client)      │
                                                                  │ filters, list,│
                                                                  │ Leaflet map   │
                                                                  └───────────────┘
```

Data only moves one way: GrokBot → Supabase → app. The app has no API routes and never writes to the database.

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript. Read `node_modules/next/dist/docs/` before using a Next API. |
| Database | Supabase Postgres, accessed with `@supabase/supabase-js` and the anon key |
| UI components | Arc UI (`@uiarc/*`), copied into `src/components/arc/` by the shadcn CLI |
| Layout | Tailwind 4, used only for page structure (the split, spacing) |
| Map | Leaflet + `react-leaflet`, CARTO Dark Matter tiles (brightened, grey) |
| Hosting | Local `npm run dev` for now. Vercel later. |

## Code layout

```
supabase/schema.sql            table, constraints, RLS: run once in Supabase
src/
  app/
    layout.tsx                 <html data-theme="dark">, imports Arc foundation.css
    page.tsx                   Server Component: getUpcomingEvents() → <Explorer events>
  lib/
    events.ts                  Event type + getUpcomingEvents() (the only Supabase call)
    filter-events.ts           filterEvents(events, filters): pure, no React
    format-event.ts            Toronto-time date line + price line, shared by card and map popup
    distance.ts                Distance from Your location to a Venue (haversine), its "2.4 km" text, sortByDistance()
    category-bots.ts           Category Bot drawings as SVG markup (outline maths, no artwork files)
    *.test.ts                  node:test files next to the code they test: `npm test`
  components/
    arc/                       Arc UI source (generated, do not hand-edit)
    explorer.tsx               client: holds filters, selectedId, Your location and the sort order, renders the four below
    event-filters.tsx          search field, category chips, date presets/range, free switch
    your-location.tsx          useYourLocation() (browser geolocation) + the "Use my location" control
    app-header.tsx             top bar: wordmark, Category Bot toggles, GrokBot's "I found N events" bubble
    category-bot.tsx           <CategoryBot> + its motion (category-bot.module.css); also the map pin markup
    event-list.tsx             Arc Cards (their parts reused by the map popup), scroll-into-view, empty state
    event-map.tsx              Leaflet map with pins and the "you are here" dot; loaded with next/dynamic, ssr: false
```

## Flow of one page view

1. `page.tsx` runs on the server and calls `getUpcomingEvents()`: `select * from events where ends_at >= now() order by starts_at`. The page is re-rendered at least every 5 minutes so new GrokBot rows appear (R3). Use the Next 16 caching API for that.
2. It passes the full array to `<Explorer>`, a client component.
3. `Explorer` holds two pieces of state: `filters` and `selectedId`. `filterEvents()` turns `events + filters` into `visible`, and both `EventList` and `EventMap` render from `visible`.
4. When a card is clicked, `selectedId` is set and the map flies to the pin and opens its popup. When a pin is clicked, `selectedId` is set and the list scrolls to and highlights the card.
5. When the viewer presses "Use my location" (or already allowed it), `useYourLocation()` reads the browser's position. Cards and popups show the Distance to each Venue, and the map shows a "you are here" dot. The position never leaves the browser.
6. With the Sort control on Nearest, `sortByDistance()` reorders `visible` for the list only. The map shows the same pins in any order.

## Why filtering runs in the browser

A city's upcoming leisure Events number in the hundreds, so filtering them in memory takes well under a millisecond and makes the filters feel instant. When the table grows past a few thousand upcoming rows, move the filters into the Supabase query (see `DECISIONS.md` D4).

## Time

The database stores times as `timestamptz`. All display text and date presets ("Today", "This weekend") use **America/Toronto**, whatever timezone the viewer is in.

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `SUPABASE_URL` | `.env.local` | Project URL |
| `SUPABASE_ANON_KEY` | `.env.local` | Read-only access through RLS. Only used on the server. |
| `ARC_PRO_TOKEN` | `.env.local` | Arc UI Pro licence |
| `NEXT_PUBLIC_CARTO_KEY` | `.env.local` | CARTO Basemaps key for the map tiles. Sent to the browser in tile URLs, which CARTO expects. Free at https://carto.com/basemaps/apikey |

Every `.env*` file is gitignored. The service-role key belongs to GrokBot and never goes into this repo.
