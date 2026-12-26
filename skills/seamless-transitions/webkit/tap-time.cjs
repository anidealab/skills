// Time from tap to the first frame of the move (pagereveal) in WebKit at iPhone size, first visit, fresh cache.
// usage: node tap-time.cjs <base> <start path> "<selector>" [touch ms before the tap, 120] [runs, 3] [scrollY]
// Prints, per run: reveal (ms from the tap to pagereveal: the move's first frame) and heroAt (the page's photo
// loaded). A persistent profile so the HTTP cache works (Playwright's request routing turns it off, so outside
// hosts go to a dead proxy instead). Serve with net-server.cjs. Each run is a fresh profile: a first visit.
// PHOTO="<selector>" is the arriving page's photo to time (the first one in main).
const { webkit, devices } = require('playwright');
const [base, start, sel, hold = 120, runs = 3, sy = 0] = process.argv.slice(2);
const PHOTO = process.env.PHOTO || 'main img';
(async () => {
  const b = { close: async () => {} };
  const out = [];
  for (let i = 0; i < +runs; i++) {
    const ctx = await webkit.launchPersistentContext(require('fs').mkdtempSync(require('os').tmpdir() + '/tt-'), { ...devices['iPhone 14'], proxy: { server: 'http://127.0.0.1:9', bypass: 'localhost' } });
    await ctx.addInitScript((photo) => {
      addEventListener('click', () => { try { sessionStorage.setItem('tapT', Date.now()); } catch (e) {} }, true);
      addEventListener('pagereveal', (e) => {
        const t = +sessionStorage.getItem('tapT'); if (!t) return;
        const img = document.querySelector(photo);
        const r = { reveal: Date.now() - t, vt: !!e.viewTransition, heroDone: img ? img.complete && img.naturalWidth > 0 : null, hero: img ? img.currentSrc.split('/').pop() : '' };
        if (img && !r.heroDone) img.addEventListener('load', () => { r.heroAt = Date.now() - t; console.log('TT ' + JSON.stringify(r)); });
        else console.log('TT ' + JSON.stringify(r));
      });
    }, PHOTO);
    const p = await ctx.newPage();
    p.on('console', (m) => { if (m.text().startsWith('TT ')) out.push(m.text().slice(3)); });
    await p.goto(base + start, { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    if (+sy) { await p.evaluate((y) => scrollTo(0, y), +sy); await p.waitForTimeout(500); }
    const a = p.locator(sel).first();
    await a.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    if (+hold) { await a.dispatchEvent('touchstart'); await a.dispatchEvent('pointerdown', { pointerType: 'touch' }); await p.waitForTimeout(+hold); }
    await a.tap();
    await p.waitForTimeout(6000);
    await ctx.close();
  }
  console.log(out.join('\n'));
  await b.close();
})().catch((e) => { console.error('ERR ' + e.message.slice(0, 500)); process.exit(1); });
