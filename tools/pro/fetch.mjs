#!/usr/bin/env node
// Downloads the Smart UI Pro source into ./pro when the submodule isn't checked
// out, e.g. in a Docker build that only has the public repository.
//
// Needs read access to the private repo Windesign-Labs/smart-ui-pro, given as
// one of:
//   PRO_DEPLOY_KEY  a read-only deploy key (the private key, PEM text or base64)
//   PRO_TOKEN       a GitHub token that can read the repo
// PRO_REF picks the branch, tag or commit (default: main).
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const dest = join(repo, "pro");
const ref = process.env.PRO_REF || "main";

if (existsSync(join(dest, "src", "pro.ts"))) {
  console.log("smart-ui-pro: already checked out.");
  process.exit(0);
}

const key = process.env.PRO_DEPLOY_KEY?.trim();
const token = process.env.PRO_TOKEN?.trim();
if (!key && !token) {
  console.log("smart-ui-pro: no PRO_DEPLOY_KEY or PRO_TOKEN, skipping.");
  process.exit(0);
}

rmSync(dest, { recursive: true, force: true });
const run = (args, env) => execFileSync("git", args, { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, ...env } });

if (key) {
  const dir = mkdtempSync(join(tmpdir(), "pro-key-"));
  const file = join(dir, "id");
  const pem = key.includes("BEGIN") ? key : Buffer.from(key, "base64").toString("utf8");
  writeFileSync(file, `${pem.replace(/\\n/g, "\n").trim()}\n`);
  chmodSync(file, 0o600);
  const ssh = `ssh -i ${file} -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=${join(dir, "known_hosts")}`;
  try {
    run(["clone", "--depth", "1", "--branch", ref, "git@github.com:Windesign-Labs/smart-ui-pro.git", dest], { GIT_SSH_COMMAND: ssh });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
} else {
  mkdirSync(dest, { recursive: true });
  run(["-c", `http.extraHeader=Authorization: Basic ${Buffer.from(`x-access-token:${token}`).toString("base64")}`, "clone", "--depth", "1", "--branch", ref, "https://github.com/Windesign-Labs/smart-ui-pro.git", dest]);
}
rmSync(join(dest, ".git"), { recursive: true, force: true });
console.log(`smart-ui-pro: fetched ${ref}.`);
