"use client";

/**
 * The left-panel list of Event cards (REQUIREMENTS.md R6–R9).
 * Events arrive already sorted by starts_at (R8), so the list keeps their order.
 */
import { Badge } from "@/components/arc/badge/badge";
import { Button } from "@/components/arc/button/button";
import { Card } from "@/components/arc/card/card";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import type { Event } from "@/lib/events";
import { formatEventDates, formatPrice } from "@/lib/format-event";

/** Returns one Arc Card per Event, or an empty state when there are none. */
export function EventList({ events }: { events: Event[] }) {
  // shortcut: no "Clear filters" action yet (R9), add it with the filters in roadmap step 4
  if (events.length === 0) {
    return (
      <EmptyState
        title="No upcoming events"
        description="GrokBot hasn't found any upcoming events yet. Check back soon."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {events.map((event) => (
        <li key={event.id}>
          <EventCard event={event} />
        </li>
      ))}
    </ul>
  );
}

/** Returns the card for one Event: image, title, Category, dates, price, Venue and sign-up button (R6, R7). */
function EventCard({ event }: { event: Event }) {
  // GrokBot images come from any host, so a plain <img> avoids listing every domain for next/image.
  // eslint-disable-next-line @next/next/no-img-element
  const image = event.image_url ? <img src={event.image_url} alt="" className="h-32 w-full object-cover" /> : undefined;

  const signUpButton = (
    <Button
      size="sm"
      variant="secondary"
      onClick={() => window.open(event.url, "_blank", "noopener,noreferrer")}
    >
      Sign up / Details
    </Button>
  );

  return (
    <Card title={event.title} media={image} meta={event.venue_name} action={signUpButton}>
      <div className="mt-2 flex flex-col items-start gap-1 text-sm" style={{ color: "var(--text-secondary)" }}>
        <Badge size="sm" pill>{categoryLabel(event.category)}</Badge>
        <span>{formatEventDates(event.starts_at, event.ends_at)}</span>
        <span>{formatPrice(event)}</span>
      </div>
    </Card>
  );
}

/** Returns a Category as a display label: "holiday" -> "Holiday". */
function categoryLabel(category: Event["category"]): string {
  return category[0].toUpperCase() + category.slice(1);
}
