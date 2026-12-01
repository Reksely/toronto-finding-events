/**
 * Human-readable text for an Event, shared by the Event card and the map popup.
 *
 * All dates are shown in Toronto time, whatever the viewer's timezone
 * (ARCHITECTURE.md, "Time").
 */
import type { Category, Event } from "./events";

const TORONTO = "America/Toronto";

/**
 * The display label of every Category, in the order the filter chips show them.
 * A Record, so TypeScript flags a Category added to events.ts but missing here.
 * Kept here, not in events.ts, so client code doesn't bundle Supabase.
 */
const CATEGORY_LABELS: Record<Category, string> = {
  holiday: "Holiday",
  market: "Market",
  music: "Music",
  arts: "Arts",
  outdoor: "Outdoor",
  food: "Food",
  family: "Family",
  sports: "Sports",
  other: "Other",
};

/** Every Category, in chip order. */
export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

/** Returns a Category as a display label: "holiday" -> "Holiday". */
export function categoryLabel(category: Category): string {
  return CATEGORY_LABELS[category];
}

/**
 * Returns the date line for an Event's run, in Toronto time:
 *   one day      -> "Sat, Dec 5, 6:00 – 10:00 PM"
 *   several days -> "Nov 13 – Dec 31" (daily hours live in schedule_text)
 *   across years -> "Dec 1, 2026 – Mar 1, 2027"
 */
export function formatEventDates(startsAt: string, endsAt: string): string {
  const start = new Date(startsAt);
  const end = new Date(endsAt);

  if (torontoDay(start) === torontoDay(end)) {
    const oneDay = new Intl.DateTimeFormat("en-US", {
      timeZone: TORONTO,
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    return oneDay.formatRange(start, end);
  }

  // Years only appear when the run crosses into a new one; otherwise they are noise.
  const crossesYear = torontoDay(start).slice(0, 4) !== torontoDay(end).slice(0, 4);
  const severalDays = new Intl.DateTimeFormat("en-US", {
    timeZone: TORONTO,
    month: "short",
    day: "numeric",
    year: crossesYear ? "numeric" : undefined,
  });
  return severalDays.formatRange(start, end);
}

/** Returns the price line for an Event card: "Free", its price_text, or "Paid" when GrokBot gave no price. */
export function formatPrice(event: Pick<Event, "is_free" | "price_text">): string {
  if (event.is_free) return "Free";
  // || not ??: the schema allows an empty price_text, which would print a blank line.
  return event.price_text || "Paid";
}

/** Returns the Toronto calendar day of `moment` as "YYYY-MM-DD" (the en-CA date format). */
export function torontoDay(moment: Date): string {
  return moment.toLocaleDateString("en-CA", { timeZone: TORONTO });
}

/**
 * Returns a Google Maps link with directions from wherever the viewer is to the Event's Venue.
 * Uses the Venue name and address, not lat/lng, so Google shows the place by name.
 */
export function directionsUrl(event: Pick<Event, "venue_name" | "address">): string {
  const destination = `${event.venue_name}, ${event.address}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

/**
 * Returns how long ago `iso` was, from `now`, as short text for the header:
 * "just now" under a minute, then "12 min ago", "3 h ago", "2 d ago".
 * A time in the future (clock skew) also reads "just now".
 */
export function formatAgo(iso: string, now: Date): string {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}
