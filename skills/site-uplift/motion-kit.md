# The motion kit
*Part of [site uplift](SKILL.md). Open it once you know how much this page should move and how that should feel (step 4).*

Moves that have worked, in plain CSS and a small script. **How each is done carries over. How it looks and how long it takes is one homepage's**, and so are the class names. So choose what sets each move off, set the dials, then take only the moves with a job on your page. For one that isn't here, use an animation skill if you have one. Many give short timings and "never" rules on easing meant for an app's controls; on a page your own dials win.

## What sets it off
| It plays | Good for | Think again when |
|---|---|---|
| Once, as it comes into view | an order to read in | people scroll fast and meet blanks, or came for an answer |
| With the scroll, exactly | steps, progress, something being put together; it never plays without the reader | the words have to be readable at once |
| By itself, taking turns | several equal things sharing one place | what they need is hidden most of the time. Playing once, with a button to play it again, may do |
| When asked (a press, a hover) | detail, a demo, a reply to the hand | someone would miss it, or they're on a phone, which has no hover |

## The dials
```css
:root {
  --out: cubic-bezier(0.22, 1, 0.36, 1);  /* arriving: fast start, long soft landing */
  --io: cubic-bezier(0.65, 0, 0.35, 1);   /* changing in place */
  --pace: 1;       /* every move's length is multiplied by this */
  --beat: 90ms;    /* the gap between parts that arrive one after another */
}
```
Every move below reads these, and the values are that homepage's. To choose yours, think of how the place feels when you walk in, then play one headline and one button. What each setting feels like is judgement, so trust your eye over the numbers.
- **The curve is the character.** A long soft landing reads as calm. A shorter one, `cubic-bezier(0.2, 0, 0, 1)`, is brisk. One that overshoots and comes back, `cubic-bezier(0.34, 1.56, 0.64, 1)`, is playful. `linear` or `steps(6)` is mechanical.
- **`--pace` is how long people wait.** At 1, a headline takes about a second to land, which suits a page visited once and looked at. A page people use to get something done wants nearer 0.4. What leaves can go faster than what arrives, and an answer to a tap is short whatever the pace.
- **`--beat` is how much they notice the order.** Under about 40ms, parts arrive as one ripple; at 90ms you see each one land.
- **An overshoot needs room:** a line drawn to full width pokes out of its box (keep `--io` for those).

## Firm, however it feels
- **Build the page finished and still, then add motion under one class,** set in the head only when the visitor allows it. It's what people who get sick from motion see. If the script fails to load, take the class off again, or what it would have revealed stays hidden:
  ```html
  <script>if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("motion");</script>
  <script src="page.js" defer onerror="document.documentElement.classList.remove('motion')"></script>
  ```
- **Anything that takes turns or loops** has a pause button, holds while it's pointed at or tabbed to, and waits while it's off screen. Slow readers and keyboard users can't use it otherwise, and WCAG 2.2.2 asks for a way to pause anything that moves by itself for more than five seconds.
- **Animate transform, opacity and clip-path** (how browsers work, late 2026). Most other properties make the page lay itself out or repaint on every frame, and it stutters on a phone. A small exception on one short line can be worth it.
- **Hover moves go inside `@media (hover: hover)`,** so a phone never gets stuck half way through one.

## Things arrive as they come into view, once
The switch the other moves hang on: it adds `.in` to each `.watch`. Mark the last thing on the page `data-last`, and put `.watch` on the wrapper of anything clipped shut, or [they never fire](building-it.md#browser-traps-that-each-cost-a-fix).
```js
const arrive = (entries, io) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
const seen = new IntersectionObserver(arrive, { rootMargin: "0px 0px -12% 0px", threshold: 0.1 });
const seenLast = new IntersectionObserver(arrive, { threshold: 0.1 });
document.querySelectorAll(".watch").forEach((el) => (el.matches("[data-last]") ? seenLast : seen).observe(el));
```
**The first screen** waits for a class on `<body>` instead, added once the font is in (`document.fonts.ready`, raced with a 0.9 s timer), so type doesn't jump mid-rise. An opening holds back the words until it has played: on that homepage the font was in at 0.6 s, and the biggest text counted as shown at 2.1 to 2.3 s on a slow phone. If people come for an answer, let the first line be there at once.

## Type rises from behind a mask
*An order to read in, and an entrance. Think again when every section would do it.*
```html
<h2 class="rise watch"><span>What's on the bench</span></h2>
```
```css
.rise { display: block; overflow: hidden; padding-bottom: 0.14em; margin-bottom: -0.14em; }  /* room for the tails of y and g */
.rise > span { display: block; }
.motion .rise > span { transform: translateY(112%); transition: transform calc(1.05s * var(--pace)) var(--out); transition-delay: calc(var(--i, 0) * var(--beat)); }
.motion .rise.in > span { transform: none; }
```
Give each line its own `.rise` and a rising `--i`. A curve that overshoots, and capitals with macrons or accents (Ā, É) in tight type, need room at the top too: `padding-top: 0.2em; margin-top: -0.2em`.

## A line draws itself, a row fills, a panel unrolls
- **A hairline** opens a row quietly: a 1px `::before` across the top, from `scaleX(0)` to full width with its `transform-origin` at the left, on `--io`, about 1.2 s.
- **A row fills from the bottom** under the pointer, which says the whole row can be pressed (think again if it has links of its own): a dark `::before` behind the link, its `clip-path` going from `inset(100% 0 0 0)` to `inset(0)` in about 0.55 s, while the text changes colour a little faster.
- **A panel unrolls** the same way from the top, from `inset(0 0 100% 0)`, in about 1.25 s, with `.watch` on its wrapper. If it holds what people came for, leave it open.

## Things that take turns, timed by CSS
*Think again when people need to compare them, or need one more than the rest.*

The turn's length is a CSS animation on a thin bar. When it ends, the script moves to the next. So holding and pausing are one line of CSS, and the bar always shows the truth.
```css
.tab { position: relative; }
.tab-bar { position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: currentColor; transform: scaleX(0); transform-origin: 0 50%; }
.motion .tab.is-on .tab-bar { animation: bar var(--turn, 7.5s) linear forwards; }
.motion :is(.held, .paused, .away) .tab.is-on .tab-bar { animation-play-state: paused; }
@keyframes bar { to { transform: scaleX(1); } }
```
```js
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const hold = (i) => { stage.classList.add("held"); show(i); };   // show(i) moves .is-on to tab i and scene i, if it isn't there already
tabs.forEach((tab, i) => {
  tab.querySelector(".tab-bar").addEventListener("animationend", () => show((i + 1) % tabs.length));
  if (fine) tab.addEventListener("pointerenter", () => hold(i));
  tab.addEventListener("focus", () => hold(i));
  tab.addEventListener("blur", () => stage.classList.remove("held"));
});
if (fine) list.addEventListener("pointerleave", () => { if (!list.contains(document.activeElement)) stage.classList.remove("held"); });
new IntersectionObserver(([e]) => stage.classList.toggle("away", !e.isIntersecting), { threshold: 0.15 }).observe(stage);
```
The pause button toggles `paused`; show it only when motion is on. With motion off the bar never runs, so nothing takes turns, and pointing still swaps the scene. **`--turn` is reading time, not pace:** as long as a slow reader needs for the fullest scene.

## A scene's parts arrive a beat apart
*Tells something in order: the question, then the answer.*

Each part carries its own start time (`style="--at: .35s"`), and the animation restarts every time the scene gets its class back.
```css
.scene { opacity: 0; visibility: hidden; transition: opacity calc(0.22s * var(--pace)) linear, visibility 0s calc(0.22s * var(--pace)); }
.scene.is-on { opacity: 1; visibility: visible; transition: opacity calc(0.3s * var(--pace)) linear calc(0.2s * var(--pace)), visibility 0s calc(0.2s * var(--pace)); }
.motion .scene.is-on .part { animation: arrive calc(0.8s * var(--pace)) var(--out) both; animation-delay: calc(var(--at, 0s) * var(--pace)); }
@keyframes arrive { from { opacity: 0; transform: translateY(14px) scale(0.985); filter: blur(5px); } to { opacity: 1; transform: none; filter: blur(0); } }
```
The blur is the costly part: fine on a line or a small card, not on anything big. Two that hang on the same class:
- **Words one at a time** make a line sound spoken; past a sentence or two it's slower than reading. Split the text into inline-block spans in the script, number them in `--w`, and delay each by `var(--w) * 34ms`.
- **A line drawing inks in,** to show how something is put together. Give each path `pathLength="1"`, so one rule draws any shape: `stroke-dasharray: 1`, and `stroke-dashoffset` animated from 1 to 0 on `--io`.

## Moves that follow the scroll
*The reader sets the speed. Think again for words people need straight away: a dimmed paragraph is hard to skim.*

Work out how far through the screen a part is, from 0 to 1, and give the CSS that number. `--p` is 1 in the CSS, so the page is finished without the script.
```js
const clamp = (v) => Math.max(0, Math.min(1, v));
function frame() {
  const r = steps.getBoundingClientRect();   // starts with its top 80% of the way down the screen; done while it's still in view
  steps.style.setProperty("--p", clamp((innerHeight * 0.8 - r.top) / (r.height * 0.7 + innerHeight * 0.22)).toFixed(3));
}
let queued = false;
if (document.documentElement.classList.contains("motion")) {
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } }, { passive: true });
  frame();
}
```
```css
.steps { --p: 1; position: relative; }
.steps::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: currentColor; transform: scaleX(var(--p)); transform-origin: 0 50%; }
```
For a paragraph that darkens as it's read, set each word's opacity from the same number: `0.16 + 0.84 * clamp(p * (words.length + 4) - i)`. Starting above 0.16 is easier on people who read ahead.

## Small things
- **A button presses in:** `:active { transform: scale(0.97); }`, with a transition of about 0.25 s.
- **A link's underline slides away** under the pointer: a 1px background gradient whose size goes to 0.
- **A pattern brightens under the pointer:** two copies of it, the bright one masked to a circle (`mask-image: radial-gradient(260px circle at var(--mx) var(--my), #000, transparent)`), with `--mx` and `--my` set on `pointermove`.
- **A title gets heavier and wider** as it's picked: a transition on `font-weight` and `font-stretch`, with a variable font that has both. It moves the layout on every frame, so only on one short line with room beside it.
- **A live dot pings,** for something that really is live: a ring that scales out and fades. Give it a count (`2`) and it stays inside the five-second rule.
