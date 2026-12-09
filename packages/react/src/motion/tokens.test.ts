// @vitest-environment node
import { readFileSync } from "node:fs";
import { duration, easing, effectDuration, press } from "./tokens";

const tokens = JSON.parse(
  readFileSync(new URL("../../../tokens/dist/json/light.json", import.meta.url), "utf8"),
) as Record<string, string>;

const bezier = (value: string | undefined) =>
  /cubic-bezier\(([^)]+)\)/
    .exec(value ?? "")?.[1]
    ?.split(",")
    .map((n) => Number(n.trim()));

describe("motion tokens mirror", () => {
  it.each(Object.entries(easing))("easing.%s matches --ds-motion-easing-%s", (name, value) => {
    expect(bezier(tokens[`ds-motion-easing-${name}`])).toEqual([...value]);
  });

  it.each(Object.entries(duration))("duration.%s matches --ds-motion-duration-%s", (name, seconds) => {
    expect(tokens[`ds-motion-duration-${name}`]).toBe(`${Math.round(seconds * 1000)}ms`);
  });

  it.each(Object.entries(effectDuration))("effectDuration.%s matches --ds-motion-duration-%s", (name, seconds) => {
    expect(tokens[`ds-motion-duration-${name}`]).toBe(`${seconds * 1000}ms`);
  });

  it("press matches --ds-motion-press-* and the press durations", () => {
    expect(Number(tokens["ds-motion-press-scale"])).toBe(press.scale);
    expect(Number(tokens["ds-motion-press-scale-small"])).toBe(press.scaleSmall);
    expect(Number(tokens["ds-motion-press-scale-icon"])).toBe(press.scaleIcon);
    expect(Number(tokens["ds-motion-press-scale-wide"])).toBe(press.scaleWide);
    expect(bezier(tokens["ds-motion-press-easing"])).toEqual([...press.easing]);
    expect(tokens["ds-motion-duration-press-in"]).toBe(`${press.in * 1000}ms`);
    expect(tokens["ds-motion-duration-press-out"]).toBe(`${press.out * 1000}ms`);
  });
});
