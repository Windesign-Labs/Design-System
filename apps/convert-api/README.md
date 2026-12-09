# convert-api

The backend for the "Screenshot to Agentic DS" demo (`#/convert` on the docs site).
A visitor uploads a dashboard screenshot; this service asks a free vision model
to read it into a small JSON layout; the site draws that layout with Agentic DS
components (`apps/playground/src/convert/layout-view.tsx`). The AI only reads.
It never writes code or markup, and every answer is cleaned by
`normalizeLayout` into one of nine known block types before anyone sees it.

## Provider chain

Tried in order. A provider without a key is skipped; one that errors, times out
(25 s), hits its free limit or returns unusable JSON hands the image to the next.

| Order | Provider | Env vars | Default model |
|---|---|---|---|
| 1 | Google Gemini | `GEMINI_API_KEY` | `gemini-flash-lite-latest` |
| 2 | Groq | `GROQ_API_KEY` | `qwen/qwen3.8-27b` |
| 3 | Cloudflare Workers AI | `CF_ACCOUNT_ID`, `CF_API_TOKEN` | `@cf/meta/llama-3.2-11b-vision-instruct` |
| 4 | OpenRouter | `OPENROUTER_API_KEY` | `openrouter/free` |

Override a model with `GEMINI_MODEL`, `GROQ_MODEL`, `CF_MODEL` or `OPENROUTER_MODEL`.

## Other settings

- `ALLOWED_ORIGINS`: comma-separated site origins allowed to call the API (CORS). Browsers from any other origin get 403.
- `LIMIT_PER_HOUR` (5), `LIMIT_PER_DAY` (20): per visitor IP. `LIMIT_GLOBAL_DAY` (800): all visitors, so the free tiers are never exhausted.
- `PORT` (8787).

Nothing is stored. Each request logs one JSON line: time, provider, duration, and which providers failed.

## Run

```sh
GEMINI_API_KEY=... node server.mjs      # local
npm test                                # schema + fallback tests, no network
```

Deploy on Coolify as its own application: build pack Dockerfile, base directory
`apps/convert-api`, port 8787, health check `/healthz`. Put the keys in Coolify's
environment variables, never in the repo. Build the site with
`VITE_CONVERT_API_URL=https://<this service>/api/convert`.
