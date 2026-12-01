/**
 * Tests for formatEventDates: the Toronto-time date line on each Event card.
 * Run with `npm test`. Expected strings are written by hand from the card spec
 * (REQUIREMENTS.md R6), with Intl's thin and narrow spaces folded to plain spaces.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatEventDates } from "./format-event.ts";

/** Returns `text` with every Unicode space (Intl uses thin and narrow ones) as a plain space. */
function plainSpaces(text: string): string {
  return text.replace(/\s/g, " ");
}

test("a one-day Event shows its weekday, date and start-to-end times", () => {
  const line = formatEventDates("2026-12-05T18:00:00-05:00", "2026-12-05T22:00:00-05:00");
  assert.equal(plainSpaces(line), "Sat, Dec 5, 6:00 – 10:00 PM");
});

test("a multi-day run shows only its first and last dates", () => {
  const line = formatEventDates("2026-11-13T11:00:00-05:00", "2026-12-31T22:00:00-05:00");
  assert.equal(plainSpaces(line), "Nov 13 – Dec 31");
});

test("a run that crosses into a new year shows both years", () => {
  const line = formatEventDates("2026-12-01T10:00:00-05:00", "2027-03-01T22:00:00-05:00");
  assert.equal(plainSpaces(line), "Dec 1, 2026 – Mar 1, 2027");
});

test("a late-evening Event is dated by its Toronto day, not its UTC day", () => {
  // 03:00–04:00 UTC on Dec 6 is 10–11 PM on Dec 5 in Toronto: still a one-day Event.
  const line = formatEventDates("2026-12-06T03:00:00Z", "2026-12-06T04:00:00Z");
  assert.equal(plainSpaces(line), "Sat, Dec 5, 10:00 – 11:00 PM");
});
