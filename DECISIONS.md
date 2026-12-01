# Decisions

Each entry records a choice a future reader might question. Add new ones at the bottom and never renumber.

## D1: Supabase (Postgres) as the shared database

GrokBot and the app run separately, so they need a database both can reach. We chose Supabase over MongoDB Atlas and SQLite because it enforces a strict schema (bad GrokBot rows are rejected when written, before they can break the app), it has row-level security that makes a read-only app key easy, and its JS client is a single dependency.

## D2: The app is read-only; GrokBot owns every write

The app uses the anon key, which RLS limits to `SELECT`. GrokBot uses the service-role key. This keeps the app small (no API routes, no write paths to secure) and means bad data is always fixed in GrokBot, not patched over in the UI. Deciding what is "leisure", removing duplicates and geocoding are all GrokBot's job for the same reason.

## D3: The Sign-up URL is an Event's identity

GrokBot will find the same Event again and again. Keying upserts on a unique `url` updates the row and never duplicates it, with no fuzzy matching on title or date. The trade-off is that one Event listed on two different sites becomes two rows. We accept that for now.

## D4: Load every upcoming Event once and filter in the browser

There are hundreds of rows, not millions. A single server-side query plus a pure `filterEvents()` makes the filters instant and needs no API routes. Revisit this when there are more than a few thousand upcoming rows: move the filters into the Supabase query at that point.

## D5: One row per run, with date filters matching on overlap

A holiday market open daily for six weeks is one Event (`starts_at` to `ends_at`, with hours in `schedule_text`). The other option was one row per day, which would fill the list with near-copies. Because of this choice, date filters must match whenever the two date ranges overlap, not only when the start date falls inside the range.

## D6: Leaflet with CARTO tiles, not Google Maps

Google Maps needs an API key with billing turned on, which is setup we don't have time for in a 60-minute build. Leaflet with free CARTO Dark Matter tiles gives pan, zoom, pins and popups with no key, and its dark style matches the Arc dark theme. The "Google Maps style" in the brief refers to the list-beside-map layout, not to Google's map tiles.

Update (Nov 2026): CARTO Basemaps now require a key and serve watermark tiles without one. The key is free with no billing (up to 5M requests a month non-commercial, 1M commercial), so the decision stands. It goes in `NEXT_PUBLIC_CARTO_KEY`.

Update (Nov 2026): On plain Dark Matter the streets were hard to make out. Voyager (light, coloured) read well but clashed with the dark sidebar, and inverting it turned the roads dark. The map stays on Dark Matter with a CSS filter on `.leaflet-tile-pane` in `globals.css` (`saturate(0) brightness(1.7) contrast(1.1)`): streets, buildings and labels become readable and the blue tint goes, so the map matches Arc's neutral grey. Pins keep the light fill with a dark ring.

## D7: Arc UI for the visible UI, Tailwind only for layout

The brief asks for Arc UI Pro and its colour scheme. Arc components are styled with CSS variables and CSS modules (`--background`, `--surface`, `--accent`, …), and they're copied into `src/components/arc/` by the shadcn CLI. Tailwind was already installed, so we keep it, but only for the page structure. Any colour, radius or font comes from Arc's variables, so the look stays consistent.

## D8: How Arc UI Pro is accessed

Pro components come from a second shadcn registry, `@uiarc-pro` in `components.json`, which sends `Authorization: Bearer ${ARC_PRO_TOKEN}`. The token lives only in `.env.local` (gitignored), and `.env.example` lists the variable with no value. Add Pro components with `npx shadcn@latest add @uiarc-pro/<name>`. Free components (`@uiarc/<name>`) cover everything in `REQUIREMENTS.md`, so Pro is optional.

## D9: Dark theme only

A single theme halves the styling work and matches the dark map tiles. A light theme is on the Later list in the roadmap.

## D10: The Tailwind loader skips `*.module.css`

The scaffold's `next.config.ts` ran `@tailwindcss/turbopack` over every `*.css` file and renamed the output `as: "*.css"`. For Arc's CSS modules, that rename turned `card.module.css` into plain CSS, which left every Arc component with `class=""` and no styles. The rule now has a `condition` that excludes `.module.css`. Tailwind still processes `globals.css`, and Arc's modules go through Next's own CSS-module pipeline.

## D11: The custom date range opens as one month inside the sidebar

The date presets already sit in the Segmented control above it, so the Date range picker gets `presets={[]}`, `months={1}` and the sidebar as its `boundary`. Without a boundary it measured the whole window, chose the two-month layout with a preset rail (about 700px wide), and spilled out of the 400px sidebar under the map. The generated Arc picker was changed in one place: it skips the preset rail when `presets` is empty, so no blank column or divider is left behind. Keep that guard if the component is regenerated.

## D12: Category chips keep a fixed width

Arc's ChipGroup makes a selected chip 18px wider to fit its check, then animates the neighbours to their new places. In the narrow sidebar that pushed chips onto other lines with every click. The Category group gets `className="category-chips"`, and a rule in `globals.css` gives unselected chips the same 18px as side padding, so selecting only swaps padding for the check and nothing re-wraps. The generated Arc component is unchanged; the rule relies on its `data-selected` attribute on the chip body.

## D13: Distance is a straight line, worked out in the browser

Your location comes from the browser's Geolocation API, and the Distance to each Venue is the haversine distance from GrokBot's `lat`/`lng` (`src/lib/distance.ts`). A walking or transit time would need a routing API with a key and a request per Event, and would send the viewer's position to a third party. A straight line needs neither, and in a dense city it ranks Events in about the same order. The position stays in React state: it is never stored, never sent to Supabase, and the app still makes exactly one database call.

The page only asks for the location when the viewer presses "Use my location", because browsers mark sites that prompt on load and people tend to say no to a prompt they didn't ask for. If the site was already allowed (Permissions API), it reads the location on load without a prompt.

The locating status uses Arc Pro's Morph loader (`@uiarc-pro/morph-loader`, see D8), which morphs from a spinner into a check or a cross in the same spot. It is the first Pro component in the app, and it sits beside the button, not inside it, because the Button crossfades its whole label when the label changes, which would cut the morph off.

Nearest first (R22) sorts in the browser like the filters (D4), and lives in `sortByDistance()` rather than `filterEvents()` because it orders Events instead of hiding them. Arc's Segmented control has no disabled segment, so Nearest is always available: picking it without a location asks for one instead of being greyed out.

## D14: Category Bots are our own drawings, in the Grok Bot style

For the hackathon the app borrows the feel of the Grok Bot site (grok.com/product/bot): soft coloured characters with two eye dashes, a "Thinking" beat before a message lands, and a big tracked wordmark. The characters are **not** copied from that site. Its bot shapes and motion are xAI's artwork, so `src/lib/category-bots.ts` draws each one from a few lines of maths (a circle, a squircle, lobed outlines, a bean) and colours it with Arc's tone tokens. If xAI's brand kit becomes available to us, swap the drawings there; nothing else changes.

The bots are custom SVG, not Arc components, because Arc has no characters. Everything around them (the header bubble, the toggle states) still takes its colours, radii and fonts from Arc tokens, and the motion lives in CSS modules beside the components, with a `prefers-reduced-motion` fallback.

Map pins are Leaflet divIcons holding the same SVG markup. Each icon is cached by Event id and selection state, because a new icon object would make Leaflet rebuild the pin and replay its pop-in on every render.
