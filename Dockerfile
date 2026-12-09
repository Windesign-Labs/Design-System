# The Windesign docs site (apps/playground) as a static site behind nginx.
# Used by Coolify (build pack: Dockerfile), and works with any Docker host:
#
#   docker build --build-arg VITE_GOOGLE_CLIENT_ID=... -t windesign-site .
#   docker run -p 8080:80 windesign-site
#
# The Google client ID is read at build time (Vite inlines it). It isn't a
# secret; never pass a client secret here.

# ── Build ────────────────────────────────────────────────────────────────────
FROM node:22-slim AS build
WORKDIR /app

# Install first, from the manifests alone, so code changes reuse this layer.
COPY package.json package-lock.json ./
COPY packages/tokens/package.json packages/tokens/
COPY packages/styles/package.json packages/styles/
COPY packages/react/package.json packages/react/
COPY packages/cli/package.json packages/cli/
COPY packages/mcp/package.json packages/mcp/
COPY apps/playground/package.json apps/playground/
COPY apps/license-server/package.json apps/license-server/
# postinstall runs the Pro overlay (a stub until the source is copied in below).
COPY tools/pro/overlay.mjs tools/pro/
RUN npm ci --no-audit --no-fund

COPY . .
# The Agentic DS Pro source must be in the build context at ./pro: build from a
# checkout with the submodule (git clone --recurse-submodules), or use the
# Coolify setup in the private repo (smart-ui-pro/deploy/), which clones this
# repository and adds Pro. The build fails without it.
RUN node tools/pro/overlay.mjs --require

ARG VITE_GOOGLE_CLIENT_ID=""
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
# Where the screenshot demo (#/convert) sends uploads: the convert-api app.
ARG VITE_CONVERT_API_URL=""
ENV VITE_CONVERT_API_URL=$VITE_CONVERT_API_URL
RUN npm run build

# ── Serve ────────────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/playground/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
