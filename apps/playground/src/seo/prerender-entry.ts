/**
 * Built for Node (vite build --ssr) and run by scripts/prerender.mjs after the
 * site build. It hands the script what each page needs in its own HTML:
 * metadata, structured data and a plain version of the content.
 */
export { SITE_URL, SITE_JSON_LD, DEFAULT_DESCRIPTION, indexablePaths, lastModified, metaForPath } from "../site/seo";
export { staticBody, llmsIndex, llmsFull } from "./static-content";
