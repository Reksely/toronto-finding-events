<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Toronto Events Explorer

A read-only Next.js page that lists Toronto leisure **Events** from Supabase, with a Leaflet map beside the list. A separate agent, GrokBot, writes every Event.

## Read before working

- `GLOSSARY.md`: always. Use its terms (Event, Venue, Category, Upcoming, Sign-up URL) in code, names and messages.
- `ROADMAP.md`: to find the next step and its "done when" check.
- `REQUIREMENTS.md`: before building or changing any UI behaviour. Cite the R-numbers in commits.
- `DATA_MODEL.md` + `supabase/schema.sql`: before touching the `Event` type, queries or the schema. `schema.sql` is the source of truth for fields and Categories.
- `ARCHITECTURE.md`: before adding a file. Put it where the code layout there says.
- `DECISIONS.md`: before reversing a choice. Add a new numbered entry when you make a choice a future reader would question.

## Rules

- **Read-only app.** The app does exactly one database call: `getUpcomingEvents()` in `src/lib/events.ts`, using the anon key. Changes to Events belong in GrokBot. If the data model has to change, update `DATA_MODEL.md` and `schema.sql` together and flag it for GrokBot.
- **Arc for anything visible.** Add components with `npx shadcn@latest add @uiarc/<name>` into `src/components/arc/` and use them as generated. Use Tailwind classes only for layout (flex/grid, spacing, sizing). Take colours, radii and fonts from Arc CSS variables (`var(--surface)`, `var(--accent)`, …).
- **Leaflet is client-only.** Import `event-map.tsx` through `next/dynamic` with `ssr: false` from a client component, and import `leaflet/dist/leaflet.css`.
- **Filtering lives in `filterEvents()`**: a pure function in `src/lib/filter-events.ts`, with an assert-based self-check. Date filters match on overlap (`starts_at <= rangeEnd && ends_at >= rangeStart`).
- **Toronto time.** Format dates and compute presets with `timeZone: "America/Toronto"`.
- **Secrets stay in `.env.local`.** Refer to secrets by variable name (`SUPABASE_ANON_KEY`, `ARC_PRO_TOKEN`) in docs, code and commits. The service-role key never enters this repo.

## Done means

`npm run lint` and `npm run build` pass, and the step's "done when" check in `ROADMAP.md` is visible in `npm run dev`.
