// Capture an exemplar website so agents can study it and build to its bar.
// Usage: node making-websites/study.js <url> <out-folder>
// Saves: desktop and phone screenshots (first screen and whole page, light and
// dark), a video of a slow scroll, and look-desktop.json and look-phone.json (fonts, type sizes, colours,
// widths, CSS tokens, motion and the site's own pages).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [url, out] = process.argv.slice(2);
if (!url || !out) {
  console.error('Usage: node making-websites/study.js <url> <out-folder>');
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });

const views = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];

async function scrollThrough(page) {
  // Scroll slowly so lazy images and scroll animations load, then back to the top.
  await page.evaluate(async () => {
    const step = innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise(r => setTimeout(r, 350));
    }
    scrollTo(0, 0);
    await new Promise(r => setTimeout(r, 500));
  });
}

function readLook() {
  const count = (map, key) => { if (key) map[key] = (map[key] || 0) + 1; };
  const top = (map, n) => Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, n);
  const fonts = {}, sizes = {}, text = {}, backgrounds = {}, radii = {};
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (el.offsetParent === null && s.position !== 'fixed') continue;
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText) {
      count(fonts, `${s.fontFamily.split(',')[0].replace(/["']/g, '')} ${s.fontWeight}`);
      count(sizes, `${s.fontSize} / ${s.lineHeight} / ${s.letterSpacing}`);
      count(text, s.color);
    }
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') count(backgrounds, s.backgroundColor);
    if (s.borderRadius !== '0px') count(radii, s.borderRadius);
  }
  const headings = [...document.querySelectorAll('h1, h2, h3')].slice(0, 12).map(h => {
    const s = getComputedStyle(h);
    return { tag: h.tagName, text: h.textContent.trim().slice(0, 80), size: s.fontSize, weight: s.fontWeight, font: s.fontFamily.split(',')[0] };
  });
  const tokens = {};
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules) {
      if (r.selectorText === ':root' || r.selectorText === 'html') {
        for (const p of r.style) if (p.startsWith('--')) tokens[p] = r.style.getPropertyValue(p).trim();
      }
    }
  }
  const css = [...document.styleSheets].map(sh => { try { return [...sh.cssRules].map(r => r.cssText).join('\n'); } catch { return ''; } }).join('\n');
  const widths = {};
  for (const el of document.querySelectorAll('main *, section *, body > div *')) {
    const mw = getComputedStyle(el).maxWidth;
    if (mw !== 'none' && mw.endsWith('px')) count(widths, mw);
  }
  const here = location.host;
  const pages = [...new Set([...document.querySelectorAll('a[href]')]
    .map(a => { try { const u = new URL(a.href); return u.host === here ? u.pathname : null; } catch { return null; } })
    .filter(Boolean))].slice(0, 60);
  return {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content || '',
    fonts: top(fonts, 8), typeSizes: top(sizes, 12), headings,
    textColours: top(text, 8), backgrounds: top(backgrounds, 8), radii: top(radii, 6), maxWidths: top(widths, 6),
    tokens: Object.fromEntries(Object.entries(tokens).slice(0, 120)),
    motion: {
      viewTransitions: /@view-transition|view-transition-name/.test(css),
      speculationRules: !!document.querySelector('script[type="speculationrules"]'),
      keyframes: (css.match(/@keyframes/g) || []).length,
      scrollTimelines: /animation-timeline|scroll-timeline|view-timeline/.test(css),
      libraries: ['gsap', 'lenis', 'framer', 'motion', 'three', 'swiper', 'lottie']
        .filter(n => [...document.scripts].some(s => (s.src || '').toLowerCase().includes(n))),
    },
    pages,
    pageHeight: document.body.scrollHeight,
  };
}

(async () => {
  const browser = await chromium.launch();
  for (const v of views) {
    for (const scheme of ['light', 'dark']) {
      const recordVideo = v.name === 'desktop' && scheme === 'light' ? { dir: out, size: v.viewport } : undefined;
      const ctx = await browser.newContext({ ...v, colorScheme: scheme, recordVideo });
      const page = await ctx.newPage();
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => page.waitForTimeout(5000));
      await page.waitForTimeout(1500);
      const tag = `${v.name}-${scheme}`;
      await page.screenshot({ path: path.join(out, `${tag}-first-screen.png`) });
      await scrollThrough(page);
      if (scheme === 'light') {
        await page.screenshot({ path: path.join(out, `${tag}-whole-page.png`), fullPage: true });
        const look = await page.evaluate(readLook);
        fs.writeFileSync(path.join(out, `look-${v.name}.json`), JSON.stringify({ url, capturedAt: new Date().toISOString(), ...look }, null, 2));
      }
      const video = page.video();
      await ctx.close();
      if (video) fs.renameSync(await video.path(), path.join(out, 'desktop-scroll.webm'));
    }
  }
  await browser.close();
  console.log(`Saved to ${out}: screenshots, desktop-scroll.webm, look-desktop.json, look-phone.json`);
})().catch(e => { console.error(e.message); process.exit(1); });
