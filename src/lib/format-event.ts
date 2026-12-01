/**
 * Human-readable text for an Event, shared by the Event card and the map popup.
 *
 * All dates are shown in Toronto time, whatever the viewer's timezone
 * (ARCHITECTURE.md, "Time").
 */
import type { Event } from "./events";

const TORONTO = "America/Toronto";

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
function torontoDay(moment: Date): string {
  return moment.toLocaleDateString("en-CA", { timeZone: TORONTO });
}
