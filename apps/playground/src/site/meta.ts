import pkg from "../../../../packages/react/package.json";
// Written by tools/pro/overlay.mjs: which source files are Smart UI Pro.
import proFiles from "../../../../packages/react/src/pro-files.json";
import type { CatalogEntry } from "../showcase/catalog";

/**
 * The product's working name, in one place. The final name isn't chosen yet:
 * change it here and the header, footer, titles and docs follow.
 */
export const SITE_NAME = "Smart UI";
export const SITE_TAGLINE = "The all-in-one agentic UI library";

/** The public repository the site is built from. */
export const REPO_URL = "https://github.com/Windesign-Labs/Design-System";

/** The component library's version, shown beside the wordmark. */
export const VERSION = pkg.version;

const PRO_FILES = new Set<string>(proFiles.src);

/**
 * Every source file in @windesign-ds/react, by path. The modules are already in the
 * bundle through the package's index, so the lazy imports add no chunks; only
 * the paths are used, to link each page to its source.
 */
const SOURCES = Object.keys(
  import.meta.glob(["../../../../packages/react/src/**/*.tsx", "!../../../../packages/react/src/**/*.test.tsx"]),
)
  .map((path) => path.slice(path.indexOf("packages/")))
  // Pro source lives in the private repo, so it has no public page to link to.
  .filter((path) => !PRO_FILES.has(path.slice("packages/react/src/".length)));

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The GitHub page for an entry's main component, when one of its imports names a file. */
export function sourceUrl(entry: CatalogEntry) {
  for (const name of entry.imports) {
    const file = SOURCES.find((path) => path.endsWith(`/${kebab(name)}.tsx`));
    if (file) return `${REPO_URL}/blob/main/${file}`;
  }
  return undefined;
}

