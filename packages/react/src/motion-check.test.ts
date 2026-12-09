// The motion rule (rules/motion.md): everything moves with the motion tokens,
// so a new component gets the system's timing without anyone remembering it.
// Run `node tools/motion-check/scan.mjs` to see every finding.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
// @ts-expect-error plain .mjs tool without types
import { BASELINE_FILE, scan } from "../../../tools/motion-check/scan.mjs";

type Finding = { file: string; at: string; rule: string; use: string };
const { hard, soft } = scan() as { hard: Finding[]; soft: Finding[] };
const baseline: Record<string, number> = existsSync(BASELINE_FILE) ? JSON.parse(readFileSync(BASELINE_FILE, "utf8")) : {};

describe("motion rule", () => {
  it("durations and easings come from the motion tokens", () => {
    const report = hard.map((f) => `  ${f.at}  ${f.rule} → use ${f.use}`);
    expect(report, `Motion values outside the tokens. Use the token, or add a reviewed "// motion-ok: <reason>" comment:\n${report.join("\n")}`).toEqual([]);
  });

  it("anything that moves honours reduced motion (legacy files are baselined)", () => {
    const fresh = soft.filter((f) => !baseline[f.file]).map((f) => `  ${f.at}  → ${f.use}`);
    expect(fresh, `New code moves things without a reduced-motion fallback:\n${fresh.join("\n")}`).toEqual([]);
  });

  it("the legacy baseline only goes down", () => {
    const now = new Set(soft.map((f) => f.file));
    // Agentic DS Pro files are only here when the private source is checked out.
    const stale = Object.keys(baseline).filter((f) => !now.has(f) && existsSync(join(__dirname, f)));
    expect(stale, `Fixed, so remove from the baseline: node tools/motion-check/scan.mjs --baseline\n${stale.join("\n")}`).toEqual([]);
  });
});
