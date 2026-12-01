"use client";

/**
 * The left-panel list of Event cards (REQUIREMENTS.md R6–R9).
 * Events arrive already sorted by starts_at (R8), so the list keeps their order.
 *
 * Clicking a card selects its Event, which moves the map to its pin (R12).
 * The selected card is highlighted and scrolled into view, so a pin click finds it (R13).
 * Once the viewer shares Your location, each card shows its Distance (R20).
 * Each card carries its Category Bot, which wiggles on hover and hops while the card is selected (R23).
 */
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { Card } from "@/components/arc/card/card";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import type { Event } from "@/lib/events";
import { eventDistanceKm, formatDistance, type LatLng } from "@/lib/distance";
import { categoryLabel, directionsUrl, formatEventDates, formatPrice } from "@/lib/format-event";
import { useEffect, useRef } from "react";
import { BOT_HOST_CLASS, CategoryBot } from "./category-bot";

type EventListProps = {
  events: Event[];
  /** Your location, or null until the viewer shares it. */
  you: LatLng | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Resets every filter. Null when there is nothing upcoming at all, so no filter is hiding anything. */
  onClearFilters: (() => void) | null;
};

/** Returns one Arc Card per Event, or an empty state when there are none. */
export function EventList({ events, you, selectedId, onSelect, onClearFilters }: EventListProps) {
  if (events.length === 0) {
    // Nothing upcoming in the database: clearing filters wouldn't help.
    if (!onClearFilters) {
      return (
        <EmptyState
          icon={<CategoryBot category="grokbot" size={32} sleepy />}
          title="No upcoming events"
          description="GrokBot hasn't found any upcoming events yet. Check back soon."
        />
      );
    }

    // There are upcoming Events, but the filters hide them all (R9).
    return (
      <EmptyState
        icon={<CategoryBot category="other" size={32} sleepy />}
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
          you={you}
          selected={event.id === selectedId}
          onSelect={() => onSelect(event.id)}
        />
      ))}
    </ul>
  );
}

/**
 * Returns the list item for one Event: a card with image, title, Category, dates,
 * price, directions and sign-up buttons (R6, R7), highlighted while selected.
 */
function EventCard({
  event,
  you,
  selected,
  onSelect,
}: {
  event: Event;
  you: LatLng | null;
  selected: boolean;
  onSelect: () => void;
}) {
  const itemRef = useRef<HTMLLIElement>(null);

  // A pin click selects this Event from the map side: bring its card into view (R13).
  useEffect(() => {
    if (selected) itemRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selected]);

  return (
    <li ref={itemRef} className={BOT_HOST_CLASS} data-selected={selected}>
      <Card
        title={event.title}
        media={eventImage(event)}
        action={<EventActions event={event} />}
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
        <EventFacts event={event} you={you} />
      </Card>
    </li>
  );
}

/**
 * Returns the Event's image for a Card's media slot, or undefined when GrokBot found none,
 * so the Card leaves out its media area. Shared with the map popup.
 */
export function eventImage(event: Event) {
  if (!event.image_url) return undefined;
  // GrokBot images come from any host, so a plain <img> avoids listing every domain for next/image.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={event.image_url} alt="" className="h-32 w-full object-cover" />;
}

/**
 * Returns the Category badge, date line, price line and, once Your location is known,
 * the Distance to the Venue under a Card's title (R20). Shared with the map popup.
 */
export function EventFacts({ event, you }: { event: Event; you: LatLng | null }) {
  const km = eventDistanceKm(event, you);
  return (
    <div className="mt-2 flex flex-col items-start gap-1 text-sm" style={{ color: "var(--text-secondary)" }}>
      <span className="flex items-center gap-2">
        <CategoryBot category={event.category} size={26} seed={event.id} />
        <Badge size="sm" pill>{categoryLabel(event.category)}</Badge>
      </span>
      <span>{formatEventDates(event.starts_at, event.ends_at)}</span>
      <span>{formatPrice(event)}</span>
      {km !== null && <span>{formatDistance(km)} away</span>}
    </div>
  );
}

/** Returns the card footer buttons: directions to the Venue, then the Sign-up URL. Shared with the map popup. */
export function EventActions({ event }: { event: Event }) {
  return (
    <>
      <ExternalLinkButton href={directionsUrl(event)} label={`Directions to ${event.venue_name}`}>
        Directions
      </ExternalLinkButton>
      <ExternalLinkButton href={event.url}>Sign up / Details</ExternalLinkButton>
    </>
  );
}

/** Returns a button that opens `href` in a new tab without selecting the card it sits in. */
function ExternalLinkButton({ href, label, children }: { href: string; label?: string; children: string }) {
  return (
    <Button
      size="sm"
      variant="secondary"
      aria-label={label}
      onClick={(clickEvent) => {
        // Opening a link is not selecting: keep the click from reaching the card and moving the map.
        clickEvent.stopPropagation();
        window.open(href, "_blank", "noopener,noreferrer");
      }}
    >
      {children}
    </Button>
  );
}
