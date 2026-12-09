import { useEffect } from "react";
import { CATALOG, GROUPS } from "../showcase/catalog";
import { BLOG_POSTS } from "./blog-content";
import type { BlogPost } from "./blog-content";
import { DOC_PAGES } from "./docs-content";
import { HELP_ITEMS, SALES_EMAIL, SUPPORT_EMAIL } from "./help-content";
import { REPO_URL, SITE_NAME, SITE_TAGLINE, VERSION } from "./meta";
import { groupSlug, parseRoute } from "./routes";
import type { Route } from "./routes";

/**
 * What search engines and AI search see for each page: its title, description,
 * canonical URL and structured data. The app sets these on every route change,
 * and the build writes them into each page's own HTML (scripts/prerender.mjs).
 */

/** The site's real address. Canonical links, the sitemap and share images all use it. */
export const SITE_URL = "https://agenticds.dev";

export const DEFAULT_DESCRIPTION =
  "Accessible React components, charts, templates and icons on one set of design tokens, with a team of AI agents that builds with them and checks every screen. Light and dark, Tailwind CSS v4, MCP for Claude Code and Cursor.";

/** The coming-soon page at the home route. */
export const SOON_TITLE = "The design system your AI agents build with, coming soon";
export const SOON_DESCRIPTION =
  "agentic_DS is coming soon: React components, design tokens, charts and icons, with a team of AI agents that design, build and check every screen. Register your interest.";

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** Structured data for this page, beside the site-wide entries. */
  jsonLd?: Record<string, unknown>[];
  /** Pages that should not be indexed (account, missing pages). */
  noindex?: boolean;
}

const clip = (text: string, max = 160) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
};

const titled = (title: string) => `${title} · ${SITE_NAME}`;

const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: `${SITE_URL}${item.path}` })),
});

const article = (post: BlogPost) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.description,
  datePublished: post.published,
  dateModified: post.updated ?? post.published,
  keywords: [post.keyword, ...post.tags].join(", "),
  mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
  image: `${SITE_URL}/og-image.png`,
  author: { "@type": "Organization", name: `${SITE_NAME} team`, url: SITE_URL },
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/apple-touch-icon.png` } },
});

/** Plain text for structured data: markdown links and code marks dropped. */
const plain = (md: string) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`/g, "");

const faqPage = (items: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: plain(item.answer) } })),
});

/** The entries every page carries: the site, the organisation and the product. */
export const SITE_JSON_LD: Record<string, unknown>[] = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/apple-touch-icon.png`,
    email: SUPPORT_EMAIL,
    sameAs: [REPO_URL],
    contactPoint: [
      { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL, url: `${SITE_URL}/help`, availableLanguage: ["English", "Hindi"] },
      { "@type": "ContactPoint", contactType: "sales", email: SALES_EMAIL, url: `${SITE_URL}/help`, availableLanguage: ["English", "Hindi"] },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    softwareVersion: VERSION,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
];

export function pageMeta(route: Route): PageMeta {
  switch (route.kind) {
    case "soon":
      return { path: "/", title: `${SITE_NAME} · ${SOON_TITLE}`, description: SOON_DESCRIPTION };
    case "home":
      return { path: "/home", title: `${SITE_NAME} · ${SITE_TAGLINE}`, description: DEFAULT_DESCRIPTION };
    case "index":
      return {
        path: "/components",
        title: titled("React components"),
        description: clip(`${CATALOG.length} accessible React components, blocks, charts and templates, each live with its code. Built on React Aria and Tailwind CSS v4, in light and dark.`),
        jsonLd: [breadcrumbs([{ name: "Components", path: "/components" }])],
      };
    case "section": {
      const group = GROUPS.find((g) => g.name === route.group);
      const path = `/section/${groupSlug(route.group)}`;
      return {
        path,
        title: titled(`${route.group} · React components`),
        description: clip(group?.blurb ? `${group.blurb} Live React examples with code.` : `${route.group}: live React examples with code.`),
        jsonLd: [breadcrumbs([{ name: "Components", path: "/components" }, { name: route.group, path }])],
      };
    }
    case "detail": {
      const path = `/components/${route.entry.slug}`;
      return {
        path,
        title: titled(`${route.entry.name} · React component`),
        description: clip(`${route.entry.summary} Accessible React ${route.entry.name.toLowerCase()} with live examples, props and code.`),
        jsonLd: [breadcrumbs([{ name: "Components", path: "/components" }, { name: route.entry.group, path: `/section/${groupSlug(route.entry.group)}` }, { name: route.entry.name, path }])],
      };
    }
    case "ai":
      return {
        path: "/ai",
        title: titled("Use with AI: Claude Code, Cursor, VS Code"),
        description: clip(`Connect the ${SITE_NAME} MCP server to Claude Code, Cursor, VS Code, Claude Desktop or Windsurf, so your AI agent builds with real components and tokens.`),
      };
    case "docs": {
      const path = route.page.slug === "introduction" ? "/docs" : `/docs/${route.page.slug}`;
      return {
        path,
        title: titled(route.page.title),
        description: clip(route.page.lead),
        jsonLd: [breadcrumbs([{ name: "Docs", path: "/docs" }, { name: route.page.title, path }])],
      };
    }
    case "blog":
      return {
        path: "/blog",
        title: titled("Blog: design systems, dashboards and AI UI"),
        description: clip(`Guides on design systems, design tokens, dashboard design, icons and building UI with AI agents, from the team behind ${SITE_NAME}.`),
      };
    case "post":
      return {
        path: `/blog/${route.post.slug}`,
        title: titled(route.post.title),
        description: route.post.description,
        jsonLd: [article(route.post), breadcrumbs([{ name: "Blog", path: "/blog" }, { name: route.post.title, path: `/blog/${route.post.slug}` }])],
      };
    case "pricing":
      return {
        path: "/pricing",
        title: titled("Pricing"),
        description: clip(`${SITE_NAME} is free to start. Pro adds premium components, templates and the agent design team. Compare the plans.`),
      };
    case "setup":
      return {
        path: "/setup",
        title: titled("Set up: corners, brand colour and the first-install questions"),
        description: clip(`The six questions ${SITE_NAME} asks on first install: corner radius (sharp, squircle or soft squircle, shown side by side), brand colour or brand book, logo, fonts, light and dark, MCP or local agent. Each can be answered later.`),
        jsonLd: [breadcrumbs([{ name: "Docs", path: "/docs" }, { name: "Setup", path: "/setup" }])],
      };
    case "help":
      return {
        path: "/help",
        title: titled("Help: design questions and contact"),
        description: clip(`Answers on colour, dark mode, the framed card, corner radius, motion, accessibility and building with AI agents in ${SITE_NAME}, plus the email addresses for support and demos.`),
        jsonLd: [faqPage(HELP_ITEMS), breadcrumbs([{ name: "Help", path: "/help" }])],
      };
    case "icons":
      return route.view === "guide"
        ? {
            path: route.slug ? `/icons/guidelines/${route.slug}` : "/icons/guidelines",
            title: titled("Icon design guidelines"),
            description: "How the Agentic DS icons are drawn: the grid, keylines, stroke, corners and optical size, with examples.",
          }
        : {
            path: route.slug ? `/icons/${route.slug}` : "/icons",
            title: titled("Icon library: 1,374 React icons"),
            description: "Search 1,374 free React icons in line, solid and duotone styles. Copy the SVG or the React component.",
          };
    case "account":
      return { path: "/account", title: titled("My account"), description: DEFAULT_DESCRIPTION, noindex: true };
    case "convert":
      return { path: "/convert", title: titled("Screenshot to Agentic DS"), description: "Turn a screenshot of a screen into a demo built with Agentic DS components.", noindex: true };
    default:
      return { path: route.path, title: titled("Page not found"), description: DEFAULT_DESCRIPTION, noindex: true };
  }
}

/** Every page worth indexing, for the sitemap and the pre-built HTML. */
export function indexablePaths(): string[] {
  return [
    "/",
    "/home",
    "/components",
    ...GROUPS.map((g) => `/section/${groupSlug(g.name)}`),
    ...CATALOG.map((e) => `/components/${e.slug}`),
    "/docs",
    ...DOC_PAGES.filter((p) => p.slug !== "introduction").map((p) => `/docs/${p.slug}`),
    "/ai",
    "/blog",
    ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
    "/pricing",
    "/help",
    "/icons",
    "/icons/guidelines",
  ];
}

/** The date a page last really changed, for the sitemap: blog posts know theirs. */
export function lastModified(path: string): string | undefined {
  const route = parseRoute(path);
  if (route.kind === "post") return route.post.updated ?? route.post.published;
  if (route.kind === "blog") return BLOG_POSTS.map((p) => p.updated ?? p.published).sort().at(-1);
  return undefined;
}

export const metaForPath = (path: string) => pageMeta(parseRoute(path));

function setMeta(selector: string, make: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = make();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const metaTag = (key: "name" | "property", value: string) => () => {
  const el = document.createElement("meta");
  el.setAttribute(key, value);
  return el;
};

/** Keeps the head in step with the page: title, description, canonical and share tags. */
export function useHeadTags(route: Route) {
  const meta = pageMeta(route);
  useEffect(() => {
    // The screenshot demo names its own tab.
    if (route.kind !== "convert") document.title = meta.title;
    const url = `${SITE_URL}${meta.path}`;
    setMeta('meta[name="description"]', metaTag("name", "description"), "content", meta.description);
    setMeta('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", url);
    setMeta('meta[property="og:url"]', metaTag("property", "og:url"), "content", url);
    setMeta('meta[property="og:title"]', metaTag("property", "og:title"), "content", meta.title);
    setMeta('meta[property="og:description"]', metaTag("property", "og:description"), "content", meta.description);
    setMeta('meta[name="twitter:title"]', metaTag("name", "twitter:title"), "content", meta.title);
    setMeta('meta[name="twitter:description"]', metaTag("name", "twitter:description"), "content", meta.description);
    setMeta('meta[name="robots"]', metaTag("name", "robots"), "content", meta.noindex ? "noindex" : "index, follow");
  }, [meta.title, meta.description, meta.path, meta.noindex, route.kind]);
}
