// Makes the icon library's data (public/icon-data) from the icon forge.
//   node scripts/icon-data.mjs           only if it's missing (npm run dev)
//   node scripts/icon-data.mjs --force   always (npm run build)
// The forge needs its own packages (paper.js); they're installed the first time.
//
// The forge writes plain JSON; this script then packs each file so the site never
// serves the icon set as open JSON (bot protection, see deploy/BOT-PROTECTION.md):
// every file is deflated and then scrambled with a key made fresh for each build.
// The key goes to src/site/icon-key.gen.ts (not committed), which the site reads
// to unpack. It's a speed bump for scrapers that grab files, not encryption.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";
import { scramble } from "./icon-pack.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const forge = join(here, "../../../tools/icon-forge");
const out = join(here, "../public/icon-data");
const keyFile = join(here, "../src/site/icon-key.gen.ts");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const ready = existsSync(join(out, "meta.bin")) && existsSync(join(out, "sharp.bin")) && existsSync(keyFile);
if (!process.argv.includes("--force") && ready) process.exit(0);
if (!existsSync(join(forge, "node_modules", "paper"))) execFileSync(npm, ["ci", "--no-audit", "--no-fund", "--prefix", forge], { stdio: "inherit" });
rmSync(out, { recursive: true, force: true });
execFileSync(process.execPath, [join(forge, "site-data.mjs"), out], { stdio: "inherit" });

const key = randomBytes(32);
for (const file of readdirSync(out).filter((f) => f.endsWith(".json"))) {
  const packed = scramble(deflateRawSync(readFileSync(join(out, file)), { level: 9 }), key);
  writeFileSync(join(out, file.replace(/\.json$/, ".bin")), packed);
  rmSync(join(out, file));
}
writeFileSync(
  keyFile,
  `// Made by scripts/icon-data.mjs on every build. Not committed.\nexport const ICON_KEY = "${key.toString("base64")}";\n`,
);
console.log("icon data: packed");
