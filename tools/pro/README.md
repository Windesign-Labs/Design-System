# Smart UI Pro

How the paid tier works, end to end.

## What is Pro

`tier.json` is the one list. Every catalogue entry in a `proGroups` group is Pro
unless it is in `free`; everything else is free. Smart Icons are all free. The
agentic setup (the design-team rules, `intake`, `check`) is Pro too. The CLI
registry build, the MCP data build, the licence server and the site's pricing
page all read this file, so changing it changes them all.

## Buying

Each paid plan is a Dodo Payments product with a License Key entitlement:

| Plan | Price | Licence | Test-mode product |
| --- | --- | --- | --- |
| Pro (1 year of updates) | $99 | expires after 1 year, 3 activations | `pdt_0NtaSNZQGRwE8AlXhnw6F` |
| Pro Lifetime | $149 | no expiry, 3 activations | `pdt_0NtaSEPDAAD1x3z6u7Yrx` |
| Team (5 developers) | $399 | no expiry, 15 activations | `pdt_0NtaSUPZT7eVNHzVDrm6Z` |

The pricing page links to Dodo's hosted checkout. After payment Dodo creates a
key and emails it. A refund disables the key (Dodo does this by itself).

## Using a key

1. `npx windesign-ds login <key>` (or `activate_license` in the MCP server)
   activates the key on this computer through the licence server, which calls
   Dodo's public `/licenses/activate`. The key and its instance id are saved in
   `~/.config/windesign-ds/license.json`; the CLI and the MCP server share it.
2. `npx windesign-ds add <pro-name>` asks the licence server for that entry. The
   server validates the key with Dodo (cached for 10 minutes) and returns the
   source. Pro files are never in the npm packages.
3. `npx windesign-ds logout` (or `deactivate_license`) frees the seat.
4. In CI, set `WINDESIGN_LICENSE_KEY`.

## Running it

- `packages/cli/scripts/build-registry.mjs` writes `registry/` (free, shipped
  in the npm package) and `registry-pro/` (Pro, never published).
- `apps/license-server` serves `registry-pro/`. Deploy it with
  `apps/license-server/Dockerfile` as its own Coolify app at
  `https://license.design-system.189.72.183.155.sslip.io` (the CLI's and MCP's
  default; override with `WINDESIGN_LICENSE_SERVER`). It needs no secret.
  `DODO_BASE_URL` is `https://test.dodopayments.com` until the live products
  exist, then `https://live.dodopayments.com`.
- Going live: create the same three products in Dodo's live mode, build the
  site with `VITE_DODO_MODE=live` and the live product ids, and switch the
  licence server's `DODO_BASE_URL`.
