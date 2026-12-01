"use client";

/**
 * Your location (REQUIREMENTS.md R19–R21): the browser's position for the viewer,
 * used only to show Distances and the "you are here" dot. It never leaves the browser
 * (DECISIONS.md D13).
 *
 *   useYourLocation -- asks the browser when locate() runs, and on load only if the
 *                      viewer already allowed this site, so the page never prompts unasked.
 *   LocationControl -- the "Use my location" button plus a status that morphs from
 *                      locating into a check or a cross (Arc Pro Morph loader).
 */
import { LocateFixed } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/arc/button/button";
import { MorphLoader } from "@/components/arc/morph-loader/morph-loader";
import { formatDistance, type LatLng } from "@/lib/distance";

/** One reading from the browser. Each reading is a new object, so the map moves to every fresh one. */
export type LocationFix = { position: LatLng; accuracyKm: number };

/** Why the browser gave no location: the viewer said no, it couldn't tell, or it can't share one at all. */
type LocationFailure = "denied" | "unavailable" | "unsupported";

export type YourLocation =
  | { status: "idle"; fix: null }
  | { status: "locating"; fix: LocationFix | null }
  | { status: "located"; fix: LocationFix }
  | { status: "failed"; fix: null; failure: LocationFailure };

/** A reading up to 5 minutes old is fine for Distances; 15 s is long enough for a slow Wi-Fi lookup. */
const POSITION_OPTIONS: PositionOptions = { enableHighAccuracy: false, maximumAge: 5 * 60_000, timeout: 15_000 };

/** Returns Your location and locate(), which asks the browser for a fresh reading. */
export function useYourLocation(): YourLocation & { locate: () => void } {
  const [location, setLocation] = useState<YourLocation>({ status: "idle", fix: null });

  const locate = useCallback(() => {
    // Browsers only share a location on HTTPS or localhost.
    if (!("geolocation" in navigator) || !window.isSecureContext) {
      setLocation({ status: "failed", fix: null, failure: "unsupported" });
      return;
    }
    // Keep the last reading while a new one arrives, so Distances don't blink out.
    setLocation((current) => ({ status: "locating", fix: current.fix }));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setLocation({
          status: "located",
          fix: { position: { lat: coords.latitude, lng: coords.longitude }, accuracyKm: coords.accuracy / 1000 },
        }),
      (error) =>
        setLocation({
          status: "failed",
          fix: null,
          failure: error.code === error.PERMISSION_DENIED ? "denied" : "unavailable",
        }),
      POSITION_OPTIONS,
    );
  }, []);

  // A returning viewer who already allowed this site sees Distances straight away, with no prompt.
  useEffect(() => {
    let cancelled = false;
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((permission) => {
        if (!cancelled && permission.state === "granted") locate();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [locate]);

  return { ...location, locate };
}

const FAILURE_TEXT: Record<LocationFailure, string> = {
  denied: "Location is blocked. Allow it in your browser's site settings.",
  unavailable: "Couldn't find your location. Try again.",
  unsupported: "This browser can't share your location.",
};

/** Returns the button that asks for Your location, with a status beside it once it was pressed. */
export function LocationControl({ location, onLocate }: { location: YourLocation; onLocate: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <Button size="sm" variant="secondary" className="shrink-0" onClick={onLocate}>
        <LocateFixed size={14} aria-hidden />
        {location.fix ? "Update location" : "Use my location"}
      </Button>
      {/* Polite, so screen readers hear the result without losing their place. */}
      <p className="flex min-w-0 items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }} aria-live="polite">
        {location.status !== "idle" && (
          <>
            <MorphLoader variant="ring" size={16} status={loaderStatus(location)} decorative className="shrink-0" />
            <span>{statusText(location)}</span>
          </>
        )}
      </p>
    </div>
  );
}

/** Returns the Morph loader's shape: a spinner while locating, then a check or a cross. */
function loaderStatus(location: YourLocation) {
  if (location.status === "located") return "success";
  if (location.status === "failed") return "error";
  return "loading";
}

/** Returns the status line beside the button. A rough reading (over 1 km) says how rough. */
function statusText(location: YourLocation): string {
  switch (location.status) {
    case "idle":
      return "";
    case "locating":
      return "Finding you…";
    case "failed":
      return FAILURE_TEXT[location.failure];
    case "located":
      return location.fix.accuracyKm > 1
        ? `Distances from you (within ${formatDistance(location.fix.accuracyKm)})`
        : "Distances from you";
  }
}
