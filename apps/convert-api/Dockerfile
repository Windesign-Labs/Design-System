# convert-api for Coolify (build pack: Dockerfile, base directory apps/convert-api).
# No dependencies: plain Node, so the image is the runtime plus three files.
# Keys come from Coolify's environment variables, never from this image.
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8787
COPY package.json server.mjs layout-schema.mjs ./
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=3s CMD node -e "fetch('http://127.0.0.1:8787/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.mjs"]
