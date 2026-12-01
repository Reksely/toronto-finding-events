/**
 * <CategoryBot>: a Category's bot character, animated (DECISIONS.md D14).
 * The drawing lives in lib/category-bots.ts; the motion in category-bot.module.css beside this file.
 *
 * To make bots react to their surroundings, give a parent BOT_HOST_CLASS: hovering the
 * parent makes its bots wiggle, and data-selected="true" on it makes them hop with happy eyes.
 */
import type { CSSProperties } from "react";
import { botSvg, type BotClasses, type BotKind } from "@/lib/category-bots";
import type { Category } from "@/lib/events";
import styles from "./category-bot.module.css";

const CLASSES: BotClasses = {
  svg: styles.svg,
  body: styles.body,
  eyes: styles.eyes,
  open: styles.open,
  happy: styles.happy,
};

/** Put on a parent to make the bots inside it wiggle on hover and hop while it has data-selected="true". */
export const BOT_HOST_CLASS = styles.host;

/** Returns a negative delay in [0, 4)s from a stable seed, so neighbouring bots blink and breathe out of step. */
function delayFor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `${-(Math.abs(hash) % 4000) / 1000}s`;
}

/**
 * Returns the bot as an HTML string, for places that take markup rather than React,
 * such as a Leaflet divIcon on the map. Static markup from our own code, never Event text.
 */
export function categoryBotHtml(category: Category, seed: string, extraClass = ""): string {
  return `<span class="${styles.bot} ${extraClass}" style="width:100%;height:100%;--bot-delay:${delayFor(seed)}">${botSvg(category, CLASSES)}</span>`;
}

/** The class for a map pin's wrapper: a pointer cursor and a soft shadow. */
export const BOT_PIN_CLASS = styles.pin;

type CategoryBotProps = {
  category: BotKind;
  /** Width and height in px. */
  size?: number;
  /** Any stable string, such as an Event id, to set the bot's blink and breathing phase. Defaults to the Category. */
  seed?: string;
  /** Eyes shut and slow breathing, for empty states. */
  sleepy?: boolean;
  className?: string;
};

/** Returns one animated Category Bot. Decorative: it is hidden from screen readers. */
export function CategoryBot({ category, size = 28, seed, sleepy = false, className = "" }: CategoryBotProps) {
  const style = { width: size, height: size, "--bot-delay": delayFor(seed ?? category) } as CSSProperties;
  return (
    <span
      className={`${styles.bot} ${sleepy ? styles.sleepy : ""} ${className}`}
      style={style}
      // Markup built from our own constants in lib/category-bots.ts, never from Event data.
      dangerouslySetInnerHTML={{ __html: botSvg(category, CLASSES) }}
    />
  );
}
