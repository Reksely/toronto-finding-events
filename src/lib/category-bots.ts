/**
 * Category Bots: one small blob character per Category, drawn as SVG markup.
 *
 * Each bot is a closed outline r(θ) around the centre of a 100×100 box, with two
 * eye dashes on top. Outlines are sampled at evenly spaced angles and joined with
 * smooth curves (Catmull-Rom turned into cubic Béziers), so every shape is code,
 * not artwork. Our own drawings, inspired by the Grok Bot site (DECISIONS.md D14).
 *
 * The markup is a string so the map can put it in a Leaflet divIcon; the React
 * component in components/category-bot/ renders the same string.
 */
import type { Category } from "./events";

/** An outline: the distance from the centre at angle θ (radians, 0 = right, clockwise in screen space). */
type Outline = (theta: number) => number;

type BotSpec = {
  /** Display name, e.g. "Holiday Bot". */
  name: string;
  /** An Arc colour token for the body. */
  color: string;
  outline: Outline;
  /** Whole-body tilt in degrees, for a bit of character. */
  tilt: number;
  /** An Arc colour token for the eyes. Defaults to the light foreground. */
  eyes?: string;
};

/** A bot to draw: a Category's, or GrokBot itself (white, with dark eyes). */
export type BotKind = Category | "grokbot";

const RADIUS = 34;
const SAMPLES = 96;

/** A circle. */
const round: Outline = () => RADIUS;

/** A superellipse: a square with soft corners (power 4) at `size` half-width. */
const squircle =
  (size: number): Outline =>
  (theta) =>
    size / Math.pow(Math.abs(Math.cos(theta)) ** 4 + Math.abs(Math.sin(theta)) ** 4, 1 / 4);

/** A circle with `lobes` bumps of relative height `depth`, turned by `turn` radians. */
const lobed =
  (lobes: number, depth: number, size = RADIUS, turn = 0): Outline =>
  (theta) =>
    size * (1 + depth * Math.cos(lobes * (theta - turn)));

/** An ellipse wider than tall, with a small dent on top: a bean. */
const bean: Outline = (theta) => {
  const ellipse = 1 / Math.sqrt((Math.cos(theta) / 38) ** 2 + (Math.sin(theta) / 27) ** 2);
  const dent = 3.5 * Math.exp(-(((theta + Math.PI / 2) / 0.45) ** 2));
  return ellipse - dent;
};

/** A soft, uneven pebble: two mixed harmonics. */
const pebble: Outline = (theta) => RADIUS * (1 + 0.07 * Math.cos(3 * theta + 0.6) + 0.06 * Math.cos(2 * theta - 0.4));

const BOTS: Record<BotKind, BotSpec> = {
  grokbot: { name: "GrokBot", color: "var(--foreground)", outline: round, tilt: 0, eyes: "var(--background)" },
  holiday: { name: "Holiday Bot", color: "var(--tone-rose)", outline: lobed(5, 0.13, 33, -Math.PI / 2), tilt: 0 },
  market: { name: "Market Bot", color: "color-mix(in oklab, var(--tone-amber), var(--tone-rose) 45%)", outline: bean, tilt: -8 },
  music: { name: "Music Bot", color: "var(--tone-violet)", outline: squircle(30), tilt: 12 },
  arts: { name: "Arts Bot", color: "var(--tone-orchid)", outline: pebble, tilt: 0 },
  outdoor: { name: "Outdoor Bot", color: "var(--tone-green)", outline: lobed(7, 0.07, 34, -Math.PI / 2), tilt: 0 },
  food: { name: "Food Bot", color: "var(--tone-amber)", outline: lobed(3, 0.1, 34, Math.PI / 2), tilt: 0 },
  family: { name: "Family Bot", color: "var(--tone-sky)", outline: lobed(4, 0.24, 31), tilt: 8 },
  sports: { name: "Sports Bot", color: "var(--tone-teal)", outline: round, tilt: 0 },
  other: { name: "Other Bot", color: "var(--accent)", outline: lobed(6, 0.045, 34), tilt: -6 },
};

/** Returns a Category's bot name: "holiday" -> "Holiday Bot". */
export function botName(category: BotKind): string {
  return BOTS[category].name;
}

/** Returns the Arc colour a Category's bot is drawn in, for tints around it. */
export function botColor(category: Category): string {
  return BOTS[category].color;
}

/** Returns a closed, smooth SVG path for an outline centred on (50, 50). */
function outlinePath(outline: Outline): string {
  const points = Array.from({ length: SAMPLES }, (_, index) => {
    const theta = (index / SAMPLES) * Math.PI * 2;
    const radius = outline(theta);
    return [50 + radius * Math.cos(theta), 50 + radius * Math.sin(theta)] as const;
  });
  const at = (index: number) => points[(index + SAMPLES) % SAMPLES];
  const round2 = (value: number) => Math.round(value * 100) / 100;

  let path = `M${round2(points[0][0])} ${round2(points[0][1])}`;
  for (let index = 0; index < SAMPLES; index++) {
    const [x0, y0] = at(index - 1);
    const [x1, y1] = at(index);
    const [x2, y2] = at(index + 1);
    const [x3, y3] = at(index + 2);
    // Catmull-Rom through p1 -> p2, as one cubic Bézier.
    const c1 = [x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6];
    const c2 = [x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6];
    path += `C${round2(c1[0])} ${round2(c1[1])} ${round2(c2[0])} ${round2(c2[1])} ${round2(x2)} ${round2(y2)}`;
  }
  return `${path}Z`;
}

/** Outlines are fixed, so each path is worked out once. */
const pathCache = new Map<BotKind, string>();

function bodyPath(category: BotKind): string {
  let path = pathCache.get(category);
  if (!path) {
    path = outlinePath(BOTS[category].outline);
    pathCache.set(category, path);
  }
  return path;
}

/** The class names the markup uses, so the caller's CSS module can animate each part. */
export type BotClasses = { svg: string; body: string; eyes: string; open: string; happy: string };

/**
 * Returns the SVG markup for a Category's bot. Parts:
 *   body  -- the coloured outline (it breathes and hops)
 *   eyes  -- open dashes, which blink and look around, plus happy "^ ^" arcs shown while selected
 */
export function botSvg(category: BotKind, classes: BotClasses): string {
  const { color, tilt, eyes = "var(--foreground)" } = BOTS[category];
  return (
    `<svg class="${classes.svg}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">` +
    `<g class="${classes.body}"><g transform="rotate(${tilt} 50 50)">` +
    `<path d="${bodyPath(category)}" style="fill:${color}"/>` +
    `<g class="${classes.eyes}">` +
    `<g class="${classes.open}" style="fill:${eyes}">` +
    `<rect x="36" y="35" width="8" height="17" rx="4" transform="rotate(14 40 43.5)"/>` +
    `<rect x="54" y="35" width="8" height="17" rx="4" transform="rotate(14 58 43.5)"/>` +
    `</g>` +
    `<g class="${classes.happy}" style="fill:none;stroke:${eyes}" stroke-width="6" stroke-linecap="round">` +
    `<path d="M33 47 Q40 36 46 46"/><path d="M53 46 Q60 36 66 47"/>` +
    `</g>` +
    `</g></g></g></svg>`
  );
}
