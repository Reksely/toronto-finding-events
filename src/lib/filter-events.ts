/**
 * The Explorer's filters (REQUIREMENTS.md R14–R17): a pure function from
 * (Events, filters) to the Events both panels show. No React, no database.
 *
 * Result: the Events that pass every filter, in their original order. Filters combine with AND:
 *
 *   Text       -- the search text appears in the title, description or Venue name, ignoring case (R14).
 *   Category   -- the Event's Category is one of the picked ones; none picked means all (R15).
 *   Date       -- the Event's run overlaps the chosen days (R16, DECISIONS.md D5):
 *                   first day of run <= last chosen day  AND  last day of run >= first chosen day.
 *   Free only  -- when on, only Events with is_free (R17).
 *
 * Notation: a "day" is a Toronto calendar day written "YYYY-MM-DD". Days in that form
 * sort as plain strings, so the overlap test is two string comparisons.
 */
import type { Category, Event } from "./events";
// .ts extension: `npm test` runs this file in plain Node, which needs it.
import { torontoDay } from "./format-event.ts";

/** The date choices next to the custom range: Any time / Today / This weekend / This month (R16). */
export type DatePreset = "any" | "today" | "weekend" | "month";

/** An inclusive run of Toronto days, e.g. { first: "2026-12-05", last: "2026-12-06" }. */
export type DayRange = { first: string; last: string };

export type EventFilters = {
  text: string;
  /** Empty means every Category. */
  categories: Category[];
  /** A preset, or a custom range the viewer picked. */
  date: DatePreset | DayRange;
  freeOnly: boolean;
};

export const NO_FILTERS: EventFilters = { text: "", categories: [], date: "any", freeOnly: false };

/**
 * Returns the Events that pass every filter, in their original order.
 * `now` decides what "Today", "This weekend" and "This month" mean; tests pass a fixed one.
 * Without it, the clock is read only when such a preset is chosen (see presetDays).
 */
export function filterEvents(events: Event[], filters: EventFilters, now?: Date): Event[] {
  const search = filters.text.trim().toLowerCase();
  const days = typeof filters.date === "string" ? presetDays(filters.date, now) : filters.date;

  return events.filter((event) => {
    if (search && !matchesText(event, search)) return false;
    if (filters.categories.length > 0 && !filters.categories.includes(event.category)) return false;
    if (days && !runOverlaps(event, days)) return false;
    if (filters.freeOnly && !event.is_free) return false;
    return true;
  });
}

/**
 * Returns the Toronto days a preset covers, or null for "Any time":
 *   today   -- just today
 *   weekend -- this Saturday and Sunday; on a Sunday, just today
 *   month   -- the 1st to the last day of this month
 */
export function presetDays(preset: DatePreset, now?: Date): DayRange | null {
  if (preset === "any") return null;

  // Read the clock only past this point: Next refuses to prerender a page that reads it,
  // and the page is prerendered with "Any time", so this runs only in the browser.
  // shortcut: "today" is read on each render, so a tab left open past midnight keeps
  // yesterday's preset until any filter changes; re-render at Toronto midnight if that matters.
  const today = torontoDay(now ?? new Date());

  if (preset === "today") return { first: today, last: today };

  if (preset === "weekend") {
    const weekday = dayOfWeek(today); // 0 is Sunday, 6 is Saturday
    // Sunday: the weekend has only today left.
    if (weekday === 0) return { first: today, last: today };
    return { first: addDays(today, 6 - weekday), last: addDays(today, 7 - weekday) };
  }

  // month
  const [year, month] = today.split("-").map(Number);
  const lastOfMonth = new Date(Date.UTC(year, month, 0)); // day 0 of the next month is this month's last day
  return { first: `${today.slice(0, 8)}01`, last: lastOfMonth.toISOString().slice(0, 10) };
}

/** Returns true when the lower-cased search text appears in the title, description or Venue name (R14). */
function matchesText(event: Event, search: string): boolean {
  const searchable = [event.title, event.description, event.venue_name];
  return searchable.some((field) => field.toLowerCase().includes(search));
}

/** Returns true when the Event's run shares at least one Toronto day with `days` (R16). */
function runOverlaps(event: Event, days: DayRange): boolean {
  const start = Date.parse(event.starts_at);
  const end = Date.parse(event.ends_at);
  // A run ending exactly at midnight doesn't touch the new day: date it by the moment just before.
  const lastMoment = end > start ? end - 1 : end;

  const firstDayOfRun = torontoDay(new Date(start));
  const lastDayOfRun = torontoDay(new Date(lastMoment));
  return firstDayOfRun <= days.last && lastDayOfRun >= days.first;
}

/** Returns the weekday of a "YYYY-MM-DD" day: 0 is Sunday. Noon UTC keeps it on the same calendar day. */
function dayOfWeek(day: string): number {
  return new Date(`${day}T12:00:00Z`).getUTCDay();
}

/** Returns the "YYYY-MM-DD" day `count` days after `day`. */
function addDays(day: string, count: number): string {
  const moment = new Date(`${day}T12:00:00Z`);
  moment.setUTCDate(moment.getUTCDate() + count);
  return moment.toISOString().slice(0, 10);
}
