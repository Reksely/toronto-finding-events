<p align="center">
  <img src="public/logo.png" alt="" width="88" height="88">
</p>

<h1 align="center">Toronto Events Explorer</h1>

<p align="center">
  A one-page map of public leisure Events in Toronto: Christmas markets, skating nights, light festivals and free concerts.
</p>

<p align="center">
  Built for the <a href="https://grok.com/product/bot">Grok Bot</a> Hackathon.
</p>

<p align="center">
  <a href="https://grok.com/product/bot"><img src="https://img.shields.io/badge/Built_for-Grok_Bot_Hackathon-fff?labelColor=000" alt="Built for the Grok Bot Hackathon"></a>
  <img src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Supabase-Postgres-3ecf8e?logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/Leaflet-map-199900?logo=leaflet&logoColor=white" alt="Leaflet">
  <img src="https://img.shields.io/badge/UI-Arc-222" alt="Arc UI">
</p>

![The Event list on the left and the map of Toronto on the right, with one Category Bot pin per Event](docs/screenshots/overview.webp)

The left panel lists upcoming Events, like the Google Maps results panel. The right panel is a dark Leaflet map with a pin for each Event. Search and filters narrow both panels together. Each Event links out to its own Sign-up URL, so the app needs no accounts.

A separate agent, **GrokBot**, searches the web, decides what counts as a leisure Event, and writes Events into Supabase. This app only reads them.

## Features

- **List and map in sync.** Click a card and the map flies to its pin and opens the popup. Click a pin and the list scrolls to its card.
- **Search and filters.** Text search over title, description and Venue. Category chips, date presets (Today, This weekend, This month) or a custom range, and a Free only switch. A date filter matches any Event whose run overlaps the range, so a market that runs from November to January matches "This weekend".
- **Your location.** "Use my location" adds the Distance to each card and popup, draws a "you are here" dot, and unlocks the Nearest sort. The position stays in the browser.
- **Category Bots.** Each Category has a small animated bot. It appears on cards, as the map pin and in the header, where it toggles its Category.
- **GrokBot's report.** The header shows how many upcoming Events GrokBot found and when it last found one.
- **Toronto time.** All dates and presets use `America/Toronto`, whatever the viewer's timezone.
- **Fresh data.** New GrokBot rows appear within 5 minutes, without a redeploy.

## Screenshots

| Select an Event | Filter by Category and date |
|---|---|
| ![A card selected in the list, with its popup open on the map](docs/screenshots/selected.webp) | ![The Holiday and Market chips with This month, showing 10 Events](docs/screenshots/filters.webp) |

**Sort by Nearest.** With Your location known, each card shows its Distance and the map shows a "you are here" dot.

![Distances from Your location, with the nearest Event first and a you-are-here dot on the map](docs/screenshots/nearest.webp)

## How it works

```
GrokBot (separate repo)          Supabase             this app
web search -> filter -> upsert -> events table -> select (anon key) -> list + map
```

Data moves one way. The app has no API routes and makes exactly one database call, `getUpcomingEvents()` in [`src/lib/events.ts`](src/lib/events.ts). It returns every Event with `ends_at` now or later. Filtering runs in the browser in the pure function `filterEvents()` ([`src/lib/filter-events.ts`](src/lib/filter-events.ts)).

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Data | Supabase Postgres through `@supabase/supabase-js` and the anon key |
| UI | [Arc UI](https://uiarc.dev) components, dark theme |
| Layout | Tailwind 4, for page structure only |
| Map | Leaflet and `react-leaflet` with CARTO Dark Matter tiles |

## Getting started

You need Node.js 20 or later, a Supabase project and a free [CARTO Basemaps key](https://carto.com/basemaps/apikey).

1. Install the dependencies.

   ```bash
   npm install
   ```

2. Create the table. In the Supabase SQL editor, run [`supabase/schema.sql`](supabase/schema.sql). To try the UI before GrokBot has run, also run [`supabase/seed.sql`](supabase/seed.sql).

3. Copy `.env.example` to `.env.local` and fill in the values.

   | Variable | Purpose |
   |---|---|
   | `SUPABASE_URL` | Supabase project URL |
   | `SUPABASE_ANON_KEY` | Read-only access through row-level security. Used on the server only. |
   | `NEXT_PUBLIC_CARTO_KEY` | CARTO key for the map tiles |
   | `ARC_PRO_TOKEN` | Optional. Only needed to add Arc Pro components. |

   The service-role key belongs to GrokBot. Never put it in this repo.

4. Start the dev server and open [http://localhost:3000](http://localhost:3000).

   ```bash
   npm run dev
   ```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server |
| `npm run build` | Builds for production |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the `node:test` files in `src/lib/` |

## Project docs

| File | Contents |
|---|---|
| [`PROJECT_VISION.md`](PROJECT_VISION.md) | What the app is for and what is out of scope |
| [`GLOSSARY.md`](GLOSSARY.md) | Event, Venue, Category, Upcoming, Sign-up URL and other terms |
| [`REQUIREMENTS.md`](REQUIREMENTS.md) | Numbered UI requirements (R1, R2, ...) |
| [`DATA_MODEL.md`](DATA_MODEL.md) | The `events` table, and the contract with GrokBot |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Data flow and code layout |
| [`DECISIONS.md`](DECISIONS.md) | Numbered design decisions (D1, D2, ...) |
| [`ROADMAP.md`](ROADMAP.md) | Steps done and next steps |
| [`AGENTS.md`](AGENTS.md) | Rules for coding agents in this repo |

## Arc UI

Components come from [Arc](https://uiarc.dev) through the shadcn CLI. The registries are set in `components.json`, and `src/app/layout.tsx` imports the design tokens.

Free components need no setup.

```bash
npx shadcn@latest add @uiarc/button
```

Pro components need an Arc Pro seat. Create your own token at https://uiarc.dev/account#pro-access and set `ARC_PRO_TOKEN` in `.env.local`. Tokens are personal under the Arc Pro license, so don't commit or share them.

```bash
npx shadcn@latest add @uiarc-pro/dock
```

Installed components live in `src/components/arc/` and are committed, so they work for everyone without a token.
