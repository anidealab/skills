# Checking a move
*The scripts in [webkit/](webkit/), what each one is for, and what none of them can show. Each script's own first lines say how to run it.*

## By script
- **Playwright's Chromium runs the move.** For one quick look, tap and screenshot part way through. Emulate `reducedMotion: "reduce"` once to see the page just change.
- **To see a move properly, step it**: [step.cjs](webkit/step.cjs) taps, freezes the transition's animations and steps them through set times, keeping a frame of each, and [step-sheet.py](webkit/step-sheet.py) lays them out. Look at every frame for either page showing outside or through the moving parts. A 25 fps recording catches only a frame or two of a half-second move, and WebKit's screenshots leave out the arriving page's named parts, so frames looked wrong until they were stepped. It steps 0 to 500 ms unless you give it `TIMES`.
- **Use a normal iPhone's Safari size, 393 x 659,** as well as a taller one. Put the link at the bottom and at the middle of the screen: Playwright's tap scrolls a link into view by itself, so it showed a move six times in six that a phone skipped.
- **Timings and disturbances:** [move-log.cjs](webkit/move-log.cjs) logs a move's clocks frame by frame at iPhone size, there and back (`START`, `SCROLLY`, `BACK=1`), and can disturb it part way with a late layout shift. [frames.py](webkit/frames.py) lays a recording's frames out.
- **On a slow connection:** [slow-server.cjs](webkit/slow-server.cjs) serves a built site at mobile-data pace. [net-server.cjs](webkit/net-server.cjs) does it with latency, one shared link, compression and Vercel's cache headers (from `vercel.json` if there is one), and [tap-time.cjs](webkit/tap-time.cjs) times a first visit's tap to the first frame and to the page's photo (`PHOTO` says which). Measure before and after.

## Installing Safari's engine
Playwright's WebKit (Safari 26.6's engine in late 2026, with `pageswap`, `pagereveal`, the Navigation API and `rel="expect"`) installs in a minute or two. Give it a folder of its own if a Chromium is already installed elsewhere:
```bash
export PLAYWRIGHT_BROWSERS_PATH=./pw && npx -y playwright@<the installed version> install webkit && npx -y playwright@<the same> install-deps webkit
```

## What these can't show
- **Prerendering.** It doesn't happen on a local server, and Chrome turns it off while Playwright or DevTools is attached. Check it on the deployed site: start Chrome with only `--remote-debugging-port`, let a small page of your own add the speculation rule, note `localStorage`, open the link, and attach at the end to read it.
- **The browser's own memory of a page.** Playwright turns the back/forward cache off, so check back from a fresh load of the first page.
- **iOS's toolbar changing size.** Resizing the screen mid-move makes WebKit skip the transition, so it jumps to the end. Make sure nothing replays after a jump.
- **A real iPhone:** touch, the toolbar, the network, and motion restarting as the move ends. It needs a real one once.
