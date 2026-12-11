import { CATALOG, GROUPS } from "../showcase/catalog";
import { BLOG_POSTS, formatDate } from "../site/blog-content";
import { DOC_PAGES } from "../site/docs-content";
import { HELP_CONTACTS, HELP_ITEMS, HELP_TOPICS } from "../site/help-content";
import { SITE_NAME, SITE_TAGLINE } from "../site/meta";
import { groupSlug, parseRoute } from "../site/routes";
import { SOON_HEADLINE, SOON_LEAD } from "../site/soon-content";
import { DEFAULT_DESCRIPTION, SITE_URL } from "../site/seo";

/**
 * Plain HTML for each page, written into the page's own file at build time so
 * crawlers and AI search read real content and links without running the app.
 * The app replaces it as soon as it starts.
 */

const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Inline Markdown: code, bold, links. */
function inline(text: string) {
  return esc(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => `<a href="${href}">${label}</a>`);
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`*]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Block Markdown, the same subset the site's renderer reads. */
export function markdownToHtml(markdown: string) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.startsWith("```")) code.push(lines[i++]!);
      i++;
      out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
      continue;
    }
    const heading = /^(#{2,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1]!.length;
      out.push(`<h${level} id="${slugify(heading[2]!)}">${inline(heading[2]!)}</h${level}>`);
      i++;
      continue;
    }
    if (line.trim().startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.trim().startsWith("|")) {
        const cells = lines[i]!.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        `<table><thead><tr>${(head ?? []).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body
          .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`,
      );
      continue;
    }
    const listItem = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
    if (listItem.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && listItem.test(lines[i]!)) items.push(listItem.exec(lines[i++]!)![3]!);
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</${tag}>`);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i]!.trim() && !/^(```|#{2,4}\s|\s*\||\s*([-*]|\d+\.)\s)/.test(lines[i]!)) para.push(lines[i++]!.trim());
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}

const NAV_LINKS = [
  ["/home", SITE_NAME],
  ["/docs", "Docs"],
  ["/components", "Components"],
  ["/section/templates", "Templates"],
  ["/icons", "Icons"],
  ["/pricing", "Pricing"],
  ["/ai", "Use with AI"],
  ["/blog", "Blog"],
] as const;

/** The footer every page carries, in the plain copy too: help and contact on every page. */
const footer = `<footer><nav aria-label="Footer"><ul>${([
  ["/help", "Help"],
  ["/docs/faq", "FAQ"],
  ["/docs/license", "Licence"],
  ["/docs/changelog", "Changelog"],
  ["/pricing", "Pricing"],
] as const).map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ul></nav><p>${HELP_CONTACTS.map((c) => `${esc(c.title)}: <a href="mailto:${c.email}">${c.email}</a>`).join(" · ")}</p><p>© ${new Date().getFullYear()} ${esc(SITE_NAME)}</p></footer>`;

const nav = `<nav aria-label="Site"><ul>${NAV_LINKS.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ul></nav>`;

const list = (items: { href: string; label: string; text?: string }[]) =>
  `<ul>${items.map((it) => `<li><a href="${it.href}">${esc(it.label)}</a>${it.text ? `: ${esc(it.text)}` : ""}</li>`).join("")}</ul>`;

/** The page's content as plain HTML, inside the app's root until the app starts. */
export function staticBody(path: string) {
  const route = parseRoute(path);
  let main = "";
  switch (route.kind) {
    case "soon":
      main = `<h1>${esc(SOON_HEADLINE)}</h1>
<p>${esc(SOON_LEAD)}</p>
<p>Coming soon. <a href="/home">See what is already here</a>.</p>`;
      break;
    case "home":
      main = `<h1>${esc(`${SITE_TAGLINE} for financial products, AI products, SaaS products, health products and admin dashboards`)}</h1>
<p>${esc(`${CATALOG.length} React components, charts and templates, and a team of agents that builds with them and checks every screen.`)}</p>
<p>${esc(DEFAULT_DESCRIPTION)}</p>
<h2>Explore</h2>${list([
        { href: "/docs/installation", label: "Install Agentic DS", text: "add the packages, the styles and the theme" },
        { href: "/components", label: "Browse components", text: "every component, live" },
        { href: "/ai", label: "Use with AI", text: "the MCP server for Claude Code, Cursor and VS Code" },
        { href: "/icons", label: "Icon library", text: "1,374 React icons" },
        { href: "/blog", label: "Blog", text: "guides on design systems, dashboards and AI UI" },
      ])}`;
      break;
    case "index":
      main = `<h1>Components</h1>${GROUPS.map(
        (g) => `<h2><a href="/section/${groupSlug(g.name)}">${esc(g.name)}</a></h2>${list(CATALOG.filter((e) => e.group === g.name).map((e) => ({ href: `/components/${e.slug}`, label: e.name, text: e.summary })))}`,
      ).join("\n")}`;
      break;
    case "section": {
      const group = GROUPS.find((g) => g.name === route.group);
      main = `<h1>${esc(route.group)}</h1><p>${esc(group?.blurb ?? "")}</p>${list(CATALOG.filter((e) => e.group === route.group).map((e) => ({ href: `/components/${e.slug}`, label: e.name, text: e.summary })))}`;
      break;
    }
    case "detail": {
      const e = route.entry;
      const siblings = CATALOG.filter((x) => x.group === e.group && x.slug !== e.slug).slice(0, 12);
      main = `<p><a href="/components">Components</a> / <a href="/section/${groupSlug(e.group)}">${esc(e.group)}</a></p>
<h1>${esc(e.name)}</h1><p>${esc(e.summary)}</p>
<pre><code>${esc(`npm install @agenticuix/react @agenticuix/styles\nnpx agenticuix@latest add ${e.slug}`)}</code></pre>
<h2>More in ${esc(e.group)}</h2>${list(siblings.map((x) => ({ href: `/components/${x.slug}`, label: x.name })))}`;
      break;
    }
    case "docs":
      main = `<h1>${esc(route.page.title)}</h1><p>${esc(route.page.lead)}</p>${markdownToHtml(route.page.body)}
<h2>Docs</h2>${list(DOC_PAGES.map((p) => ({ href: p.slug === "introduction" ? "/docs" : `/docs/${p.slug}`, label: p.title })))}`;
      break;
    case "blog":
      main = `<h1>Blog</h1>${list(BLOG_POSTS.map((p) => ({ href: `/blog/${p.slug}`, label: p.title, text: p.description })))}`;
      break;
    case "post":
      main = `<article><h1>${esc(route.post.title)}</h1><p><time datetime="${route.post.published}">${formatDate(route.post.published)}</time></p>${markdownToHtml(route.post.body)}</article>
<h2>More from the blog</h2>${list(BLOG_POSTS.filter((p) => p.slug !== route.post.slug).map((p) => ({ href: `/blog/${p.slug}`, label: p.title })))}`;
      break;
    case "ai":
      main = `<h1>Use ${SITE_NAME} with AI</h1><p>${esc(`Connect the ${SITE_NAME} MCP server to Claude Code, Cursor, VS Code, Claude Desktop or Windsurf, so your agent builds with the real components and tokens.`)}</p><pre><code>claude mcp add agentic-ds -- npx -y @agenticuix/mcp</code></pre><p><a href="/docs/mcp">MCP server docs</a></p>`;
      break;
    case "pricing":
      main = `<h1>Pricing</h1><p>Free to start. Pro is paid once.</p><p><a href="/docs/license">Licence</a> · <a href="/docs/faq">FAQ</a></p>`;
      break;
    case "setup":
      main = `<h1>Set up your design system</h1><p>When you install ${esc(SITE_NAME)}, your AI agent (or npx agenticuix setup) asks six questions before it builds anything. Any of them can be answered later.</p>
<h2>1. Corner radius</h2><ul><li>Soft squircle (recommended): button 14px, card 24px. <code>data-shape="cawar"</code></li><li>Squircle: button 17px, card 36px. <code>data-shape="cawar" data-radius="standard"</code></li><li>Sharp: button 4px, card 8px. <code>data-shape="cawar" data-radius="sharp"</code></li></ul>
<h2>2. Brand colour</h2><p>A hex colour, or your brand book. It becomes the accent, the same in light and dark.</p>
<h2>3. Logo</h2><h2>4. Fonts</h2><h2>5. Light and dark</h2><h2>6. Your AI agent: connect the MCP server, or set it up locally</h2>`;
      break;
    case "help":
      main = `<h1>Help and contact</h1><p>Answers on setup, code, theming, layout, AI agents and licences, and an email address when you'd rather ask a person.</p>
<h2>Write to us</h2>${list(HELP_CONTACTS.map((c) => ({ href: `mailto:${c.email}`, label: `${c.title}: ${c.email}`, text: c.text })))}
${HELP_TOPICS.map((t) => `<h2>${esc(t.title)}</h2>${t.items.map((i) => `<h3>${esc(i.question)}</h3>${markdownToHtml(i.answer)}`).join("")}`).join("\n")}`;
      break;
    case "icons":
      main =
        route.view === "guide"
          ? `<h1>Icon design guidelines</h1><p>How the ${SITE_NAME} icons are drawn: the grid, keylines, stroke, corners and optical size.</p><p><a href="/icons">Icon library</a></p>`
          : `<h1>Icon library</h1><p>Search 1,374 free React icons. Copy the SVG or the React component.</p><p><a href="/icons/guidelines">Icon design guidelines</a></p>`;
      break;
    default:
      main = "";
  }
  return `<div class="mx-auto flex w-full max-w-3xl flex-col gap-4 px-5 py-10 text-body-md text-fg-secondary">${nav}<main>${main}</main>${footer}</div>`;
}

/** llms.txt: a short map of the site for AI tools (llmstxt.org). */
export function llmsIndex() {
  const line = (href: string, label: string, text: string) => `- [${label}](${SITE_URL}${href}): ${text}`;
  return `# ${SITE_NAME}

> ${DEFAULT_DESCRIPTION}

${SITE_NAME} is a React 19 design system on Tailwind CSS v4 and React Aria. It ships as npm packages (@agenticuix/react, @agenticuix/styles, @agenticuix/tokens), a CLI that copies component source into a project (npx agenticuix@latest add <name>), and an MCP server that lets AI coding tools look up components, props, tokens and rules (claude mcp add agentic-ds -- npx -y @agenticuix/mcp).

## Docs

${DOC_PAGES.map((p) => line(p.slug === "introduction" ? "/docs" : `/docs/${p.slug}`, p.title, p.lead)).join("\n")}
${line("/ai", "Use with AI", "Connect the MCP server to Claude Code, Cursor, VS Code, Claude Desktop or Windsurf.")}

## Blog

${BLOG_POSTS.map((p) => line(`/blog/${p.slug}`, p.title, p.description)).join("\n")}

## Components

${GROUPS.map((g) => line(`/section/${groupSlug(g.name)}`, g.name, g.blurb ?? `${g.name} components`)).join("\n")}

## Optional

- [Full text of the docs and blog](${SITE_URL}/llms-full.txt)
- [Every component](${SITE_URL}/components)
- [Icon library](${SITE_URL}/icons): 1,374 React icons
- [Pricing](${SITE_URL}/pricing)
- [Help and contact](${SITE_URL}/help): answers on setup, code, theming, layout, AI agents, icons and licences; support ${HELP_CONTACTS[0]!.email}, demos and sales ${HELP_CONTACTS[1]!.email}
`;
}

/** llms-full.txt: the docs and the blog in full, as Markdown. */
export function llmsFull() {
  const docs = DOC_PAGES.map((p) => `# ${p.title}\n\nSource: ${SITE_URL}${p.slug === "introduction" ? "/docs" : `/docs/${p.slug}`}\n\n${p.lead}\n\n${p.body.trim()}`);
  const posts = BLOG_POSTS.map((p) => `# ${p.title}\n\nSource: ${SITE_URL}/blog/${p.slug}\nPublished: ${p.published}\n\n${p.body.trim()}`);
  const help = `# Help: questions and answers\n\nSource: ${SITE_URL}/help\n\n${HELP_ITEMS.map((i) => `## ${i.question}\n\n${i.answer}`).join("\n\n")}\n\n## Contact\n\n${HELP_CONTACTS.map((c) => `- ${c.title}: ${c.email}`).join("\n")}`;
  const components = `# Components\n\n${CATALOG.map((e) => `- ${e.name} (${e.group}): ${e.summary} ${SITE_URL}/components/${e.slug}`).join("\n")}`;
  return [`# ${SITE_NAME}\n\n> ${DEFAULT_DESCRIPTION}`, ...docs, help, ...posts, components].join("\n\n---\n\n") + "\n";
}
