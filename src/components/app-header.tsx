"use client";

/**
 * The top bar, in the spirit of the Grok Bot site (REQUIREMENTS.md R24, R25, DECISIONS.md D14):
 *
 *   Brand      -- the app logo beside the app name as a tracked wordmark.
 *   Bot row    -- one Category Bot per Category. Each is a toggle for that Category, kept in step
 *                 with the Category chips because both edit the same filters (R15, R24).
 *   GrokBot    -- a speech bubble from GrokBot: a short "Thinking" beat, then how many upcoming
 *                 Events it found and how long ago it last found one (R25).
 */
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { botName } from "@/lib/category-bots";
import type { Category, Event } from "@/lib/events";
import { CATEGORIES, categoryLabel, formatAgo } from "@/lib/format-event";
import styles from "./app-header.module.css";
import { BOT_HOST_CLASS, CategoryBot } from "./category-bot";

type AppHeaderProps = {
  /** Every upcoming Event, before filters: GrokBot reports on all it found. */
  events: Event[];
  /** The Categories picked in the filters; empty means all. */
  categories: Category[];
  onToggleCategory: (category: Category) => void;
};

/** Returns the full-width header above the Event list and map. */
export function AppHeader({ events, categories, onToggleCategory }: AppHeaderProps) {
  return (
    <header
      className="flex h-16 shrink-0 items-center gap-6 border-b px-5"
      style={{ borderColor: "var(--border)", background: "var(--background)" }}
    >
      <div className="flex shrink-0 items-center gap-3">
        <Image src="/logo.png" alt="" width={32} height={32} priority />
        <h1 className={styles.wordmark}>Toronto Events</h1>
      </div>

      <nav aria-label="Categories" className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex">
        {CATEGORIES.map((category) => {
          const picked = categories.includes(category);
          return (
            <button
              key={category}
              type="button"
              className={`${BOT_HOST_CLASS} ${styles.botToggle} p-1.5`}
              data-selected={picked}
              data-dimmed={categories.length > 0 && !picked}
              aria-pressed={picked}
              aria-label={categoryLabel(category)}
              title={`${botName(category)}: ${categoryLabel(category)} events`}
              onClick={() => onToggleCategory(category)}
            >
              <CategoryBot category={category} size={30} />
            </button>
          );
        })}
      </nav>

      <GrokBotBubble events={events} />
    </header>
  );
}

/** A clock that ticks once a minute: the minute number in the browser, null while rendering on the server. */
function useMinute(): number | null {
  return useSyncExternalStore(
    (onTick) => {
      const timer = setInterval(onTick, 60_000);
      return () => clearInterval(timer);
    },
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
}

/** Returns GrokBot's report: "I found 23 upcoming events · last one 12 min ago", after a "Thinking" beat. */
function GrokBotBubble({ events }: { events: Event[] }) {
  const minute = useMinute();
  const latest = events.reduce<string | null>(
    (newest, event) => (newest === null || event.updated_at > newest ? event.updated_at : newest),
    null,
  );
  const ago = minute !== null && latest !== null ? formatAgo(latest, new Date(minute * 60_000)) : null;

  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <CategoryBot category="grokbot" size={28} />
      <div className={`${styles.bubble} px-3.5 py-2 text-sm`} aria-live="polite">
        <span className={styles.thinking} aria-hidden="true">
          Thinking
          <span className={styles.dots}>
            <span />
            <span />
            <span />
          </span>
        </span>
        <span className={styles.message}>
          {events.length === 0 ? (
            "I'm still looking for upcoming events"
          ) : (
            <>
              I found <strong>{events.length}</strong> upcoming {events.length === 1 ? "event" : "events"}
              {ago && <span style={{ color: "var(--text-muted)" }}> · newest {ago}</span>}
            </>
          )}
        </span>
      </div>
    </div>
  );
}
