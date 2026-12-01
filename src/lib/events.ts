/**
 * The app's only database access: read upcoming Events from Supabase.
 *
 * Result: every upcoming Event (ends_at >= now), soonest start first. Filtering
 * happens later in the browser (DECISIONS.md D4). The app reads with the anon
 * key, which row-level security limits to SELECT (DECISIONS.md D2).
 *
 * Field meanings: DATA_MODEL.md. Field source of truth: supabase/schema.sql.
 */
import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";

/** One of the Categories allowed by the `category` check in supabase/schema.sql. */
export type Category =
  | "holiday"
  | "market"
  | "music"
  | "arts"
  | "outdoor"
  | "food"
  | "family"
  | "sports"
  | "other";

/** One row of the `events` table. Timestamps are ISO strings with an offset. */
export type Event = {
  id: string;
  url: string;
  title: string;
  description: string;
  category: Category;
  starts_at: string;
  ends_at: string;
  schedule_text: string | null;
  venue_name: string;
  address: string;
  lat: number | null; // null with lng: the Event is listed but gets no map pin
  lng: number | null;
  is_free: boolean;
  price_text: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
};

/**
 * Returns every upcoming Event, sorted by starts_at ascending.
 *
 * Cached with the `minutes` profile (refetched at most once a minute), so new
 * GrokBot rows appear within 5 minutes without a redeploy (REQUIREMENTS.md R3).
 */
export async function getUpcomingEvents(): Promise<Event[]> {
  "use cache";
  cacheLife("minutes");

  const nowIso = new Date().toISOString();
  const { data, error } = await supabaseClient()
    .from("events")
    .select("*")
    .gte("ends_at", nowIso)
    .order("starts_at", { ascending: true });

  if (error) throw new Error(`Could not load events from Supabase: ${error.message}`);
  return data as Event[];
}

/** Returns a server-side Supabase client using the read-only anon key from .env.local. */
function supabaseClient() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  // Missing settings would otherwise surface as an obscure "supabaseUrl is required".
  if (!url || !anonKey) {
    throw new Error("Set SUPABASE_URL and SUPABASE_ANON_KEY in .env.local (see ARCHITECTURE.md).");
  }

  // No user sessions exist in this app, so don't try to persist one.
  return createClient(url, anonKey, { auth: { persistSession: false } });
}
