"use client";

/**
 * The left-panel list of Event cards (REQUIREMENTS.md R6–R9).
 * Events arrive already sorted by starts_at (R8), so the list keeps their order.
 *
 * Clicking a card selects its Event, which moves the map to its pin (R12).
 * The selected card is highlighted and scrolled into view, so a pin click finds it (R13).
 */
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { Card } from "@/components/arc/card/card";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import type { Event } from "@/lib/events";
import { categoryLabel, formatEventDates, formatPrice } from "@/lib/format-event";
import { useEffect, useRef } from "react";

type EventListProps = {
  events: Event[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Resets every filter. Null when there is nothing upcoming at all, so no filter is hiding anything. */
  onClearFilters: (() => void) | null;
};

/** Returns one Arc Card per Event, or an empty state when there are none. */
export function EventList({ events, selectedId, onSelect, onClearFilters }: EventListProps) {
  if (events.length === 0) {
    // Nothing upcoming in the database: clearing filters wouldn't help.
    if (!onClearFilters) {
      return (
        <EmptyState
          title="No upcoming events"
          description="GrokBot hasn't found any upcoming events yet. Check back soon."
        />
      );
    }

    // There are upcoming Events, but the filters hide them all (R9).
    return (
      <EmptyState
        title="No events match"
        description="Try a different search, Category or date."
        action={<Button size="sm" variant="secondary" onClick={onClearFilters}>Clear filters</Button>}
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          selected={event.id === selectedId}
          onSelect={() => onSelect(event.id)}
        />
      ))}
    </ul>
  );
}

/**
 * Returns the list item for one Event: a card with image, title, Category, dates,
 * price, Venue and sign-up button (R6, R7), highlighted while selected.
 */
function EventCard({ event, selected, onSelect }: { event: Event; selected: boolean; onSelect: () => void }) {
  const itemRef = useRef<HTMLLIElement>(null);

  // A pin click selects this Event from the map side: bring its card into view (R13).
  useEffect(() => {
    if (selected) itemRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selected]);

  // GrokBot images come from any host, so a plain <img> avoids listing every domain for next/image.
  // eslint-disable-next-line @next/next/no-img-element
  const image = event.image_url ? <img src={event.image_url} alt="" className="h-32 w-full object-cover" /> : undefined;

  const signUpButton = (
    <Button
      size="sm"
      variant="secondary"
      onClick={(clickEvent) => {
        // Signing up is not selecting: keep the click from reaching the card and moving the map.
        clickEvent.stopPropagation();
        window.open(event.url, "_blank", "noopener,noreferrer");
      }}
    >
      Sign up / Details
    </Button>
  );

  return (
    <li ref={itemRef}>
      <Card
        title={event.title}
        media={image}
        meta={event.venue_name}
        action={signUpButton}
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        style={{ cursor: "pointer", borderColor: selected ? "var(--accent)" : undefined }}
        onClick={onSelect}
        onKeyDown={(keyEvent) => {
          // Only keys pressed on the card itself, not on the sign-up button inside it.
          if (keyEvent.target !== keyEvent.currentTarget) return;
          // Enter and Space select, like a button; Space would otherwise scroll the list.
          if (keyEvent.key === "Enter" || keyEvent.key === " ") {
            keyEvent.preventDefault();
            onSelect();
          }
        }}
      >
        <div className="mt-2 flex flex-col items-start gap-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          <Badge size="sm" pill>{categoryLabel(event.category)}</Badge>
          <span>{formatEventDates(event.starts_at, event.ends_at)}</span>
          <span>{formatPrice(event)}</span>
        </div>
      </Card>
    </li>
  );
}