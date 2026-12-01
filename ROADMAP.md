# Roadmap

The first version has a 60-minute budget. Each step ends in something visible in the browser, so if time runs out the app still works at whatever step it reached.

## First version: 60 minutes

| # | Step | Time | Done when |
|---|---|---|---|
| 0 | **Setup.** Create the Supabase project. Run `supabase/schema.sql`. Insert 5–10 hand-written Toronto Events, including one with no coordinates and one running for several weeks, so UI work doesn't wait on GrokBot. Fill in `.env.local`. Run `npm i @supabase/supabase-js leaflet react-leaflet`, then the Arc `shadcn init` and `add @uiarc/arc-foundation`. | 8 min | `npm run dev` starts and Arc foundation.css is loaded |
| 1 | **Read path.** Add `lib/events.ts` with `getUpcomingEvents()`. `page.tsx` prints the titles. | 7 min | The seed titles appear in the browser |
| 2 | **Layout and list.** Dark theme, two-panel split, Arc Card for each Event (R4–R9). | 12 min | A styled, scrollable list with working sign-up buttons |
| 3 | **Map.** `event-map.tsx` with dark tiles, pins, popups. List and map stay in sync through `selectedId` (R10–R13). | 15 min | Clicking a card moves the map to its pin, and clicking a pin scrolls the list to its card |
| 4 | **Filters.** `filterEvents()` plus an assert-based self-check (overlap and free-only cases). Filter bar built from Arc Search field, Chip group, Segmented control / Date range picker, Switch, plus the count (R14–R18). | 13 min | Each filter narrows both panels |
| 5 | **Buffer.** Empty state, check against real GrokBot rows, fix whatever broke. | 5 min | Demo-ready |

If time runs short, drop these in this order: the custom date range (keep the presets), card images, the highlight when a pin is clicked.

## Next

- Deploy to Vercel, with the env vars set in the project.
- Neighbourhood filter (this needs a `neighbourhood` field from GrokBot, so update `DATA_MODEL.md` first).
- A "search this area" button that filters by the visible map bounds.
- Keep the filters in the URL so a search can be shared.
- A mobile layout, with the map and list as tabs.

## Later

- Light theme.
- Move filtering into the Supabase query once there are more than a few thousand upcoming Events (`DECISIONS.md` D4).
- Saved or favourite Events. This is the first feature that would need accounts.
