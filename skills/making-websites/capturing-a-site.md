# Capturing a site with study.js
*Part of [making websites](SKILL.md), step 2.*

```bash
node making-websites/study.js <url> <out-folder>
```
**What it saves:** the first screen and whole page on desktop and phone, light and dark, a video of a slow scroll, and `look-desktop.json` and `look-phone.json`: the fonts, type sizes, colours, widths, corner radii, its CSS tokens, how it moves (view transitions, scroll animations, which animation library) and its own pages. Run it from your skills folder, with Playwright installed (`npm i playwright` and `npx playwright install chromium`, if your machine doesn't have it). It takes about a minute and a half. Capture a second page too if the site's inner pages matter (a product page, the booking flow).

**Look at what came out:**
- A site drawn all in WebGL gave a grey loading screen and no styles.
- A site that wants a log-in gave its layout behind the log-in box. That was still enough to read the structure.
- Two whole-page PNGs came to about 10 MB each; as JPEGs the capture went from 25 MB to 9 MB.

**Where it goes:** the site's repo under `design/exemplar/`, left out of what it publishes (check the host only serves the build folder, or add the folder to its ignore file), or any folder a later agent can reach while there's no repo. The site's notes get the address, why it was picked, the owner's words about it, and where the capture is.
