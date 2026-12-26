// Step through a cross-document move frame by frame: tap, freeze the transition's animations as soon as
// it's ready, set them to each time in T in turn, and keep a frame of each. Frames come from the screen recording, not
// screenshots: WebKit's screenshots leave out the page arriving's named parts (its bar, its heading). Lay them out with
// step-sheet.py. A video frame at the very last time can catch the transition ending: ignore an odd last frame.
// usage: node step.cjs <base> <start> "<selector>" <outdir> [phone|desktop] [none|resize|shift] [scrollY] [back]
//   resize at 120 ms (WebKit then skips the transition: the toolbar case can't be reproduced this way), shift at 200 ms.
//   ENGINE=chromium CHROME=<chrome path> for Chromium (stepping its move back draws oddly; check that in real time),
//   REDUCED=1 for reduced motion, DEVICE="iPhone SE" for another phone.
//   TIMES=0,50,100,... (ms) for a move that isn't half a second long; SHIFT="<selector>" is what shift moves (.hero or main).
const { webkit, chromium, devices } = require('playwright');
const [base, start, sel, out, size = 'phone', disturb = 'none', sy = '0', back = ''] = process.argv.slice(2);
const T = (process.env.TIMES || '0,20,40,60,80,100,120,140,160,180,200,220,240,260,280,300,320,340,360,380,400,430,460,500').split(',').map(Number);
const SHIFT = process.env.SHIFT || '.hero, main';
(async () => {
  const eng = process.env.ENGINE === 'chromium' ? chromium : webkit;
  const b = await eng.launch(eng === chromium && process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const view = size === 'desktop' ? { viewport: { width: 1440, height: 900 } } : { ...devices[process.env.DEVICE || 'iPhone 14'] };
  if (eng === chromium) delete view.defaultBrowserType;
  const ctx = await b.newContext({ ...view, reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference', recordVideo: { dir: out + '/vid', size: view.viewport } });
  const marks = [];
  await ctx.addInitScript(() => {
    addEventListener('pagereveal', (e) => {
      const vt = e.viewTransition; window.__vt = vt ? 'yes' : 'no';
      if (!vt) return;
      vt.ready.then(() => { document.getAnimations().forEach((a) => a.pause()); window.__vt = 'ready'; window.__attrs = [...document.documentElement.attributes].map((x) => x.name + '=' + x.value).join(' '); });
      vt.finished.then(() => { window.__vt = 'done'; });
    });
  });
  const p = await ctx.newPage();
  const v0 = Date.now();
  const shot = async (path) => { await p.waitForTimeout(400); marks.push([path, Date.now() - v0]); await p.waitForTimeout(400); };
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  require('fs').mkdirSync(out, { recursive: true });
  const step = async (tag) => {
    const t0 = Date.now();
    let st;
    while (Date.now() - t0 < 15000) { st = await p.evaluate(() => window.__vt).catch(() => null); if (st && st !== 'yes') break; await p.waitForTimeout(15); }
    console.log(tag, 'transition:', st, await p.evaluate(() => window.__attrs || '').catch(() => ''));
    if (st !== 'ready') { await shot(`${out}/${tag}-none.png`); return; }
    for (const t of T) {
      if (disturb === 'resize' && t === 120) await p.setViewportSize({ width: view.viewport.width, height: view.viewport.height - 84 });
      if (disturb === 'shift' && t === 200) await p.evaluate((sel) => { const s = document.querySelector(sel) || document.body; s.style.paddingTop = '60px'; }, SHIFT);
      await p.evaluate((t) => document.getAnimations().forEach((a) => { if (a.effect && a.effect.pseudoElement) a.currentTime = t; }), t);
      await shot(`${out}/${tag}-${String(t).padStart(3, '0')}.png`);
    }
    await p.evaluate(() => document.getAnimations().forEach((a) => a.play()));
    await p.waitForTimeout(1500);
    await shot(`${out}/${tag}-zend.png`);
    if (disturb === 'resize') await p.setViewportSize(view.viewport);
  };
  await p.goto(base + start, { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  if (+sy) { await p.evaluate((y) => scrollTo(0, y), +sy); await p.waitForTimeout(900); }
  const a = p.locator(sel).first();
  await a.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
  await shot(`${out}/a-before.png`);
  await p.evaluate(() => { window.__vt = null; });
  if (size === 'desktop') await a.click(); else await a.tap();
  await step('b-open');
  if (back) { await p.waitForTimeout(1000); await p.evaluate(() => { window.__vt = null; }); await p.goBack(); await step('c-back'); }
  await p.waitForTimeout(1200);
  const vp = await p.video().path();
  await ctx.close();
  const { execFileSync } = require('child_process');
  for (const [path, ms] of marks) execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', (ms / 1000).toFixed(3), '-i', vp, '-frames:v', '1', path]);
  await b.close();
})().catch((e) => { console.error('ERR ' + e.message.slice(0, 500)); process.exit(1); });
