/* The move between a homepage card and its page, done with the browser's own cross-document view
   transitions (Chrome, Edge and Safari 18.2 and up; other browsers just go to the page). Put it
   inline in the head of the homepage and the cards' pages, with @view-transition (head.html), so
   it's listening before their first frame; move.css animates it.
   - Tapping a card names its parts as the homepage goes (pageswap): the card is the sheet, its words
     go, and what it shares with its page (marked data-share on both) carries across. The page names
     its own to match as it comes (pagereveal): a sheet the size of the screen (#vt-sheet), and the
     same shared part.
   - Back to the homepage, by the browser's back or the page's own back link (data-back), runs it
     the other way into the card.
   - Every other move between pages skips it, so the page just changes. With reduced motion the
     pages don't take part at all.
   Homepage markup: <a class="card" data-move="a" href="/page-a"><div class="words">…</div><div data-share>…</div></a>
   Page markup:     <div id="vt-sheet" class="vt-sheet"></div> … <div data-share>…</div>
   Optional: if the card shows the shared part smaller than the page does, fitMini lays it out at the
   page's width (measured from a hidden .vt-probe copy) and scales it to fit (.mini > .mini-in). */
(() => {
  const d = document.documentElement;
  // each card's page, and the key on its card's data-move: edit for your site
  const PAGES = { "/page-a": "a", "/page-b": "b", "/page-c": "c" };
  const url = (u) => { try { const x = new URL(u, location.href); return x.origin === location.origin ? x : null; } catch (e) { return null; } };
  const pathOf = (x) => x.pathname.replace(/\/+$/, "") || "/";
  const home = pathOf(location) === "/";

  // a move from one address to another: opening a card's page, closing back into its card, or neither
  function kind(from, to) {
    const f = url(from), t = url(to);
    if (!f || !t || t.search) return null;   // an address with a query gets no move: drop t.search if your links carry one
    const fp = pathOf(f), tp = pathOf(t);
    if (fp === "/" && PAGES[tp] && !t.hash) return { dir: "open", key: PAGES[tp] };
    if (tp === "/" && PAGES[fp]) return { dir: "close", key: PAGES[fp] };
    return null;
  }
  // the parts that move: on the homepage, a card; on a card's page, a sheet the size of the screen
  function parts(key) {
    if (home) {
      const card = document.querySelector(`.card[data-move="${key}"]`);
      return card && { sheet: card, words: card.querySelector(".words"), share: card.querySelector("[data-share]") };
    }
    const sheet = document.getElementById("vt-sheet");
    return sheet && { sheet, words: null, share: document.querySelector("[data-share]") };
  }
  const named = [];
  const name = (el, n) => { if (el) { el.style.viewTransitionName = n; named.push(el); } };
  const clear = () => named.splice(0).forEach((el) => { el.style.viewTransitionName = ""; });
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };

  // what's carried in shows finished, and the rest of the page animates once the move is done.
  // The page's own script listens for "vt-settle" on the shared part (or reads data-settled at start-up,
  // since this can run before or after it) and jumps that part to its end state.
  function settle(p) {
    const s = p.share;
    if (!s) return;
    s.setAttribute("data-settled", "");
    s.dispatchEvent(new CustomEvent("vt-settle", { bubbles: true }));
  }

  let tapped = null;   // the card just tapped
  addEventListener("click", (e) => {
    const a = e.target.closest ? e.target.closest("a") : null;
    const plain = a && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
    tapped = plain && a.matches(".card[data-move]") ? a : null;
    // a page's back link goes back through history when the homepage is what's behind it
    if (plain && a.hasAttribute("data-back")) {
      const nav = window.navigation, cur = nav && nav.currentEntry;
      const prev = cur ? (cur.index > 0 ? url(nav.entries()[cur.index - 1].url) : null) : history.length > 1 ? url(document.referrer) : null;
      if (prev && pathOf(prev) === "/" && !prev.search) { e.preventDefault(); history.back(); }
    }
  });

  addEventListener("pageswap", (e) => {
    const vt = e.viewTransition;
    if (!vt) return;
    clear();
    const to = e.activation && e.activation.entry ? e.activation.entry.url : tapped ? tapped.href : "";
    const m = kind(location.href, to);
    const p = m && parts(m.key);
    if (!p || (m.dir === "open" && !(tapped && tapped.dataset.move === m.key))) { vt.skipTransition(); return; }
    name(p.sheet, "vt-sheet");
    name(p.words, "vt-words");
    if (p.share && inView(p.share)) name(p.share, "vt-share");
  });

  addEventListener("pagereveal", (e) => {
    const vt = e.viewTransition;
    clear();
    if (home) fitMini();
    if (!vt) return;
    const act = window.navigation && window.navigation.activation;
    const from = act ? act.from && act.from.url : document.referrer;
    const m = kind(from || "", location.href);
    const p = m && parts(m.key);
    if (!p || !inView(p.sheet)) { vt.skipTransition(); return; }
    settle(p);
    name(p.sheet, "vt-sheet");
    name(p.words, "vt-words");
    name(p.share, "vt-share");
    d.classList.add("moved");
    d.setAttribute("data-move", m.dir);
    vt.finished.finally(() => { clear(); d.removeAttribute("data-move"); });
  });

  // a card's shared part, at its page's width (measured from .vt-probe), scaled to fit the card
  function fitMini() {
    const box = document.querySelector(".mini"), inner = box && box.querySelector(".mini-in");
    const probe = document.querySelector(".vt-probe [data-share]");
    if (!inner || !probe) return;
    const W = probe.getBoundingClientRect().width, room = box.getBoundingClientRect().width;
    if (!W || !room) return;
    const s = Math.min(1, room / W);
    inner.style.width = W + "px";
    inner.style.transform = s < 1 ? `scale(${s})` : "";
    box.style.height = inner.offsetHeight * s + "px";
  }
  if (home) {
    window.fitMini = fitMini;
    let queued = 0;
    addEventListener("resize", () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; fitMini(); }); });
    if (document.fonts) document.fonts.ready.then(fitMini);
    addEventListener("DOMContentLoaded", fitMini);
  }
})();
