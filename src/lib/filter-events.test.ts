/**
 * Tests for filterEvents and presetDays (REQUIREMENTS.md R14–R17). Run with `npm test`.
 * "Now" is fixed at Friday Dec 4 2026, noon Toronto time, so the presets are:
 *   Today = Dec 4, This weekend = Dec 5–6, This month = Dec 1–31.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Event } from "./events.ts";
import { filterEvents, NO_FILTERS, presetDays } from "./filter-events.ts";

const NOW = new Date("2026-12-04T12:00:00-05:00");

/** Returns an Event with sensible defaults; each test overrides only the fields it is about. */
function makeEvent(fields: Partial<Event>): Event {
  return {
    id: fields.title ?? "id",
    url: "https://example.com",
    title: "Untitled",
    description: "",
    category: "other",
    starts_at: "2026-12-10T18:00:00-05:00",
    ends_at: "2026-12-10T20:00:00-05:00",
    schedule_text: null,
    venue_name: "Somewhere",
    address: "",
    lat: null,
    lng: null,
    is_free: false,
    price_text: null,
    image_url: null,
    created_at: "",
    updated_at: "",
    ...fields,
  };
}

/** Returns the titles of the Events that pass `filters`, for readable assertions. */
function titles(events: Event[], filters: Partial<typeof NO_FILTERS>): string[] {
  return filterEvents(events, { ...NO_FILTERS, ...filters }, NOW).map((event) => event.title);
}

test("presets cover the right Toronto days", () => {
  assert.equal(presetDays("any", NOW), null);
  assert.deepEqual(presetDays("today", NOW), { first: "2026-12-04", last: "2026-12-04" });
  assert.deepEqual(presetDays("weekend", NOW), { first: "2026-12-05", last: "2026-12-06" });
  assert.deepEqual(presetDays("month", NOW), { first: "2026-12-01", last: "2026-12-31" });
});

test("on a Sunday, This weekend is only today", () => {
  const sunday = new Date("2026-12-06T10:00:00-05:00");
  assert.deepEqual(presetDays("weekend", sunday), { first: "2026-12-06", last: "2026-12-06" });
});

test("late on Friday night in Toronto is still Friday, though UTC has moved on", () => {
  const fridayNight = new Date("2026-12-04T23:30:00-05:00"); // Dec 5, 04:30 UTC
  assert.deepEqual(presetDays("today", fridayNight), { first: "2026-12-04", last: "2026-12-04" });
});

test("a long run matches any date range it overlaps, not only its start (R16)", () => {
  const market = makeEvent({ title: "Market", starts_at: "2026-11-14T11:00:00-05:00", ends_at: "2026-12-31T22:00:00-05:00" });
  const nextWeek = makeEvent({ title: "Next week", starts_at: "2026-12-10T18:00:00-05:00", ends_at: "2026-12-10T20:00:00-05:00" });
  const events = [market, nextWeek];

  assert.deepEqual(titles(events, { date: "weekend" }), ["Market"]);
  assert.deepEqual(titles(events, { date: "month" }), ["Market", "Next week"]);
  assert.deepEqual(titles(events, { date: { first: "2027-01-01", last: "2027-01-31" } }), []);
});

test("an evening Event is dated by its Toronto day: 8 PM Dec 5 is on the weekend, not Dec 6 UTC", () => {
  const evening = makeEvent({ title: "Evening", starts_at: "2026-12-05T20:00:00-05:00", ends_at: "2026-12-05T23:00:00-05:00" });
  assert.deepEqual(titles([evening], { date: "today" }), []);
  assert.deepEqual(titles([evening], { date: { first: "2026-12-05", last: "2026-12-05" } }), ["Evening"]);
});

test("a run ending exactly at midnight does not count as running on the next day", () => {
  const lateShow = makeEvent({ title: "Late show", starts_at: "2026-12-05T20:00:00-05:00", ends_at: "2026-12-06T00:00:00-05:00" });
  assert.deepEqual(titles([lateShow], { date: { first: "2026-12-06", last: "2026-12-06" } }), []);
  assert.deepEqual(titles([lateShow], { date: { first: "2026-12-05", last: "2026-12-05" } }), ["Late show"]);
});

test("free only keeps just the free Events (R17)", () => {
  const events = [makeEvent({ title: "Free", is_free: true }), makeEvent({ title: "Paid", is_free: false })];
  assert.deepEqual(titles(events, { freeOnly: true }), ["Free"]);
});

test("text search matches title, description or Venue, ignoring case (R14)", () => {
  const events = [
    makeEvent({ title: "Carol Concert" }),
    makeEvent({ title: "Skating", description: "Free CAROLS on ice" }),
    makeEvent({ title: "Market", venue_name: "Carolina Hall" }),
    makeEvent({ title: "Ballet" }),
  ];
  assert.deepEqual(titles(events, { text: "  carol " }), ["Carol Concert", "Skating", "Market"]);
});

test("categories: none picked means all, otherwise any of the picked (R15)", () => {
  const events = [makeEvent({ title: "Gig", category: "music" }), makeEvent({ title: "Fair", category: "market" })];
  assert.deepEqual(titles(events, { categories: [] }), ["Gig", "Fair"]);
  assert.deepEqual(titles(events, { categories: ["music", "food"] }), ["Gig"]);
});

test("filters combine with AND", () => {
  const events = [
    makeEvent({ title: "Free gig", category: "music", is_free: true }),
    makeEvent({ title: "Paid gig", category: "music", is_free: false }),
    makeEvent({ title: "Free fair", category: "market", is_free: true }),
  ];
  assert.deepEqual(titles(events, { categories: ["music"], freeOnly: true }), ["Free gig"]);
});
