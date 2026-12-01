"use client";

/**
 * The Explorer: Event list on the left, map on the right (REQUIREMENTS.md R4).
 *
 * It holds the selection: the one Event picked in either panel. Clicking a card
 * flies the map to its pin (R12); clicking a pin scrolls the list to its card (R13).
 * Roadmap step 4 adds the filters.
 */
import dynamic from "next/dynamic";
import { useState } from "react";
import type { Event } from "@/lib/events";
import { EventList } from "./event-list";
import type { Selection } from "./event-map";

// Leaflet needs `window`, so the map only renders in the browser.
const EventMap = dynamic(() => import("./event-map").then((module) => module.EventMap), { ssr: false });

/** Returns the full-screen two-panel layout for the given upcoming Events. */
export function Explorer({ events }: { events: Event[] }) {
  const [selection, setSelection] = useState<Selection>(null);
  const selectedId = selection?.id ?? null;

  const selectFromList = (id: string) => setSelection({ id, from: "list" });
  const selectFromMap = (id: string) => setSelection({ id, from: "map" });
  // A popup closing clears the selection only if it is still that Event's;
  // opening another pin's popup closes the old one after the new Event is already selected.
  const deselect = (id: string) => setSelection((current) => (current?.id === id ? null : current));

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
          <EventList events={events} selectedId={selectedId} onSelect={selectFromList} />
        </div>
      </aside>

      <main className="flex-1" aria-label="Map">
        <EventMap events={events} selection={selection} onSelect={selectFromMap} onDeselect={deselect} />
      </main>
    </div>
  );
}
