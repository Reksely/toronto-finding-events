/**
 * Home page. Roadmap step 1: proves the read path by listing upcoming Event
 * titles. Step 2 replaces this list with the Explorer layout.
 */
import { getUpcomingEvents } from "@/lib/events";

/** Returns the page: one line per upcoming Event title, soonest first. */
export default async function Home() {
  const events = await getUpcomingEvents();

  return (
    <main className="p-8">
      <h1>{events.length} upcoming events</h1>
      <ul>
        {events.map((event) => (
          <li key={event.id}>{event.title}</li>
        ))}
      </ul>
    </main>
  );
}
