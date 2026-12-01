/**
 * Tests for the Category Bot drawings (DECISIONS.md D14). Run with `npm test`.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { botName, botSvg, type BotKind } from "./category-bots.ts";

const KINDS: BotKind[] = ["holiday", "market", "music", "arts", "outdoor", "food", "family", "sports", "other", "grokbot"];
const CLASSES = { svg: "s", body: "b", eyes: "e", open: "o", happy: "h" };

test("every bot has its own name, and every Category its own outline", () => {
  assert.equal(new Set(KINDS.map(botName)).size, KINDS.length);
  // GrokBot shares Sports Bot's circle on purpose: it is told apart by its white body.
  const categories = KINDS.filter((kind) => kind !== "grokbot");
  const outlines = new Set(categories.map((kind) => botSvg(kind, CLASSES).match(/<path d="([^"]+)"/)?.[1]));
  assert.equal(outlines.size, categories.length);
});

test("each outline is a closed path that stays inside the 100x100 box", () => {
  for (const kind of KINDS) {
    const path = botSvg(kind, CLASSES).match(/<path d="([^"]+)"/)?.[1] ?? "";
    assert.ok(path.startsWith("M") && path.endsWith("Z"), kind);
    const numbers = path.match(/-?\d+(\.\d+)?/g)!.map(Number);
    assert.ok(numbers.every((value) => value > 0 && value < 100), `${kind} leaves the box`);
  }
});

test("the markup carries the caller's class names, so CSS can animate each part", () => {
  const svg = botSvg("music", CLASSES);
  for (const name of Object.values(CLASSES)) assert.ok(svg.includes(`class="${name}"`), name);
});
