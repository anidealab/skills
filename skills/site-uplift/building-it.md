# Building it, and going live
*Part of [site uplift](SKILL.md). Open it at step 5, and again when the new page goes live.*

## Where it sits
| | Suits | Needs |
|---|---|---|
| **A hidden address on the live site** (`/new`) | one page, or an owner who needs to open it on their phone with no login | a new template with its own stylesheet and script, sharing nothing with the old stylesheet, so nothing leaks either way. `noindex`, out of the sitemap, linked from nowhere, its canonical address the real page's. Its clicks counted under another name, so they don't muddy the real numbers |
| **A branch preview** | a whole site, or changes to shared files and redirects | a way for the owner to open it: Vercel's previews sit behind its login (late 2026). Never complete a checkout on one unless you've checked its payment key is a test one |
| **The platform's own copy,** on a hosted builder: an unpublished theme, a staging site, an unlinked copy of the page | a site with no repo | not tried here yet, so find out first what the copy shares with the live site |

## How it's built
- **Use the site's own build, data and tools,** so prices, dates and links are the real ones and there's nothing new to look after. Plain CSS and a small script do every move in the [motion kit](motion-kit.md), so one page is rarely worth a new library. It's different if the site has one already, or the direction needs what CSS can't do (3D, things you throw and drag).
- **Look early.** The first build is usually close, and the fixes are about fit: a headline that wraps to three lines and pushes the rest off the screen. One agent wrote a whole page first and ran out of room before looking at it.
- **A phone gets its own order.** It shows one thing at a time, so ask what a thumb needs to meet first. A showpiece can bury the question it was meant to answer. Whatever opened on hover is simply open, or opens with a tap.
- **Hold sizes steady.** If something opens and closes by itself, hold its container at its tallest (measure each part's `scrollHeight`, set a `min-height`), so nothing shifts under someone who's reading or about to tap.

## Browser traps that each cost a fix
- **An IntersectionObserver on something clipped shut never fires,** since it never shows as in view, so its drawing never plays. Watch its wrapper.
- **A reveal that waits until a part is above the bottom 12% of the screen never fires for the last thing on the page,** if it's shorter than that. Watch the last thing against the whole screen. (Code for both is in the [motion kit](motion-kit.md#things-arrive-as-they-come-into-view-once).)
- **A button that's a flex box drops the space before an inline part inside it** ("Order it,A$249"). Give it a small `gap`.
- **In a `background` shorthand with several layers, a colour anywhere but the last layer voids the whole line** (a styled `<select>` fell back to the browser's grey).
- **Shared styles that make a row's link fill the row catch ordinary links inside a row too.** Lists with links in them need rows of their own.
- **Rows that are each their own grid don't line up with each other** if a column is `auto`. Give that column a fixed width.
- **Labels over a line drawing need a halo:** in the SVG, `paint-order: stroke` with a thick stroke in the background's colour.

## Going live
- **Check each new page's head against the live page it replaces,** since a hidden page never needed one. One uplifted page had no schema, and its share images were still in the old look.
- Take off `noindex`, put it back in the sitemap, give its events their real names, and redirect the hidden address to the live one.
- **The rest of the site** follows from the planning step in [making-websites](../making-websites/SKILL.md), with the uplifted page as the sample. Type, colour, spacing and how things move carry over. Each page has its own job, so its layout and what leads on it are its own.
