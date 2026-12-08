import { useEffect, useState } from "react";
import { CATALOG, GROUPS } from "../showcase/catalog";
import type { CatalogEntry, Group } from "../showcase/catalog";
import { findDoc } from "./docs-content";
import type { DocPage } from "./docs-content";

/**
 * Hash routes:
 *   #/                     home
 *   #/components           contents of every component group
 *   #/section/<group>      one group (foundations, blocks, charts, templates, …)
 *   #/components/<slug>    one entry
 *   #/ai                   using the system from AI coding tools
 *   #/docs/<slug>          one documentation page (#/docs is the introduction)
 *   #/pricing              the plans
 *   #/icons                the icon library (#/icons/<category>, #/icons/animated)
 *   #/icons/guidelines     how the icons are drawn (#/icons/guidelines/<section>)
 *   #/account              my account
 *   #/convert              screenshot to AgenticUI demo
 */
export type Route =
  | { kind: "home" }
  | { kind: "index" }
  | { kind: "section"; group: Group }
  | { kind: "detail"; entry: CatalogEntry }
  | { kind: "ai" }
  | { kind: "docs"; page: DocPage }
  | { kind: "pricing" }
  | { kind: "icons"; view: "library" | "guide"; slug: string }
  | { kind: "account" }
  | { kind: "convert" }
  | { kind: "missing"; path: string };

export const groupSlug = (group: Group) => group.toLowerCase().replace(/\s+/g, "-");
export const groupBySlug = (slug: string) => GROUPS.find((g) => groupSlug(g.name) === slug)?.name;

/** Larger pieces built from the components. */
export const PATTERN_GROUPS: Group[] = ["Blocks", "Charts", "Templates"];

/** The component chapters: everything that isn't a foundation or a pattern. */
export const COMPONENT_GROUPS: Group[] = GROUPS.map((g) => g.name).filter((g) => g !== "Foundations" && !PATTERN_GROUPS.includes(g));

/** The group a page belongs to, or "index" for the component contents. */
export const routeGroup = (route: Route): Group | "index" | null =>
  route.kind === "section" ? route.group : route.kind === "detail" ? route.entry.group : route.kind === "index" ? "index" : null;

/** Pages that sit in the docs shell, with the sidebar beside them. */
export const isDocsRoute = (route: Route) => routeGroup(route) !== null || route.kind === "docs" || route.kind === "ai";

/** "03" for the third group: the chapter number used across the site. */
export const groupNumber = (group: Group) => String(GROUPS.findIndex((g) => g.name === group) + 1).padStart(2, "0");

/** "03.2": chapter and position within it. */
export const entryNumber = (entry: CatalogEntry) => {
  const inGroup = CATALOG.filter((e) => e.group === entry.group);
  return `${groupNumber(entry.group)}.${inGroup.indexOf(entry) + 1}`;
};

export const entriesIn = (group: Group) => CATALOG.filter((e) => e.group === group);

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/") return { kind: "home" };
  if (path === "/components") return { kind: "index" };
  if (path === "/ai") return { kind: "ai" };
  if (path === "/pricing") return { kind: "pricing" };
  if (path === "/convert") return { kind: "convert" };
  const icons = /^\/icons(?:\/(guidelines)(?:\/([a-z0-9-]+))?|\/([a-z0-9-]+))?$/.exec(path);
  if (icons) return icons[1] ? { kind: "icons", view: "guide", slug: icons[2] ?? "" } : { kind: "icons", view: "library", slug: icons[3] ?? "" };
  if (path === "/account") return { kind: "account" };
  const docs = /^\/docs(?:\/([a-z0-9-]+))?$/.exec(path);
  if (docs) {
    const page = findDoc(docs[1] ?? "introduction");
    return page ? { kind: "docs", page } : { kind: "missing", path };
  }
  const section = /^\/section\/([a-z0-9-]+)$/.exec(path);
  if (section) {
    const group = groupBySlug(section[1]!);
    return group ? { kind: "section", group } : { kind: "missing", path };
  }
  const detail = /^\/components\/([a-z0-9-]+)$/.exec(path);
  if (detail) {
    const entry = CATALOG.find((e) => e.slug === detail[1]);
    return entry ? { kind: "detail", entry } : { kind: "missing", path };
  }
  return { kind: "missing", path };
}

export function useRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return parseRoute(hash);
}

/**
 * Top navigation: only the top-level parts. Everything inside them,
 * from Actions to Blocks, and Charts, is in the sidebar.
 */
export const NAV: {
  label: string;
  href: string;
  matches: (route: Route) => boolean;
  /** Shown in the top bar only from xl, where there is room. */
  wide?: boolean;
  /** Drawn in pink, so it stands out: the icon library. */
  pink?: boolean;
}[] = [
  { label: "Docs", href: "#/docs", matches: (r) => r.kind === "docs" || routeGroup(r) === "Foundations" },
  {
    label: "Components",
    href: "#/components",
    matches: (r) => {
      const group = routeGroup(r);
      return group !== null && group !== "Foundations" && group !== "Templates";
    },
  },
  { label: "Templates", href: "#/section/templates", matches: (r) => routeGroup(r) === "Templates" },
  { label: "Icons", href: "#/icons", matches: (r) => r.kind === "icons", pink: true },
  { label: "Pricing", href: "#/pricing", matches: (r) => r.kind === "pricing" },
  { label: "Use with AI", href: "#/ai", matches: (r) => r.kind === "ai", wide: true },
];
