"use client";

/**
 * The right-panel Leaflet map (REQUIREMENTS.md R10–R13).
 *
 *   Pins       -- one per Event with coordinates (R11); Events without lat/lng stay in the list only.
 *   Pin click  -- selects the Event from the map, so the list scrolls to and highlights its card (R13).
 *                 The map itself stays put: the reader is already looking at that pin.
 *   Card click -- selects the Event from the list, so the map flies to its pin and opens its popup (R12).
 *
 * Leaflet touches `window`, so the Explorer loads this file with next/dynamic and ssr: false.
 */
import "leaflet/dist/leaflet.css";
import type { CircleMarker as LeafletCircleMarker } from "leaflet";
import { useEffect, useRef, type RefObject } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import type { Event } from "@/lib/events";
import { formatEventDates } from "@/lib/format-event";

const TORONTO_CENTRE: [number, number] = [43.6532, -79.3832];
const CITY_ZOOM = 12;
const SELECTED_ZOOM = 15;

// Esri Dark Gray Canvas: needs no API key and matches the Arc dark theme (DECISIONS.md D11).
// Two layers: the dark base map, then street and place labels drawn over it.
const ESRI_TILES = "https://services.arcgisonline.com/ArcGIS/rest/services/Canvas";
const BASE_TILES_URL = `${ESRI_TILES}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`;
const LABEL_TILES_URL = `${ESRI_TILES}/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`;
// Esri has no tiles past this zoom; Leaflet stretches the last ones instead of showing blanks.
const ESRI_MAX_ZOOM = 16;
const TILES_ATTRIBUTION =
  'Powered by <a href="https://www.esri.com">Esri</a> &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/**
 * The Event picked in either panel, and which panel it was picked in.
 * Every click makes a new object, so clicking the same card twice still flies the map back to it.
 */
export type Selection = { id: string; from: "list" | "map" } | null;

type EventMapProps = {
  events: Event[];
  selection: Selection;
  onSelect: (id: string) => void;
  /** Called when an Event's popup closes, so its card stops being highlighted. */
  onDeselect: (id: string) => void;
};

/** Returns a full-size map of Toronto with one pin and popup per Event that has coordinates. */
export function EventMap({ events, selection, onSelect, onDeselect }: EventMapProps) {
  // Each pin's Leaflet layer by Event id, so a card click can open that pin's popup.
  const pinsById = useRef(new Map<string, LeafletCircleMarker>());

  return (
    <MapContainer center={TORONTO_CENTRE} zoom={CITY_ZOOM} className="h-full w-full">
      <TileLayer url={BASE_TILES_URL} attribution={TILES_ATTRIBUTION} maxNativeZoom={ESRI_MAX_ZOOM} />
      <TileLayer url={LABEL_TILES_URL} maxNativeZoom={ESRI_MAX_ZOOM} />
      {events.map((event) => {
        // No coordinates from GrokBot: listed, but no pin (R11).
        if (event.lat === null || event.lng === null) return null;

        return (
          <CircleMarker
            key={event.id}
            center={[event.lat, event.lng]}
            radius={8}
            className="event-pin"
            ref={(pin) => {
              if (pin) pinsById.current.set(event.id, pin);
              else pinsById.current.delete(event.id);
            }}
            eventHandlers={{
              click: () => onSelect(event.id),
              popupclose: () => onDeselect(event.id),
            }}
          >
            <Popup>
              <EventPopup event={event} />
            </Popup>
          </CircleMarker>
        );
      })}
      <FlyToSelected selection={selection} pinsById={pinsById} />
    </MapContainer>
  );
}

/** Returns the popup body for one Event: title, date, Venue and sign-up link (R12). */
function EventPopup({ event }: { event: Event }) {
  return (
    <div className="flex flex-col gap-1">
      <strong>{event.title}</strong>
      <span>{formatEventDates(event.starts_at, event.ends_at)}</span>
      <span>{event.venue_name}</span>
      <a href={event.url} target="_blank" rel="noopener noreferrer">
        Sign up / Details
      </a>
    </div>
  );
}

/**
 * Renders nothing. Whenever an Event is selected from the list, flies the map to
 * its pin and opens its popup once the flight lands (R12).
 */
function FlyToSelected({
  selection,
  pinsById,
}: {
  selection: Selection;
  pinsById: RefObject<Map<string, LeafletCircleMarker>>;
}) {
  const map = useMap();

  useEffect(() => {
    // Nothing selected, or a pin click: the reader is already looking at that pin.
    if (selection?.from !== "list") return;

    const pin = pinsById.current.get(selection.id);
    // The selected Event has no coordinates: close the old popup so the map doesn't point at a different Event.
    if (!pin) {
      map.closePopup();
      return;
    }

    // Never zoom out: a reader already zoomed in past SELECTED_ZOOM keeps their zoom.
    const zoom = Math.max(map.getZoom(), SELECTED_ZOOM);
    // Opening the popup mid-flight would make its auto-pan fight the flight, so wait for it to land.
    const openPopup = () => pin.openPopup();
    map.once("moveend", openPopup);
    map.flyTo(pin.getLatLng(), zoom);

    // A newer selection before landing cancels this popup.
    return () => {
      map.off("moveend", openPopup);
    };
  }, [map, selection, pinsById]);

  return null;
}
