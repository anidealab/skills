# Safari and phones
*What an iPhone does to a page move, and what fixed it. Read before building. Found on a real iPhone, or measured in Safari's engine, in Nov and Dec 2026.*

## The old page shows round the edges
A shop's owner spotted it from a split second on their phone. For a move that covers the screen:
- **Make the sheet taller than the screen** (`top: -3rem; height: calc(100lvh + 9rem)`, not `inset: 0`). Safari's toolbar changes size as the page arrives, and for about 3 frames the old page showed below the sheet.
- **Drop the old page's snapshot once the sheet covers the screen** (`opacity: 0`, step-end).
- **Give both pages' root snapshots the page's colour as a background.** WebKit's can be see-through where a photo hasn't painted, so the old page ghosted through. Keep the sheet opaque until a little after the new page is under it.
- **A named top bar over a blurred one:** cutting the bar out uncovers what its blur hid. The page being left notes its bar's look in `sessionStorage`, and the page arriving paints the bar's place until the sheet covers it.

## Motion restarts as the move ends
On an iPhone, motion that's running when the transition ends plays again from the start (Playwright's WebKit doesn't show it). At `pagereveal`, add a class that holds the page's opening words where they start (with `transition: none`) and pause the landing part's animations. Take both off on the transition's `finished`, which also comes when it's skipped.

It shows more on a phone for another reason too: there's no pointing first, so anything a hover would have finished playing is still part way through at the tap.

## Nowhere to land
- **A landing place below the fold.** At 390 x 844 a tapped row grew nicely into the page's picture; at 393 x 659, Safari's real size on a normal iPhone, the picture was off screen and the move went plain.
- **The shared thing off screen at the tap.** One page's button sat 350 px below the picture that was meant to grow, so with the button mid-screen the move was skipped. The button now turns into the growing sheet itself.

## Back to something far down the page
The browser restores the scroll only after the move has had to start, so at `pagereveal` the card isn't on screen to be named. On one site, scrolling there first looked jumpy and was taken out, leaving a plain change. On a later one the move puts the scroll back itself before it plays, and lands where the page was left (stepped in Chromium). Try that first, and fall back to the plain change if it jumps.

## The first tap
Safari doesn't prerender, so a tap waits for the page (Safari 26 even says it supports speculation rules: test `'prerendering' in document` for Chrome). On a shop with big photos, in WebKit at mobile-data pace (150 ms, 200 KB/s), these took tap to first frame from 0.58 s to 0.24 s, and the photo from 2.4 s to 1.1 s:
- **Fetch the page's HTML on touch** (pages cacheable a minute), and make a tap that lands mid-fetch wait for that fetch.
- **Give versioned CSS and JS a year's immutable cache.** Revalidating them costs a round trip before every first frame.
- **Point `rel="expect"` just after the moving parts,** not at the foot of the page.
- **Link to final addresses.** A redirect on the way is slower and can lose the prerendering.
- **Serve phone-sized photos** (`srcset`). WebKit also fetches the `<img>` of a `<picture>` whose phone `<source>` wins, and photos in slides hidden on phones, so size those to pick their smallest copy.
- **Don't fetch the page's photo ahead on touch.** The page asks for it again while that fetch is still on its way, so it arrives later (1.5 s against 1.1 s).

## Older Safari
Without the Navigation API it gets the opening move but no move back. Leave it.
