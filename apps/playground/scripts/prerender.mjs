// Writes every indexable page of the site as its own HTML file after the
// build, so search engines and AI search see each page's real title,
// description, canonical URL, structured data and content without running
// the app. The app replaces the content when it starts.
//
//   dist/index.html              the home page
//   dist/docs/theming.html       /docs/theming (nginx tries $uri.html)
//   dist/app-shell.html          the untouched app, for every other path
//   dist/sitemap.xml, llms.txt, llms-full.txt
//
// Run after `vite build` and `vite build -c vite.ssr.config.ts`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const seo = await import(pathToFileURL(join(root, "dist-ssr", "prerender.mjs")).href);

const template = readFileSync(join(dist, "index.html"), "utf8");
writeFileSync(join(dist, "app-shell.html"), template);

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// JSON inside a script tag: never let a "</script>" in the data end it.
const json = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

function setTag(html, pattern, tag) {
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
}

function page(path) {
  const meta = seo.metaForPath(path);
  const url = `${seo.SITE_URL}${meta.path}`;
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`);
  html = setTag(html, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(meta.description)}" />`);
  html = setTag(html, /<link rel="canonical"[^>]*\/>/, `<link rel="canonical" href="${url}" />`);
  html = setTag(html, /<meta property="og:url"[^>]*\/>/, `<meta property="og:url" content="${url}" />`);
  html = setTag(html, /<meta property="og:title"[^>]*\/>/, `<meta property="og:title" content="${esc(meta.title)}" />`);
  html = setTag(html, /<meta property="og:description"[^>]*\/>/, `<meta property="og:description" content="${esc(meta.description)}" />`);
  html = setTag(html, /<meta name="twitter:title"[^>]*\/>/, `<meta name="twitter:title" content="${esc(meta.title)}" />`);
  html = setTag(html, /<meta name="twitter:description"[^>]*\/>/, `<meta name="twitter:description" content="${esc(meta.description)}" />`);
  if (meta.noindex) html = setTag(html, /<meta name="robots"[^>]*\/>/, `<meta name="robots" content="noindex" />`);
  if (path.startsWith("/blog/")) html = setTag(html, /<meta property="og:type"[^>]*\/>/, `<meta property="og:type" content="article" />`);
  const ld = [...seo.SITE_JSON_LD, ...(meta.jsonLd ?? [])];
  html = html.replace("</head>", `    <script type="application/ld+json">${json(ld)}</script>\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root"><div data-static>${seo.staticBody(path)}</div></div>`);
  return html;
}

const paths = seo.indexablePaths();
for (const path of paths) {
  const file = path === "/" ? join(dist, "index.html") : join(dist, `${path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(path));
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${seo.SITE_URL}${p}</loc><lastmod>${seo.lastModified(p) ?? today}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(dist, "sitemap.xml"), sitemap);
writeFileSync(join(dist, "llms.txt"), seo.llmsIndex());
writeFileSync(join(dist, "llms-full.txt"), seo.llmsFull());
console.log(`@agenticuix/playground: wrote ${paths.length} pages, sitemap.xml, llms.txt and llms-full.txt`);
