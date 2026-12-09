// The reuse rule (AGENTS.md rule 10): build nothing by hand. Composite code
// uses base components, and a genuinely new base component is listed before
// it is used. Run `node tools/reuse-check/scan.mjs` to see every finding.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
// @ts-expect-error plain .mjs tool without types
import { BASELINE_FILE, COMPOSITE, countByFile, scan } from "../../../tools/reuse-check/scan.mjs";

const ROOT = join(__dirname, "../../..");
const COMPONENTS = join(ROOT, "packages/react/src/components");
const REGISTRY = join(ROOT, "tools/reuse-check/base-components.json");

type Finding = { file: string; at: string; rule: string; use: string };
const registry: Record<string, { components: string[]; summary: string; pro?: boolean }> = JSON.parse(readFileSync(REGISTRY, "utf8"));
// Agentic DS Pro folders are only here when the private source is checked out (tools/pro/overlay.mjs).
const PRO_MANIFEST = join(ROOT, "packages/react/src/pro-files.json");
const HAS_PRO = existsSync(PRO_MANIFEST) && JSON.parse(readFileSync(PRO_MANIFEST, "utf8")).pro === true;
const compositeDirs = new Set((COMPOSITE as string[]).filter((c) => c.startsWith("components/")).map((c) => c.slice("components/".length)));
const baseDirs = readdirSync(COMPONENTS).filter((d) => statSync(join(COMPONENTS, d)).isDirectory() && !compositeDirs.has(d));

describe("reuse rule", () => {
  it("composite code uses base components, not hand-made controls", () => {
    const findings = scan() as Finding[];
    const baseline: Record<string, number> = existsSync(BASELINE_FILE) ? JSON.parse(readFileSync(BASELINE_FILE, "utf8")) : {};
    const counts = countByFile(findings) as Record<string, number>;
    const over = Object.entries(counts).filter(([file, n]) => n > (baseline[file] ?? 0));
    const report = over.flatMap(([file]) => findings.filter((f) => f.file === file).map((f) => `  ${f.at}  ${f.rule} → use ${f.use}`));
    expect(report, `Hand-made controls found. Use the base component instead, or add a reviewed "// reuse-ok: <reason>" comment:\n${report.join("\n")}`).toEqual([]);
  });

  it("legacy findings only go down (lower the baseline when you fix one)", () => {
    const baseline: Record<string, number> = existsSync(BASELINE_FILE) ? JSON.parse(readFileSync(BASELINE_FILE, "utf8")) : {};
    const counts = countByFile(scan()) as Record<string, number>;
    const stale = Object.entries(baseline)
      .filter(([file]) => existsSync(join(ROOT, file)))
      .filter(([file, n]) => (counts[file] ?? 0) < n).map(([file, n]) => `${file}: baseline ${n}, now ${counts[file] ?? 0}`);
    expect(stale, `Run: node tools/reuse-check/scan.mjs --baseline\n${stale.join("\n")}`).toEqual([]);
  });

  it("every base component is listed in base-components.json before it is used", () => {
    const missing = baseDirs.filter((d) => !registry[d]);
    expect(
      missing,
      `New base component folder(s): ${missing.join(", ")}.\nFirst check base-components.json for one that already does this job (a new toggle when SegmentedControl exists is a duplicate). If it is truly new, add it there with a one-line summary.`,
    ).toEqual([]);
    const gone = Object.keys(registry).filter((d) => !baseDirs.includes(d) && (HAS_PRO || !registry[d]?.pro));
    expect(gone, "Listed in base-components.json but the folder is gone").toEqual([]);
  });

  it("every listed base component has a summary and is exported from the package", () => {
    const pro = join(ROOT, "packages/react/src/pro.ts");
    const index = readFileSync(join(ROOT, "packages/react/src/index.ts"), "utf8") + (existsSync(pro) ? readFileSync(pro, "utf8") : "");
    const bad = Object.entries(registry)
      .filter(([d, v]) => (HAS_PRO || !v.pro) && (!v.summary || !index.includes(`./components/${d}/`)))
      .map(([d]) => d);
    expect(bad).toEqual([]);
  });

  it("every composite folder is registered with the checker", () => {
    // A new block or kit folder must be added to COMPOSITE in tools/reuse-check/scan.mjs so it is checked.
    const blocks = readdirSync(join(ROOT, "packages/react/src/blocks")).filter((d) => statSync(join(ROOT, "packages/react/src/blocks", d)).isDirectory());
    expect(blocks.length).toBeGreaterThan(0);
    expect((COMPOSITE as string[]).includes("blocks")).toBe(true);
  });
});
