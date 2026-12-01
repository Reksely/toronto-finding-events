# Requirements

Terms are defined in `GLOSSARY.md`. Field names are defined in `DATA_MODEL.md`.

## Must have (first version)

### Data

- **R1** The app reads Events from the Supabase `events` table. It never writes to it.
- **R2** It shows only **upcoming** Events: those with `ends_at` now or later.
- **R3** Events added by GrokBot show up within 5 minutes, without redeploying.

### Layout

- **R4** Two panels on one screen: the **Event list** on the left (about 400px wide, scrolls on its own) and the **map** filling the right.
- **R5** The UI is built from Arc UI components in Arc's **dark** theme. There is no light mode.

### Event list

- **R6** Each card shows the title, Category badge, date range (Toronto time), a price line ("Free" or `price_text`) and the image if there is one.
- **R7** Each card has a **"Directions"** button that opens Google Maps directions to the Venue in a new tab, followed by a **"Sign up / Details"** button that opens the Sign-up URL in a new tab.
- **R8** The list is sorted by `starts_at`, soonest first, unless the viewer picks Nearest (R22).
- **R9** When no Event matches the filters, the list shows an empty state with a "Clear filters" action.

### Map

- **R10** A Leaflet map centred on Toronto, using free dark tiles (CARTO Dark Matter, brightened so streets read). Needs a free CARTO Basemaps key (`NEXT_PUBLIC_CARTO_KEY`).
- **R11** There is one pin for each Event that has coordinates **and** passes the current filters. Events without coordinates appear in the list only.
- **R12** Clicking a card moves the map to that Event's pin and opens its popup (title, date, directions and sign-up links).
- **R13** Clicking a pin highlights its card and scrolls the list to it.

### Search and filters

All filters apply to the list and the map at the same time. They combine with AND.

- **R14** **Text search**: a case-insensitive match against the title, description and Venue name.
- **R15** **Category**: chips to pick one or more Categories. Selecting none means all.
- **R16** **Date**: presets Any time / Today / This weekend / This month, plus a custom date range. An Event matches if its run **overlaps** the chosen range, so a market running Nov 14 – Dec 31 matches "This weekend" in December.
- **R17** **Free only** toggle.
- **R18** A visible count of matching Events, for example "23 events".

### Your location

- **R19** A **"Use my location"** button asks the browser for Your location. The page never asks on its own; it only reads the location on load if the viewer already allowed this site. A status beside the button shows it locating, then a check ("Distances from you") or a cross with the reason (blocked, not found, not supported).
- **R20** Once Your location is known, every card and map popup shows the Distance to its Venue, for example "2.4 km away". Events without coordinates show no Distance.
- **R21** The map shows Your location as a pulsing dot with a faint accuracy ring, and flies there on each new reading when you are within about 60 km of Toronto.
- **R22** A **Sort** control above the list switches between **Soonest** (R8) and **Nearest**. Nearest orders the list by Distance, with Events that have no coordinates last. Picking Nearest before Your location is known asks for it. If the browser gives no location, the control goes back to Soonest.

### Header and Category Bots

- **R23** Every Category has its own **Category Bot**, a small animated character. It appears beside the Category badge on each card and popup, as the Event's map pin, and in the empty states. Bots breathe and blink, wiggle on hover, and hop with happy eyes while their Event is selected. With reduced motion they stay still.
- **R24** A header across the top, in the style of the Grok Bot site, shows the app logo beside a "TORONTO EVENTS" wordmark, and one Category Bot per Category. Each bot toggles its Category in the filters, kept in step with the Category chips (R15).
- **R25** At the right of the header, GrokBot, drawn as a white bot, "says" how many upcoming Events it found and how long ago it last found or updated one ("I found 15 upcoming events · newest 12 min ago"), after a short "Thinking" beat.

## Not required now (see `ROADMAP.md`)

Neighbourhood filter, "search this area" on the map, light theme, deployment to Vercel, saved Events, a mobile-specific layout.

## Not this app's job

Deciding what counts as a leisure Event, removing duplicates, and finding coordinates for addresses (geocoding) are all done by GrokBot before data reaches the database.
