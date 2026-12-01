/**
 * Tests for the Distance helpers (REQUIREMENTS.md R20). Run with `npm test`.
 * Reference distances were measured by hand on a map between Toronto landmarks.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceKm, eventDistanceKm, formatDistance, sortByDistance } from "./distance.ts";

const UNION_STATION = { lat: 43.6453, lng: -79.3806 };
const DISTILLERY_DISTRICT = { lat: 43.6503, lng: -79.3596 };
const TORONTO_ZOO = { lat: 43.8177, lng: -79.1859 };

test("the same point is zero km away", () => {
  assert.equal(distanceKm(UNION_STATION, UNION_STATION), 0);
});

test("Union Station to the Distillery District is about 1.8 km", () => {
  const km = distanceKm(UNION_STATION, DISTILLERY_DISTRICT);
  assert.ok(km > 1.7 && km < 1.9, `got ${km}`);
});

test("distance is the same in both directions", () => {
  assert.equal(distanceKm(UNION_STATION, TORONTO_ZOO), distanceKm(TORONTO_ZOO, UNION_STATION));
});

test("an Event without coordinates, or no location, has no distance", () => {
  assert.equal(eventDistanceKm({ lat: null, lng: null }, UNION_STATION), null);
  assert.equal(eventDistanceKm(DISTILLERY_DISTRICT, null), null);
  assert.ok(eventDistanceKm(DISTILLERY_DISTRICT, UNION_STATION)! > 1.7);
});

test("short distances are shown in metres, rounded to 50 m", () => {
  assert.equal(formatDistance(0), "50 m");
  assert.equal(formatDistance(0.012), "50 m");
  assert.equal(formatDistance(0.362), "350 m");
  assert.equal(formatDistance(0.96), "950 m");
});

test("distances from 1 km show one decimal, and from 10 km whole km", () => {
  assert.equal(formatDistance(0.99), "1.0 km");
  assert.equal(formatDistance(2.44), "2.4 km");
  assert.equal(formatDistance(9.97), "10 km");
  assert.equal(formatDistance(23.6), "24 km");
});

test("Nearest first puts the closest Venue first", () => {
  const zoo = { title: "Zoo", ...TORONTO_ZOO };
  const distillery = { title: "Distillery", ...DISTILLERY_DISTRICT };
  const station = { title: "Station", ...UNION_STATION };
  const sorted = sortByDistance([zoo, distillery, station], UNION_STATION);
  assert.deepEqual(sorted.map((event) => event.title), ["Station", "Distillery", "Zoo"]);
});

test("Nearest first puts Events without coordinates last, still in their original order", () => {
  const noPinA = { title: "No pin A", lat: null, lng: null };
  const noPinB = { title: "No pin B", lat: null, lng: null };
  const zoo = { title: "Zoo", ...TORONTO_ZOO };
  const sorted = sortByDistance([noPinA, zoo, noPinB], UNION_STATION);
  assert.deepEqual(sorted.map((event) => event.title), ["Zoo", "No pin A", "No pin B"]);
});

test("Nearest first leaves the input array as it was", () => {
  const events = [{ title: "Zoo", ...TORONTO_ZOO }, { title: "Station", ...UNION_STATION }];
  sortByDistance(events, UNION_STATION);
  assert.deepEqual(events.map((event) => event.title), ["Zoo", "Station"]);
});
