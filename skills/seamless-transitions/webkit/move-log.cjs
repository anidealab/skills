// Watch a cross-document move in WebKit (Safari's engine) frame by frame.
// It opens <base>/, taps the link <selector> (at iPhone size unless "desktop"), and logs, on the page
// that lands: pagereveal, the transition's ready and finished, the clock of each ::view-transition-*
// animation, and the html classes, every time they change. Optionally it disturbs the move part way:
//   shift  - moves the landing page's sheet down 60 px, 200 ms in (a late font or price swap); SHIFT="<selector>" says what it is (.hero)
//   resize - shrinks the screen, 200 ms in (iOS Safari's toolbar coming back as the page loads)
// With a video folder it records the screen too (read it with frames.py).
// SCROLLY=<px> scrolls the first page there before the tap (WAIT=<ms> after it, 400), so a shared object above the link stays in view.
// START=<path> opens that page first instead of / (a move between two pages that aren't the homepage).
// BACK=1 goes back once the move has landed, and logs the move back on the first page too.
// usage: PLAYWRIGHT_BROWSERS_PATH=<where webkit is> node move-log.cjs <base> "<selector>" [phone|desktop] [none|shift|resize] [video dir]
// e.g.   node move-log.cjs http://localhost:4100 '.card[data-move="a"]' phone resize
// Run it from a folder that can require('playwright'). Setup: checking.md.
const { webkit, devices } = require("playwright");
const [base, selector, size = "phone", disturb = "none", vdir] = process.argv.slice(2);
(async () => {
  const b = await webkit.launch();
  const view = size === "desktop" ? { viewport: { width: 1440, height: 900 } } : { ...devices["iPhone 14"] };
  const ctx = await b.newContext({ ...view, ...(vdir ? { recordVideo: { dir: vdir, size: view.viewport } } : {}) });
  await ctx.addInitScript(([disturb, sheet]) => {
    // log only once the tap's happened (the flag lasts the tab), on whichever page is showing
    try { if (!sessionStorage.getItem("ml-go")) return; } catch (e) { return; }
    const log = (s) => console.log("ML " + location.pathname + " " + Math.round(performance.now()) + " " + s);
    let last = "";
    addEventListener("pagereveal", (e) => {
      const vt = e.viewTransition;
      log("pagereveal, transition " + (vt ? "yes" : "no") + ", html " + document.documentElement.className);
      if (!vt) return;
      vt.ready.then(() => {
        log("ready");
        if (disturb === "shift") setTimeout(() => { const s = document.querySelector(sheet) || document.body; s.style.paddingTop = "60px"; log("shifted"); }, 200);
        if (disturb === "resize") setTimeout(() => log("RESIZE"), 200);
      }, (x) => log("ready refused: " + x));
      vt.finished.then(() => log("finished"));
    });
    addEventListener("DOMContentLoaded", () => log("DOMContentLoaded"));
    addEventListener("load", () => log("load"));
    const tick = () => {
      const d = document.documentElement;
      const anims = document.getAnimations().filter((a) => a.effect && a.effect.pseudoElement && a.effect.pseudoElement.startsWith("::view-transition"));
      const s = "html " + d.className + " | " + anims.map((a) => a.effect.pseudoElement.replace("::view-transition-", "") + " " + Math.round(a.currentTime || 0)).join(", ");
      const shape = s.replace(/ \d+/g, "");
      if (anims.length || shape !== last) log(s);
      last = shape;
      if (anims.length || performance.now() < 5000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [disturb, process.env.SHIFT || ".hero"]);
  const p = await ctx.newPage();
  p.on("console", async (m) => {
    const t = m.text();
    if (!t.startsWith("ML ")) return;
    console.log(t.slice(3));
    if (t.endsWith(" RESIZE")) { await p.setViewportSize({ width: view.viewport.width, height: view.viewport.height - 84 }); console.log("resized"); }
  });
  await p.goto(base + (process.env.START || "/"), { waitUntil: "load" });
  await p.waitForTimeout(3000);
  if (process.env.SCROLLY) { await p.evaluate((y) => scrollTo(0, y), +process.env.SCROLLY); await p.waitForTimeout(+(process.env.WAIT || 400)); }
  await p.evaluate(() => sessionStorage.setItem("ml-go", "1"));
  const link = p.locator(selector).first();
  if (size === "desktop") await link.click(); else await link.tap();
  await p.waitForTimeout(3500);
  if (process.env.BACK) { console.log("--- back"); await p.goBack(); await p.waitForTimeout(3500); }
  await ctx.close();
  await b.close();
})().catch((e) => { console.error("ERR " + e.message.slice(0, 600)); process.exit(1); });
