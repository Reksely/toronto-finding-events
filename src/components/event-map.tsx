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
import { Card } from "@/components/arc/card/card";
import type { Event } from "@/lib/events";
import { EventFacts, eventImage, SignUpButton } from "./event-list";

const TORONTO_CENTRE: [number, number] = [43.6532, -79.3832];
const CITY_ZOOM = 12;
const SELECTED_ZOOM = 15;
/** The popup Card's width in px: about the list's card width, so the two read as the same Card. */
const POPUP_WIDTH = 288;

// CARTO Voyager: free key, coloured streets, parks and labels that read like a street map (DECISIONS.md D6).
// Without a valid key CARTO serves "API key required" watermark tiles instead of the map.
const TILES_URL = `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${process.env.NEXT_PUBLIC_CARTO_KEY ?? ""}`;
const TILES_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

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
      <TileLayer url={TILES_URL} attribution={TILES_ATTRIBUTION} />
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
            <Popup className="event-popup" minWidth={POPUP_WIDTH} maxWidth={POPUP_WIDTH}>
              <EventPopup event={event} />
            </Popup>
          </CircleMarker>
        );
      })}
      <FlyToSelected selection={selection} pinsById={pinsById} />
    </MapContainer>
  );
}

/**
 * Returns the popup body for one Event: the same Arc Card as its list item, with
 * image, title, Category, dates, price, Venue and sign-up button (R12).
 */
function EventPopup({ event }: { event: Event }) {
  return (
    <Card
      title={event.title}
      media={eventImage(event)}
      meta={event.venue_name}
      action={<SignUpButton event={event} />}
    >
      <EventFacts event={event} />
    </Card>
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
