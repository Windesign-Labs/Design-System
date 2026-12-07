# Visual QA: check after every deploy

After every deploy, the QA checker opens the live site and checks it like a
design lead would. Ship only with **zero failures**.

## Run it

```sh
npx windesign-ds check https://your-site.example/ --pages /,/invoices,/settings
```

It needs Playwright (`npm i -D playwright`, then
`npx playwright install chromium` if no browser is installed). For each page it
loads light and dark, at 1440 and 390 wide, then:

| Check | Fails when |
|---|---|
| **Horizontal overflow** | The page scrolls sideways at any width. |
| **Clipped text** | A text element's content is wider than its box and it isn't truncated on purpose (`truncate`, `text-ellipsis`, `line-clamp`). |
| **Touching edges** | Text sits closer than 4px to the edge of a coloured or bordered box. |
| **Hover** | Hovering a button, link, tab or row changes almost nothing (invisible), or changes too much (loud: more than a 12% average change). |
| **Instant hover** | A hoverable element has no transition. |
| **Concentric corners** | A tile in a framed card's inset doesn't use the panel's radius. |
| **Base colour drift** | The brand colour (primary button, logo tile, hero card) is a different shade in light and in dark. Compare the two screenshots side by side. |
| **Theme spill** | A change asked for dark also changed light, or the other way round: card shells or panels in a theme differ from its last approved screenshot. Light is a muted shell with white panels; dark is a bar-coloured shell with sunken panels. |
| **Joined seams** | Two bordered boxes meet edge to edge (stacked, or side by side) and any corner where they join is round, or both draw the shared edge so it shows as a double line. |
| **Theme** | The page has light-only fills or text that disappears in dark. |
| **Balance** | Two side-by-side cards in one row end more than 48px apart, or a card has a tall empty area. |
| **Empty controls** | A Select or field shows no value and no placeholder. |
| **Console** | The page logs errors. |

It writes screenshots and `report.json` to `windesign-check/` and exits with
code 1 if anything fails, so it can run in CI after a deploy.

## What the checker can't see

After the automated run, look at the screenshots yourself and answer:
- Is the first screen balanced, with the most important content above 800px?
- Does every page use the same card pattern, radius and spacing?
- Do the numbers make sense, and do long names and big numbers still fit?
- Does motion feel calm (no jumps, nothing slower than 300ms for a response)?

## Exceptions

A reviewed exception goes into `windesign.json`:

```json
{ "check": { "ignore": [{ "check": "balance", "selector": ".kpi-row", "reason": "intentional staggered layout" }] } }
```
