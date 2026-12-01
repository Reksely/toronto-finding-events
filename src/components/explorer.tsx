"use client";

/**
 * The Explorer: filters and Event list on the left, map on the right (REQUIREMENTS.md R4).
 *
 * It holds three pieces of state:
 *   filters   -- filterEvents() turns (events, filters) into `visible`, which both panels show (R14–R18).
 *   selection -- the one Event picked in either panel. Clicking a card flies the map
 *                to its pin (R12); clicking a pin scrolls the list to its card (R13).
 *   location  -- Your location once the viewer shares it: both panels show Distances,
 *                and the map shows where you are (R19–R21).
 */
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Event } from "@/lib/events";
import { filterEvents, NO_FILTERS, type EventFilters } from "@/lib/filter-events";
import { EventFilterBar } from "./event-filters";
import { EventList } from "./event-list";
import type { Selection } from "./event-map";
import { LocationControl, useYourLocation } from "./your-location";

// Leaflet needs `window`, so the map only renders in the browser.
const EventMap = dynamic(() => import("./event-map").then((module) => module.EventMap), { ssr: false });

/** Returns the full-screen two-panel layout for the given upcoming Events. */
export function Explorer({ events }: { events: Event[] }) {
  const [filters, setFilters] = useState<EventFilters>(NO_FILTERS);
  const [selection, setSelection] = useState<Selection>(null);
  const location = useYourLocation();
  const sidebarRef = useRef<HTMLElement>(null);

  const visible = filterEvents(events, filters);
  const selectedId = selection?.id ?? null;
  const you = location.fix?.position ?? null;

  const selectFromList = (id: string) => setSelection({ id, from: "list" });
  const selectFromMap = (id: string) => setSelection({ id, from: "map" });
  // A popup closing clears the selection only if it is still that Event's;
  // opening another pin's popup closes the old one after the new Event is already selected.
  const deselect = (id: string) => setSelection((current) => (current?.id === id ? null : current));
  /** Applies new filters, and drops the selection if they hide the selected Event. */
  const changeFilters = (next: EventFilters) => {
    setFilters(next);
    const stillVisible = filterEvents(events, next).some((event) => event.id === selection?.id);
    if (!stillVisible) setSelection(null);
  };
  // With nothing upcoming at all, no filter is hiding anything, so the list offers no "Clear filters".
  const clearFilters = events.length > 0 ? () => changeFilters(NO_FILTERS) : null;

  return (
    <div className="flex h-dvh">
      <aside
        ref={sidebarRef}
        className="flex w-[400px] shrink-0 flex-col border-r"
        style={{ borderColor: "var(--border)", background: "var(--background)" }}
      >
        <header className="flex flex-col gap-3 px-5 pt-5 pb-3">
          <div className="flex items-center justify-between">
            <h1 className="flex items-center gap-2.5 text-xl font-semibold" style={{ fontFamily: "var(--font-display)" }}>
              <Image src="/logo.png" alt="" width={32} height={32} priority />
              Toronto Events
            </h1>
            {/* The count of matching Events (R18); polite so screen readers hear it change. */}
            <p className="text-sm" style={{ color: "var(--text-muted)" }} aria-live="polite">
              {visible.length} {visible.length === 1 ? "event" : "events"}
            </p>
          </div>
          <LocationControl location={location} onLocate={location.locate} />
          <EventFilterBar filters={filters} onChange={changeFilters} boundary={() => sidebarRef.current} />
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-5">
          <EventList
            events={visible}
            you={you}
            selectedId={selectedId}
            onSelect={selectFromList}
            onClearFilters={clearFilters}
          />
        </div>
      </aside>

      <main className="flex-1" aria-label="Map">
        <EventMap
          events={visible}
          yourFix={location.fix}
          selection={selection}
          onSelect={selectFromMap}
          onDeselect={deselect}
        />
      </main>
    </div>
  );
}
