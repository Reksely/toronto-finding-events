/**
 * Home page: loads every upcoming Event on the server and hands them to the
 * Explorer, which filters and displays them in the browser (DECISIONS.md D4).
 */
import { Explorer } from "@/components/explorer";
import { getUpcomingEvents } from "@/lib/events";

/** Returns the Explorer filled with all upcoming Events. */
export default async function Home() {
  const events = await getUpcomingEvents();
  return <Explorer events={events} />;
}
