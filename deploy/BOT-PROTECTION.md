# Bot protection for the docs site

Goal: people can browse the components and the Smart Icons library, but bots and
AI agents can't copy the whole site or the whole icon set.

No website can stop a determined scraper 100%: anything a browser can show, a
browser driven by a script can read. The aim is to make copying slow, noisy and
expensive at every layer, and to stop the cheap mass scrapers outright.

## Layer 1: in this repository (ships with every deploy)

| Measure | Where | Stops |
|---|---|---|
| AI training crawlers and scraping tools get 403 by user agent (GPTBot, ClaudeBot, CCBot, Bytespider, Firecrawl, curl, wget, python-requests, HeadlessChrome…). Search engines and AI answer engines stay allowed for SEO and AEO: Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User. They can read the pages but not the icon data. | `deploy/nginx.conf` (map `$blocked_agent`) | Training crawlers, quick scripts, default Puppeteer/Playwright |
| Icon data is served only to the site's own `fetch()` calls (`Sec-Fetch-Site: same-origin`, `Sec-Fetch-Mode: cors`). Opening the file, hot-linking it or a plain script gets 403. | `deploy/nginx.conf` (`/icon-data/`) | Bots that grab the data files directly |
| Icon data is no longer open JSON: each file is deflated and scrambled with a key made fresh on every build. Copying a file gives unreadable bytes. | `apps/playground/scripts/icon-data.mjs`, `src/site/icon-data.ts` | Scrapers that find and save the files |
| Rate limits per visitor: pages 10 requests/s, icon data 20 requests/min. Over the limit gets 429. | `deploy/nginx.conf` | Fast bulk crawling |
| `robots.txt` with an AI-training block list and Content Signals (`search=yes, ai-input=yes, ai-train=no`), plus `noimageai` in a meta tag and the `X-Robots-Tag` header. | `apps/playground/public/robots.txt`, `index.html`, `nginx.conf` | Crawlers that respect the rules (and gives us a clear legal position) |

The visitor's real IP is taken from Coolify's proxy (`X-Forwarded-For`, trusted
only from private Docker networks), so rate limits apply per visitor.

## SEO and AEO

The site is a single-page app: crawlers that don't run JavaScript (most AI answer
crawlers) see only the title and description in `index.html`, not the page text.
For good AEO the docs and landing pages need prerendered HTML. That is separate work.

## Layer 2: in front of the server (needs a decision and a server change)

AI browser agents (ChatGPT agent, Perplexity Comet, Browserbase, Manus…) run a real
Chrome and look like a person, so user-agent rules can't see them. Catching those
needs fingerprinting at the edge. Two options:

**A. Cloudflare in front (recommended).** Needs a real domain (sslip.io can't be
put on Cloudflare). On the free plan:
- AI Crawl Control: block Training and Agent traffic on all pages, keep Search allowed.
- Bot Fight Mode on.
- A rate-limiting rule on `/icon-data/*`.
- Optional: Turnstile on sign-in, so download quota can't be farmed with fake accounts.
- Lock the origin so only Cloudflare can reach it (firewall to Cloudflare IPs), or
  bots just go around it to the server's IP.

**B. Anubis (self-hosted, no domain change).** A proof-of-work page every new
visitor passes once (cookie for 7 days). Blocks clients that don't run JavaScript
and slows big crawls; headless browsers still pass it quickly. Run it as a second
service in Coolify, in front of this container:

```yaml
services:
  anubis:
    image: ghcr.io/techarohq/anubis:latest   # pin a version when deploying
    environment:
      BIND: ":8923"
      TARGET: "http://site:80"
      DIFFICULTY: "4"
    # Coolify's domain points at anubis:8923 instead of the site.
  site:
    build: .
```

## Layer 3: server-side icon downloads (later)

Today "10 free icons, then sign in" is counted in the browser, and every icon's
vector is sent to the browser to draw the grid. Real enforcement needs a small API
that checks the Google sign-in on the server, counts downloads per account, and
hands out the SVG/PNG only from there, with the grid drawing previews that are not
the full vectors. That is a bigger change, worth doing when downloads matter.

## The biggest leak: the GitHub repository is public

`windesign-labs/design-system` is public with an MIT licence. It holds every
component's source and the whole icon forge (`tools/icon-forge`, every glyph's
drawing code). Anyone can clone it, so none of the above protects anything that is
also in the repository. Making the repository private (and choosing a licence that
matches) is the single most effective step.

## Checking it

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://<site>/                     # 403 (curl)
curl -s -o /dev/null -w '%{http_code}\n' -A GPTBot https://<site>/           # 403
curl -s -o /dev/null -w '%{http_code}\n' -A 'Mozilla/5.0 Chrome/131' https://<site>/icon-data/meta.bin   # 403
```

Sources: [Cloudflare AI traffic options](https://developers.cloudflare.com/changelog/post/2026-07-01-ai-traffic-options/),
[robots.txt vs Cloudflare vs Anubis](https://dev.to/rozoomnews/blocking-ai-crawlers-robotstxt-vs-cloudflare-vs-anubis-and-what-each-one-actually-does-4di3),
[How anti-bot systems flag LLM browsers](https://www.scrapingbee.com/blog/bots-blocking-bots-in-llm-driven-browsers/),
[Cloudflare signed agents](https://blog.cloudflare.com/signed-agents/),
[Anubis docker setup](https://mintlify.com/TecharoHq/Anubis/installation/docker).
