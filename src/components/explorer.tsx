"use client";

/**
 * The Explorer: Event list on the left, map on the right (REQUIREMENTS.md R4).
 *
 * Roadmap step 2 builds the layout and the list. Step 3 adds the map and the
 * selectedId shared between list and map; step 4 adds the filters.
 */
import type { Event } from "@/lib/events";
import { EventList } from "./event-list";

/** Returns the full-screen two-panel layout for the given upcoming Events. */
export function Explorer({ events }: { events: Event[] }) {
  return (
    <div className="flex h-dvh">
      <aside
        className="flex w-[400px] shrink-0 flex-col border-r"
        style={{ borderColor: "var(--border)", background: "var(--background)" }}
      >
        <header className="px-5 pt-5 pb-3">
          <h1 className="text-xl font-semibold" style={{ fontFamily: "var(--font-display)" }}>
            Toronto Events
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {events.length} events
          </p>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-5">
          <EventList events={events} />
        </div>
      </aside>

      {/* Placeholder until the Leaflet map lands in roadmap step 3. */}
      <main className="flex-1" style={{ background: "var(--surface-muted)" }} aria-label="Map" />
    </div>
  );
}
