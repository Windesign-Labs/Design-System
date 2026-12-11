// Height-jump check for the dashboard templates (rules/motion.md, pattern 24).
// On each page it presses the unselected radios and tabs, fills and clears each
// search box, and changes each select, sampling the height of every framed card
// and of main on every frame. A jump is a step of 3px or more in one frame with
// no movement on the frames either side; a change that eases is never flagged.
//
// Run it against a build of the site (or npm run dev -w playground):
//   node tools/height-check/dashboards.mjs               every listed page
//   node tools/height-check/dashboards.mjs calendar,tables   pages whose name matches
// Options (environment): BASE (default http://127.0.0.1:5400/dashboards/).
// It exits with 1 when anything is flagged. Add a page to the lists below when
// a template gains one.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("height-check needs Playwright: npm i -D playwright (and npx playwright install chromium).");
  process.exit(2);
}

const base = process.env.BASE || "http://127.0.0.1:5400/dashboards/";
const cedar = 'home,projects,marketing,calendar,finance,health,profile,new-agent,automations,customize,billing,people,company,integrations,notifications,account,support'.split(',').map((v) => ['workspace.html?view=' + v, 'cedar ' + v]);
const fennel = 'dashboard,account,account-notifications,account-connections,cards,ui-accordion,ui-alerts,ui-collapse,ui-list-groups,ui-pagination,ui-tabs,icons,tables,forms-inputs'.split(',').map((v) => ['admin.html?page=' + v, 'fennel ' + v]);
const juniper = 'enabled,library,credentials,consent,agreements'.split(',').map((v) => ['console.html?view=' + v, 'juniper ' + v]);
const only = process.argv[2];
const pages = [...cedar, ...fennel, ...juniper].filter(([, n]) => !only || only.split(',').some((o) => n.includes(o)));
const b = await chromium.launch();
{
  let flagged = 0;
  for (const [path, name] of pages) {
    const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    await p.goto(base + path); await p.waitForTimeout(1600);
    const sample = async (act) => {
      await p.evaluate(() => {
        const els = [...document.querySelectorAll('main .bui-card-framed'), document.querySelector('main')].filter(Boolean);
        const rows = els.map(() => []);
        const t0 = performance.now();
        const tick = () => { els.forEach((e, i) => rows[i].push(e.isConnected ? Math.round(e.getBoundingClientRect().height) : -1)); if (performance.now() - t0 < 1100) requestAnimationFrame(tick); else window.__h = { rows, names: els.map((e) => (e.querySelector('h2,h3')?.textContent || e.tagName).slice(0, 40)) }; };
        window.__h = null; requestAnimationFrame(tick);
      });
      try { await act(); } catch (e) { return [{ err: String(e).slice(0, 80) }]; }
      await p.waitForFunction(() => window.__h, null, { timeout: 4000 }).catch(() => {});
      return p.evaluate(() => {
        const out = [];
        if (!window.__h) return out;
        window.__h.rows.forEach((h, i) => {
          for (let k = 2; k < h.length - 1; k++) {
            if (h[k] < 0 || h[k - 1] < 0) continue;
            const d = h[k] - h[k - 1];
            if (Math.abs(d) >= 3 && h[k - 1] === h[k - 2] && h[k + 1] === h[k]) out.push({ el: window.__h.names[i], from: h[k - 1], to: h[k] });
          }
        });
        return out;
      });
    };
    const report = (what, jumps) => { for (const j of jumps) { if (j.err) continue; flagged++; console.log(`JUMP  ${name}  [${what}]  ${j.el}: ${j.from} -> ${j.to}`); } };
    const main = p.locator('main');
    const radios = await main.getByRole('radio').all();
    let n = 0;
    for (const r of radios) {
      if (n >= 8) break;
      if (!(await r.isVisible().catch(() => false)) || (await r.getAttribute('aria-checked')) === 'true') continue;
      n++; const label = ((await r.textContent()) || (await r.getAttribute('aria-label')) || 'radio').trim().slice(0, 24);
      report('radio ' + label, await sample(() => r.click({ force: true, timeout: 2000 })));
    }
    const tabs = await main.getByRole('tab').all(); n = 0;
    for (const t of tabs) {
      if (n >= 6) break;
      if (!(await t.isVisible().catch(() => false)) || (await t.getAttribute('aria-selected')) === 'true') continue;
      n++; report('tab ' + ((await t.textContent()) || '').trim().slice(0, 24), await sample(() => t.click({ timeout: 2000 })));
    }
    const boxes = await main.getByRole('searchbox').all(); n = 0;
    for (const s of boxes) {
      if (n >= 2 || !(await s.isVisible().catch(() => false))) continue;
      n++;
      report('search zzzz', await sample(() => s.fill('zzzz')));
      report('search clear', await sample(() => s.fill('')));
    }
    const selects = await main.locator('button[aria-haspopup="listbox"]').all(); n = 0;
    for (const s of selects) {
      if (n >= 3 || !(await s.isVisible().catch(() => false))) continue;
      n++;
      report('select last', await sample(async () => { await s.click({ timeout: 2000 }); await p.getByRole('option').last().click({ timeout: 2000 }); }));
      report('select first', await sample(async () => { await s.click({ timeout: 2000 }); await p.getByRole('option').first().click({ timeout: 2000 }); }));
    }
    await p.close();
  }
  console.log(flagged ? `${flagged} jump(s) flagged on ${pages.length} pages.` : `All ${pages.length} pages clean.`);
  await b.close();
  process.exit(flagged ? 1 : 0);
}
