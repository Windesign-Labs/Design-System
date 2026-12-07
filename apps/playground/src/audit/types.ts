/* The audit data model. One Audit per catalog slug; system-wide issues are
   written once and components point at them. */

export type Severity = "high" | "medium" | "low";

export interface Option {
  label: string;
  detail: string;
}

export interface Finding {
  id: string;
  /** Rule ids from packages/react/rules/principles.md, e.g. "C9". */
  rules: string[];
  severity: Severity;
  problem: string;
  /** What was measured or seen. */
  evidence?: string;
  options?: Option[];
  /** Index into options. */
  recommended?: number;
  /** Id of the system-wide issue this is one case of; decided once on the overview. */
  system?: string;
}

export interface SystemIssue extends Finding {
  title: string;
}

export interface Audit {
  findings: Finding[];
  /** One line on what already works, shown for every component. */
  good?: string;
  /** Something the scan could not check. */
  unchecked?: string;
}

/** Shorthand for a full finding. */
export const F = (
  id: string,
  rules: string,
  severity: Severity,
  problem: string,
  evidence: string,
  options: [string, string][],
  recommended = 0,
): Finding => ({
  id,
  rules: rules.split(" "),
  severity,
  problem,
  evidence: evidence || undefined,
  options: options.map(([label, detail]) => ({ label, detail })),
  recommended,
});

/** Shorthand for "this component is one case of a system-wide issue". */
export const S = (system: string, problem: string): Finding => ({ id: `sys-${system}`, rules: [], severity: "low", problem, system });

export const RULES: Record<string, string> = {
  L1: "Name the job",
  L2: "Follow the reference's layout pattern",
  L3: "No sticky top bar by default",
  L4: "Scan path",
  L5: "Space shows relationships",
  L6: "Remove before adding",
  L7: "Orientation: the current place is always visible",
  C1: "Surface order",
  C2: "Neutrals stay neutral",
  C3: "One accent, few places",
  C4: "No deep accent on big areas",
  C5: "Data colours are not brand colours",
  C6: "Status by soft chips, with a word",
  C7: "Three text levels",
  C8: "Contrast is checked in place (4.5:1 text, 3:1 controls)",
  C9: "One base colour in both themes",
  C10: "Grayscale first",
  T1: "One family, one scale",
  T2: "Weight restraint",
  T3: "Readable measure",
  S1: "Concentric corners",
  S2: "Shadows mark layers",
  S3: "Targets: at least 24×24",
  K1: "Action hierarchy",
  K2: "Verb labels",
  K3: "Forms: visible labels, mark optional, inline errors",
  K4: "Every state is designed",
  K5: "Truthful feedback",
  K6: "Icons need a name",
  K7: "Familiar first",
  M1: "Motion is attention",
  M2: "Rest is part of the design",
  M3: "Never linear",
  M4: "Short and overlapped",
  M5: "Move with a second property",
  M6: "The transition says what changed",
  M7: "Hold time follows information",
};
