// Makes the icon library's data (public/icon-data) from the icon forge.
//   node scripts/icon-data.mjs           only if it's missing (npm run dev)
//   node scripts/icon-data.mjs --force   always (npm run build)
// The forge needs its own packages (paper.js); they're installed the first time.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const forge = join(here, "../../../tools/icon-forge");
const out = join(here, "../public/icon-data");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

if (!process.argv.includes("--force") && existsSync(join(out, "meta.json")) && existsSync(join(out, "sharp.json"))) process.exit(0);
if (!existsSync(join(forge, "node_modules", "paper"))) execFileSync(npm, ["ci", "--no-audit", "--no-fund", "--prefix", forge], { stdio: "inherit" });
execFileSync(process.execPath, [join(forge, "site-data.mjs"), out], { stdio: "inherit" });
