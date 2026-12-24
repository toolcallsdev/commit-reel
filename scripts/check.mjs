// Browser walk-through: node scripts/check.mjs <chromium path>. Writes screenshots to shots/.
import { chromium, webkit } from 'playwright-core';
const base = 'http://localhost:8799', b = await chromium.launch({ executablePath: process.argv[2] }), bad = [];
const page = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, ...o }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/401/.test(m.text()) && bad.push(m.text())); return p; };
const ready = (p) => p.waitForSelector('html[data-ready]', { timeout: 15000 });
const spill = (p) => p.evaluate(() => { const s = document.querySelector('.s.on'), r = document.querySelector('.stage').getBoundingClientRect(); return [...s.querySelectorAll('h2,p,.plate,.big,button,canvas,label,small:not(:empty)')].filter((e) => { const q = e.getBoundingClientRect(); return q.right > r.right + 1 || q.left < r.left - 1 || q.bottom > r.bottom + 1 || q.top < r.top + 36; }).map((e) => s.dataset.id + ':' + (e.textContent || e.tagName).slice(0, 24)); });
await Promise.all([
  ...[[390, 844], [320, 568], [1280, 720], [1440, 900]].map(async ([w, h]) => { const p = await page(w, h); await p.goto(base); await p.waitForTimeout(3500); await p.screenshot({ path: `shots/home-${w}.png`, fullPage: true }); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) bad.push(`home ${w} scrolls sideways ${o}`); }),
  (async () => { const p = await page(390, 844, { acceptDownloads: true }); await p.goto(base); await p.click('a[href="/auth/login"]'); await p.waitForURL('**/reel'); await ready(p);
    const n = await p.locator('.s').count(); console.log('signed-in slides', n, await p.evaluate(() => [...document.querySelectorAll('.s')].map((s) => s.dataset.id).join(' ')));
    await p.goto(base + '/reel?slide=1'); await ready(p); for (let i = 1; i <= n; i++) { if (i > 1) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(120); await p.screenshot({ path: `shots/me-${String(i).padStart(2, '0')}.png` }); bad.push(...await spill(p)); }
    const names = () => p.evaluate(() => document.querySelector('[data-id=list]').textContent); console.log('hidden by default', /Secret project 1/.test(await names()));
    await p.check('.on [data-reveal]'); console.log('quiz appears', await p.locator('[data-id=quiz]').count()); console.log('after reveal', /backrooms/.test(await names()));
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-save]')]); await d.saveAs('shots/me-card.png');
    await p.click('#off'); await p.waitForURL('**/'); console.log('disconnect', await p.textContent('#say')); await p.goto(base + '/reel'); await p.waitForURL(base + '/'); console.log('after', await p.textContent('#say')); })(),
  ...[[320, 568, 's'], [1280, 720, 'd']].map(async ([w, h, k]) => { const p = await page(w, h); await p.goto(base + '/reel?example&slide=1'); await ready(p); const n = await p.locator('.s').count(); for (let i = 1; i <= n; i++) { if (i > 1) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(120); await p.screenshot({ path: `shots/ex-${k}${String(i).padStart(2, '0')}.png` }); bad.push(...(await spill(p)).map((x) => k + ' ' + x)); } }),
]);
{ const c = await b.newContext({ viewport: { width: 1200, height: 630 } }), p = await c.newPage(); await p.goto(base); await p.waitForTimeout(3500); await p.screenshot({ path: 'shots/og.png' }); }
if (process.argv[3]) {
  const w = await webkit.launch({ executablePath: process.argv[3] }), c = await w.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage();
  p.on('pageerror', (e) => bad.push('webkit ' + e.message)); await p.goto(base + '/reel?example'); await ready(p); await p.waitForTimeout(1200);
  const at = () => p.evaluate(() => document.querySelector('.s.on').dataset.id);
  await p.tap('[data-next]'); const one = await at(); await p.touchscreen.tap(320, 800); const two = await at(); await p.touchscreen.tap(30, 800); const back = await at(); await p.waitForTimeout(9200); const auto = await at();
  console.log('webkit', one, two, back, 'autoplay', auto); if ([one, two, back, auto].join() !== 'total,burst,total,burst') bad.push('webkit navigation');
  await p.screenshot({ path: 'shots/webkit.png' }); await w.close();
}
await b.close(); console.log(bad.length ? ['PROBLEMS', ...new Set(bad)].join('\n') : 'clean'); process.exit(bad.length ? 1 : 0);
