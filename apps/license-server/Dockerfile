# The Agentic DS licence server (apps/license-server) with the Pro registry baked in.
# Build from the repository root, so the registry build can read the source:
#
#   docker build -f apps/license-server/Dockerfile -t smart-ui-license .
#   docker run -p 8787:8787 -e DODO_BASE_URL=https://test.dodopayments.com smart-ui-license
#
# In Coolify: a second application from this repository, build pack Dockerfile,
# Dockerfile location apps/license-server/Dockerfile, port 8787. It needs no
# secret: Dodo's licence endpoints are public. Switch DODO_BASE_URL to
# https://live.dodopayments.com when the live products are ready.

# ── Build the Pro registry ───────────────────────────────────────────────────
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/tokens/package.json packages/tokens/
COPY packages/styles/package.json packages/styles/
COPY packages/react/package.json packages/react/
COPY packages/cli/package.json packages/cli/
COPY packages/mcp/package.json packages/mcp/
COPY apps/playground/package.json apps/playground/
COPY apps/license-server/package.json apps/license-server/
RUN npm ci --no-audit --no-fund --ignore-scripts
COPY . .
# The Agentic DS Pro source must be in the build context at ./pro: build from a
# checkout with the submodule (git clone --recurse-submodules), or use the
# Coolify setup in the private repo (smart-ui-pro/deploy/), which clones this
# repository and adds Pro. The build fails without it.
RUN node tools/pro/overlay.mjs --require && node packages/cli/scripts/build-registry.mjs --require-pro

# ── Serve ────────────────────────────────────────────────────────────────────
FROM node:22-slim
WORKDIR /srv
ENV NODE_ENV=production PORT=8787 PRO_REGISTRY_DIR=/srv/registry-pro DATA_DIR=/srv/data
# The register-your-interest count is kept here: give /srv/data a persistent volume in Coolify.
RUN mkdir -p /srv/data && chown node:node /srv/data
COPY apps/license-server/server.mjs ./server.mjs
COPY --from=build /app/packages/cli/registry-pro ./registry-pro
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "fetch('http://127.0.0.1:8787/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.mjs"]
