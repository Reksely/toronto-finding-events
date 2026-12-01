"use client";

/**
 * The Explorer: the header on top (R24, R25), filters and Event list on the left, map on the right (REQUIREMENTS.md R4).
 *
 * It holds four pieces of state:
 *   filters   -- filterEvents() turns (events, filters) into `visible`, which both panels show (R14–R18).
 *   selection -- the one Event picked in either panel. Clicking a card flies the map
 *                to its pin (R12); clicking a pin scrolls the list to its card (R13).
 *   location  -- Your location once the viewer shares it: both panels show Distances,
 *                and the map shows where you are (R19–R21).
 *   order     -- the list's order: soonest first (R8), or nearest first once Your location
 *                is known (R22). Picking Nearest asks for Your location if it isn't known yet.
 */
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { sortByDistance } from "@/lib/distance";
import type { Category, Event } from "@/lib/events";
import { filterEvents, NO_FILTERS, type EventFilters } from "@/lib/filter-events";
import { AppHeader } from "./app-header";
import { EventFilterBar } from "./event-filters";
import { EventList } from "./event-list";
import type { Selection } from "./event-map";
import { LocationControl, useYourLocation } from "./your-location";

// Leaflet needs `window`, so the map only renders in the browser.
const EventMap = dynamic(() => import("./event-map").then((module) => module.EventMap), { ssr: false });

type SortOrder = "soonest" | "nearest";

const SORT_ORDERS: { value: SortOrder; label: string }[] = [
  { value: "soonest", label: "Soonest" },
  { value: "nearest", label: "Nearest" },
];

/** Returns the full-screen two-panel layout for the given upcoming Events. */
export function Explorer({ events }: { events: Event[] }) {
  const [filters, setFilters] = useState<EventFilters>(NO_FILTERS);
  const [selection, setSelection] = useState<Selection>(null);
  const [order, setOrder] = useState<SortOrder>("soonest");
  const location = useYourLocation();
  const sidebarRef = useRef<HTMLElement>(null);

  const visible = filterEvents(events, filters);
  const selectedId = selection?.id ?? null;
  const you = location.fix?.position ?? null;
  // When the browser gives no location, the control falls back to Soonest so it matches the list.
  const shownOrder: SortOrder = order === "nearest" && location.status !== "failed" ? "nearest" : "soonest";
  // While the first reading is on its way, the list stays soonest first.
  const listed = shownOrder === "nearest" && you ? sortByDistance(visible, you) : visible;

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
  /** Adds or removes one Category, as a header bot or a Category chip does (R15, R24). */
  const toggleCategory = (category: Category) => {
    const categories = filters.categories.includes(category)
      ? filters.categories.filter((picked) => picked !== category)
      : [...filters.categories, category];
    changeFilters({ ...filters, categories });
  };
  // With nothing upcoming at all, no filter is hiding anything, so the list offers no "Clear filters".
  const clearFilters = events.length > 0 ? () => changeFilters(NO_FILTERS) : null;
  /** Changes the list's order; Nearest asks for Your location first if there is no reading yet. */
  const changeOrder = (next: SortOrder) => {
    setOrder(next);
    if (next === "nearest" && !location.fix && location.status !== "locating") location.locate();
  };

  return (
    <div className="flex h-dvh flex-col">
      <AppHeader events={events} categories={filters.categories} onToggleCategory={toggleCategory} />
      <div className="flex min-h-0 flex-1">
        <aside
          ref={sidebarRef}
          className="flex w-[400px] shrink-0 flex-col border-r"
          style={{ borderColor: "var(--border)", background: "var(--background)" }}
        >
          <header className="flex flex-col gap-3 px-5 pt-5 pb-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                Upcoming
              </h2>
              {/* The count of matching Events (R18); polite so screen readers hear it change. */}
              <p className="text-sm" style={{ color: "var(--text-muted)" }} aria-live="polite">
                {visible.length} {visible.length === 1 ? "event" : "events"}
              </p>
            </div>
            <LocationControl location={location} onLocate={location.locate} />
            <EventFilterBar filters={filters} onChange={changeFilters} boundary={() => sidebarRef.current} />
          </header>
          <div className="flex-1 overflow-y-auto px-5 pb-5">
            {visible.length > 0 && (
              // Sticky, so the order stays in reach while scrolling the list.
              <div
                className="sticky top-0 z-10 flex items-center justify-between py-3"
                style={{ background: "var(--background)" }}
              >
                <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Sort
                </span>
                <SegmentedControl
                  label="Sort events"
                  options={SORT_ORDERS}
                  value={shownOrder}
                  onValueChange={(next) => changeOrder(next as SortOrder)}
                />
              </div>
            )}
            <EventList
              events={listed}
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
    </div>
  );
}
