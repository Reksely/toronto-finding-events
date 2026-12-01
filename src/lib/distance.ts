/**
 * Distance from Your location to an Event's Venue (GLOSSARY.md "Distance").
 *
 * Distances are straight lines over the Earth's surface, not travel routes, and are
 * computed in the browser from the Venue coordinates GrokBot stored (DECISIONS.md D13).
 */
import type { Event } from "./events";

/** A point on the map in degrees. */
export type LatLng = { lat: number; lng: number };

/** The Earth's mean radius in km. */
const EARTH_RADIUS_KM = 6371;

/** Returns the straight-line distance in km between two points (the haversine formula). */
export function distanceKm(from: LatLng, to: LatLng): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latChange = toRadians(to.lat - from.lat);
  const lngChange = toRadians(to.lng - from.lng);
  const halfChord =
    Math.sin(latChange / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(lngChange / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(halfChord)));
}

/**
 * Returns the km from Your location to the Event's Venue, or null when either is unknown:
 * the viewer hasn't shared a location, or GrokBot found no coordinates for the Venue.
 */
export function eventDistanceKm(event: Pick<Event, "lat" | "lng">, from: LatLng | null): number | null {
  if (!from || event.lat === null || event.lng === null) return null;
  return distanceKm(from, { lat: event.lat, lng: event.lng });
}

/**
 * Returns a new array of the Events nearest first (REQUIREMENTS.md R22). Events GrokBot
 * found no coordinates for go last, and Events at the same Distance keep their order, so
 * both stay soonest first (R8). The input array is left as it was.
 */
export function sortByDistance<T extends Pick<Event, "lat" | "lng">>(events: T[], from: LatLng): T[] {
  return events
    .map((event) => ({ event, km: eventDistanceKm(event, from) }))
    .sort((first, second) => {
      if (first.km === null || second.km === null) return Number(first.km === null) - Number(second.km === null);
      return first.km - second.km;
    })
    .map(({ event }) => event);
}

/**
 * Returns a distance as card text, rounded to what is useful on foot or by transit:
 *   under 1 km -> "350 m" (nearest 50 m, never below "50 m")
 *   under 10 km -> "2.4 km"
 *   otherwise -> "14 km"
 */
export function formatDistance(km: number): string {
  const metres = Math.max(50, Math.round((km * 1000) / 50) * 50);
  if (metres < 1000) return `${metres} m`;
  if (km < 9.95) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}
