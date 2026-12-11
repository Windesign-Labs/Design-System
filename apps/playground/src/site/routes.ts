import { useEffect, useState } from "react";
import { NAVIGATE, moveHashToPath, navigate } from "./navigate";

export { go, moveHashToPath, navigate } from "./navigate";
import { CATALOG, GROUPS } from "../showcase/catalog";
import type { CatalogEntry, Group } from "../showcase/catalog";
import { findDoc } from "./docs-content";
import type { DocPage } from "./docs-content";
import { findPost } from "./blog-content";
import type { BlogPost } from "./blog-content";

/**
 * Path routes (real URLs, so every page can be found, shared and indexed):
 *   /                     the coming-soon page (one screen, no site chrome)
 *   /home                 the full home page
 *   /components           contents of every component group
 *   /section/<group>      one group (foundations, blocks, charts, templates, …)
 *   /components/<slug>    one entry
 *   /ai                   using the system from AI coding tools
 *   /docs/<slug>          one documentation page (/docs is the introduction)
 *   /blog                 the blog (/blog/<slug> for one post)
 *   /pricing              the plans
 *   /help                 design questions and how to contact us
 *   /setup                the first-install setup questions, with the corner options side by side
 *   /icons                the icon library (/icons/<category>, /icons/animated)
 *   /icons/guidelines     how the icons are drawn (/icons/guidelines/<section>)
 *   /account              my account
 *   /convert              screenshot to Agentic DS demo
 *
 * Old links from the hash days (/#/pricing) still work: they are moved to the
 * path on load and whenever the hash changes.
 */
export type Route =
  | { kind: "soon" }
  | { kind: "home" }
  | { kind: "index" }
  | { kind: "section"; group: Group }
  | { kind: "detail"; entry: CatalogEntry }
  | { kind: "ai" }
  | { kind: "docs"; page: DocPage }
  | { kind: "blog" }
  | { kind: "post"; post: BlogPost }
  | { kind: "pricing" }
  | { kind: "help" }
  | { kind: "setup" }
  | { kind: "icons"; view: "library" | "guide"; slug: string }
  | { kind: "account" }
  | { kind: "convert" }
  | { kind: "missing"; path: string };

export const groupSlug = (group: Group) => group.toLowerCase().replace(/\s+/g, "-");
// "pro" is the Effects group's old address.
export const groupBySlug = (slug: string) => GROUPS.find((g) => groupSlug(g.name) === (slug === "pro" ? "effects" : slug))?.name;

/** Larger pieces built from the components. */
export const PATTERN_GROUPS: Group[] = ["Blocks", "Charts", "Templates"];

/** The generic building blocks (buttons, fields, selection, navigation…). All free. */
export const CORE_GROUPS: Group[] = ["Actions", "Forms", "Selection", "Navigation", "Feedback", "Overlays", "Data display", "Layout", "Dates"];

/** Components for agent products, and the animated effects. Partly Pro (tools/pro/tier.json). */
export const ADVANCED_GROUPS: Group[] = ["Agent UI", "Effects"];

/** The component chapters: everything that isn't a foundation or a pattern. */
export const COMPONENT_GROUPS: Group[] = [...CORE_GROUPS, ...ADVANCED_GROUPS];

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

export function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/index\.html$/, "/").replace(/(.)\/+$/, "$1") || "/";
  if (path === "/") return { kind: "soon" };
  if (path === "/home") return { kind: "home" };
  if (path === "/components") return { kind: "index" };
  if (path === "/ai") return { kind: "ai" };
  if (path === "/pricing") return { kind: "pricing" };
  if (path === "/help") return { kind: "help" };
  if (path === "/setup") return { kind: "setup" };
  if (path === "/convert") return { kind: "convert" };
  const icons = /^\/icons(?:\/(guidelines)(?:\/([a-z0-9-]+))?|\/([a-z0-9-]+))?$/.exec(path);
  if (icons) return icons[1] ? { kind: "icons", view: "guide", slug: icons[2] ?? "" } : { kind: "icons", view: "library", slug: icons[3] ?? "" };
  if (path === "/account") return { kind: "account" };
  if (path === "/blog") return { kind: "blog" };
  const post = /^\/blog\/([a-z0-9-]+)$/.exec(path);
  if (post) {
    const found = findPost(post[1]!);
    return found ? { kind: "post", post: found } : { kind: "missing", path };
  }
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

/** Links the site handles itself: same origin, a page of the app, not a file or a separate page. */
function isAppLink(anchor: HTMLAnchorElement, event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download") || anchor.getAttribute("rel")?.includes("external")) return false;
  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || /^(mailto|tel):/.test(href)) return false;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  if (/^\/(dashboards|demo|agents|review)(\/|$)/.test(url.pathname) || /\.[a-z0-9]+$/i.test(url.pathname)) return false;
  return true;
}

export function useRoute() {
  const [path, setPath] = useState(() => {
    moveHashToPath();
    return window.location.pathname;
  });
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    const onPop = () => {
      sync();
    };
    const onHash = () => {
      if (moveHashToPath()) {
        sync();
        window.scrollTo({ top: 0 });
      }
    };
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || !isAppLink(anchor, event)) return;
      event.preventDefault();
      navigate(anchor.href);
    };
    window.addEventListener(NAVIGATE, sync);
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(NAVIGATE, sync);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return parseRoute(path);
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
  { label: "Docs", href: "/docs", matches: (r) => r.kind === "docs" || routeGroup(r) === "Foundations" },
  {
    label: "Components",
    href: "/components",
    matches: (r) => {
      const group = routeGroup(r);
      return group !== null && group !== "Foundations" && group !== "Templates";
    },
  },
  { label: "Templates", href: "/section/templates", matches: (r) => routeGroup(r) === "Templates" },
  { label: "Icons", href: "/icons", matches: (r) => r.kind === "icons", pink: true },
  { label: "Pricing", href: "/pricing", matches: (r) => r.kind === "pricing" },
  { label: "Use with AI", href: "/ai", matches: (r) => r.kind === "ai", wide: true },
  { label: "Blog", href: "/blog", matches: (r) => r.kind === "blog" || r.kind === "post", wide: true },
];
