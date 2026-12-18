# Agentic DS Pro

How the paid tier works, end to end.

## What is Pro

`tier.json` is the one list. Every catalogue entry in a `proGroups` group is Pro
unless it is in `free`; everything else is free. Smart Icons are all free. The
agentic setup (the design-team rules, `intake`, `check`) is Pro too. The CLI
registry build, the MCP data build, the licence server and the site's pricing
page all read this file, so changing it changes them all.

## Where the Pro source lives

Not in this repository. Pro components, blocks, charts, effects, templates,
their tests, the Pro exports and the design-team rules are in the private repo
[Windesign-Labs/smart-ui-pro](https://github.com/Windesign-Labs/smart-ui-pro),
checked out here as the `pro` submodule. `tools/pro/overlay.mjs` (run by
`npm install`, or `npm run pro:sync`) copies it into `packages/react` at the
usual paths, git-ignored, so imports and tests work as before:

```sh
git clone --recurse-submodules https://github.com/Windesign-Labs/Design-System
npm ci                    # copies Pro in when ./pro is checked out
npm run pro:save          # after editing a Pro copy: copies it back into pro/
npm run pro:off           # free files only
```

Without access to the private repo you get the free build: `pro.ts` is a stub,
the free components, tests and npm packages all work, and the site and the
licence server refuse to build (`--require`). What reads what:

- `packages/react/src/index.ts`: the free exports. This is what
  `@agenticuix/react` publishes; `tools/pro/check-dist.mjs` fails the pack if
  a Pro file reaches `dist/`.
- `packages/react/src/all.ts`: free plus Pro. The playground, the CLI registry
  build and the MCP data build read it.
- Releases of `agenticuix` and `@agenticuix/mcp` need Pro checked out
  (`--require-pro`) so they can list Pro entries by name.
- With Pro checked out, the registry build (`npm test -w agenticuix`, and
  every CLI pack) fails if a Pro entry's own files are public source: that
  entry would be free in practice. Move its files to the Pro repo, or list it
  in `free`.

Docker builds need Pro in the build context at `./pro`. On Coolify the site
and the licence server are built from the private repo with its
`deploy/*.Dockerfile`, which clone this public repository at `main` and add Pro;
see the private repo's README.

Pro code from before the move is still in this repository's git history.

## Buying

Each paid plan is a Dodo Payments product with a License Key entitlement:

| Plan | Price | Licence | Test-mode product |
| --- | --- | --- | --- |
| 1 Year of Updates | $79 (launch, list $159) | expires after 1 year, 3 activations | `pdt_0NtaSNZQGRwE8AlXhnw6F` |
| Lifetime Access | $119 (launch, list $239) | no expiry, 3 activations | `pdt_0NtaSEPDAAD1x3z6u7Yrx` |
| Team (5 developers) | $199 (launch, list $399) | no expiry, 15 activations | `pdt_0NtaSUPZT7eVNHzVDrm6Z` |

The pricing page links to Dodo's hosted checkout. After payment Dodo creates a
key and emails it. A refund disables the key (Dodo does this by itself).

## Using a key

1. `npx agenticuix login <key>` (or `activate_license` in the MCP server)
   activates the key on this computer through the licence server, which calls
   Dodo's public `/licenses/activate`. The key and its instance id are saved in
   `~/.config/agenticuix/license.json`; the CLI and the MCP server share it.
2. `npx agenticuix add <pro-name>` asks the licence server for that entry. The
   server validates the key with Dodo (cached for 10 minutes) and returns the
   source. Pro files are never in the npm packages.
3. `npx agenticuix logout` (or `deactivate_license`) frees the seat.
4. In CI, set `AGENTICUIX_LICENSE_KEY`.

## Running it

- `packages/cli/scripts/build-registry.mjs` writes `registry/` (free, shipped
  in the npm package) and `registry-pro/` (Pro, never published).
- `apps/license-server` serves `registry-pro/`. Deploy it with
  `apps/license-server/Dockerfile` as its own Coolify app at
  `https://license.design-system.189.72.183.155.sslip.io` (the CLI's and MCP's
  default; override with `AGENTICUIX_LICENSE_SERVER`). It needs no secret.
  `DODO_BASE_URL` is `https://test.dodopayments.com` until the live products
  exist, then `https://live.dodopayments.com`.
- Going live: create the same three products in Dodo's live mode, build the
  site with `VITE_DODO_MODE=live` and the live product ids, and switch the
  licence server's `DODO_BASE_URL`.
