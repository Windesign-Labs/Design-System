import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The neutrals follow the primary, lightly: every `color.paper` step carries a quarter
// tint and takes the accent's hue. The plain values hold the default accent's hue; the
// build adds a rule that swaps in the hue of whatever the accent is re-pointed to.

type Token = { $value: string };
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const { color } = JSON.parse(read("../src/primitives/color.json")) as { color: Record<string, Record<string, Token>> };
const resolved = JSON.parse(read("../dist/json/light.json")) as Record<string, string>;
const baseCss = read("../dist/css/base.css");

const OKLCH = /^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/;
const parse = (value: string) => {
  const match = OKLCH.exec(value);
  if (!match) throw new Error(`not oklch(L% C H): ${value}`);
  return { l: match[1]!, c: match[2]!, h: Number(match[3]) };
};

const steps = Object.entries(color.paper!).filter(([step]) => !step.startsWith("$")) as [string, Token][];
const accentHue = parse(resolved["ds-color-accent-600"]!).h;

describe("neutrals follow the primary, lightly", () => {
  it("every step carries the default accent's hue", () => {
    for (const [step, token] of steps) expect(parse(token.$value).h, `paper.${step}`).toBe(accentHue);
  });

  it("the tint is a quarter: never above 0.008 chroma", () => {
    for (const [step, token] of steps) {
      const chroma = Number(parse(token.$value).c);
      expect(chroma, `paper.${step}`).toBeGreaterThan(0);
      expect(chroma, `paper.${step}`).toBeLessThanOrEqual(0.008);
    }
  });

  it("the built CSS re-points every step at the accent, with the same lightness and chroma", () => {
    const block = baseCss.slice(baseCss.indexOf("@supports (color: oklch(from"));
    expect(block, "the @supports rule is missing from base.css").not.toBe("");
    for (const [step, token] of steps) {
      const { l, c } = parse(token.$value);
      expect(block).toContain(`--ds-color-paper-${step}: oklch(from var(--ds-color-accent-600) ${l}% calc(${c} * min(1, c * 20)) h);`);
    }
  });

  it("the plain values come first, so browsers without relative colours keep them", () => {
    for (const [step, token] of steps) {
      const plain = baseCss.indexOf(`--ds-color-paper-${step}: ${token.$value};`);
      expect(plain, `paper.${step}`).toBeGreaterThan(-1);
      expect(plain).toBeLessThan(baseCss.indexOf("@supports (color: oklch(from"));
    }
  });
});
