import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio, parseColor } from "./color";

// Four accent choices sit on their own ramps, with the brand colour on 600 exactly as it was
// given. The steps around it are tuned so accent text and marks stay readable in both themes.

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as Record<string, string>;
const light = read("../dist/json/light.json");
const dark = read("../dist/json/dark.json");
const color = (tokens: Record<string, string>, name: string) => {
  const value = tokens[`ds-color-${name}`];
  if (value === undefined) throw new Error(`color.${name} is missing from the build`);
  return parseColor(value);
};

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const WHITE = parseColor("#ffffff");

/** The brand colour on 600, and white button text on it. Below 4.5:1 is the colour as given, not a slip. */
const RAMPS = [
  { name: "azure", brand: "#0271e0", whiteText: 4.7 },
  { name: "jade", brand: "#03a665", whiteText: 3.2 },
  { name: "magenta", brand: "#eb10b7", whiteText: 4.0 },
  { name: "iris", brand: "#8e54ff", whiteText: 4.3 },
];

describe.each(RAMPS)("accent ramp $name", ({ name, brand, whiteText }) => {
  it("holds the brand colour on 600, exactly", () => {
    expect(light[`ds-color-${name}-600`]).toBe(brand);
  });

  it("gets darker at every step", () => {
    const onWhite = STEPS.map((step) => contrastRatio(color(light, `${name}-${step}`), WHITE));
    for (let i = 1; i < onWhite.length; i++) expect(onWhite[i]!, `${name}-${STEPS[i]}`).toBeGreaterThan(onWhite[i - 1]!);
  });

  it("white button text on 600 is what the docs say", () => {
    expect(contrastRatio(WHITE, color(light, `${name}-600`))).toBeCloseTo(whiteText, 1);
  });

  it("700 carries white text and reads as accent text in light (4.5:1)", () => {
    expect(contrastRatio(WHITE, color(light, `${name}-700`))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color(light, `${name}-700`), color(light, "bg-muted"))).toBeGreaterThanOrEqual(4.5);
  });

  it("400 reads as accent text in dark (4.5:1)", () => {
    expect(contrastRatio(color(dark, `${name}-400`), color(dark, "bg-surface"))).toBeGreaterThanOrEqual(4.5);
  });

  it("600 shows as a mark on every surface (3:1)", () => {
    expect(contrastRatio(color(light, `${name}-600`), color(light, "bg-surface"))).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(color(dark, `${name}-600`), color(dark, "bg-surface"))).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(color(dark, `${name}-600`), color(dark, "bg-sunken"))).toBeGreaterThanOrEqual(3);
  });
});
