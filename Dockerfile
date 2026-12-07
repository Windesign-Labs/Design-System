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
# The Smart UI Pro source is in the private repo Windesign-Labs/smart-ui-pro.
# Coolify clones only this public repo, so fetch Pro with a read-only deploy key
# (build variable PRO_DEPLOY_KEY; PRO_REF picks a branch or tag), then copy it
# into packages/react. The build fails without it. This stage is thrown away,
# so the key never reaches the image that runs.
RUN apt-get update && apt-get install -y --no-install-recommends git openssh-client ca-certificates && rm -rf /var/lib/apt/lists/*
ARG PRO_DEPLOY_KEY=""
ARG PRO_REF="main"
RUN PRO_DEPLOY_KEY="$PRO_DEPLOY_KEY" PRO_REF="$PRO_REF" node tools/pro/fetch.mjs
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
