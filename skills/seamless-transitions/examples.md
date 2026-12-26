# Six moves, and why each was right there
*What four live sites chose in Nov and Dec 2026, because of what, and when it stops working. Open it once your own site's moves are settled, to check yours against and to see how one like it was built. These are records, not templates.*

**Side by side:** the moves differ because the pages did. A shop's photo stayed a photo, so it glided. A card with little on it became its page, so its frame grew. Pages opening on the same coloured panel carried the panel. A move goes with the layout it joins: one of these homepages changed three times in seven weeks, and its moves had to change with it.

## A card into its page
*The code in [reference/](reference/).*
- **Chose:** the card's frame grows to the screen's edges as a plain sheet, over the first 0.3 s of 0.5 s, on `cubic-bezier(.2, 0, 0, 1)`. The card's words go in 0.12 s, the conversation or drawing on both pages glides across, and the page comes up on the sheet. Every other link changed plainly.
- **Because** each card was the start of its page, with one thing on both.
- **Stops working when** the card and page share nothing, or the page doesn't open on a plain ground.
- **In the code:** `vt-sheet` is the card on one page and a fixed, full-screen, empty `#vt-sheet` div on the other; `vt-words` is the card's words; `vt-share` is the part on both, marked `data-share`. The sheet's snapshots are hidden and its colour is drawn on the image pair, so no text is stretched. The new page is held hidden (`vt-hold`) until the sheet covers the screen, and `close` runs it all in reverse.

## A product's photo into its page
- **Chose:** only the photo's panel moves, from the card into the framed picture on the product page, in 0.6 s on `cubic-bezier(.2, .75, .15, 1)`. The rest cross-fades in 0.3 s and the top bar stays still.
- **Because** the photo is what a shopper is following, and it's still a photo when it lands in the frame waiting for it. The plain cross-fade passes here: white pages, the same bar, and a short fade.
- **Stops working when** the pages are full of words or colour, or the photo is a different picture on each page.

## A product's name into its heading
- **Chose:** the card grows into a sheet, the product's name glides into the page's heading, and the page's photo comes up on the sheet.
- **Because** the card's cut-out and the page's full-screen photo are different pictures, so the name was the thing on both.
- **A card for a bundle** led to three products. It became one link to a page of its own, with a card for each product on it.

## Sheet to sheet
- **Chose:** the homepage's coloured panel, showing the tapped link's drawing, glides and grows into the panel each page opens with.
- **Because** the panel was already on both pages.
- **Stops working when** the panel is scrolled off a phone's screen. The link that was tapped then turned into a plain sheet of the same colour and grew instead.

How it was built:
- **The panel is the transition's own box.** Both are named `vt-sheet`, and the image pair is painted with the panel's colour and pattern, a radius and `overflow: hidden`. The old snapshot fades in about 0.14 s and the new one comes in from 0.3 s, so the panel glides as a plain box. The landing panel must already be open: turn off any unroll or clip it has on arrival. Corners can round on the way and still read as the same object.
- **The rest goes in turn:** the old root out in about 0.16 s, the new root in from about 0.24 s, with `::view-transition` painted the page's colour between.
- **When the link stands in for the panel,** the page arriving decides how it ends: a `data-into` flag on its `<html>` fades the sheet's colour into the page when it lands in a row.
- **The drawing carries on instead of starting again.** Each drawing on the homepage has a hand-off point and each page's panel a matching skip (`data-hand`, `data-skip`, in ms). At `pageswap` the old panel's animations are all set to the hand-off (`el.getAnimations({ subtree: true })`, each `currentTime = ms`), and at `pagereveal` the new panel's drawing is started and set to its skip. The CSS timings don't change, and a play-again button still plays from nothing, since adding the class again makes fresh animations.

## Every link on a site
- **Chose:** a quiet move on every link, 0.3 s: the old page clears, plain background, the new page comes up, the logo stays. Where two pages share something, what's tapped becomes the next page in 0.5 s: a row fills with the landing colour and grows into the page's picture.
- **Because** the owner wanted the whole site to feel like one piece. Pages sliding sideways lost out, because an iPhone's own swipe back already slides.
- **Stops working when** the picture is below the fold, as it was on most pages on a normal iPhone. There, what's tapped **fills the screen with its colour and then clears** to the page. An empty fixed box taller than the screen is added on arrival and named as the sheet, the move's own box is painted the picture's colour, and it fades over the arriving page, whose words show at once.
- **One list says which pages pair up,** and a new page gets the quiet move with nothing added.

## One site into another
*Two domains, so it isn't a view transition.*
- **Chose:** the first site's pixels spread from the tap until the screen is solid in the second site's background colour (0.45 s), then the page changes. The second site's first frame is the same colour, and the same pixels clear off it (0.5 s).
- **Because** the join is a flat colour, nothing has to pass between the two. The page arriving knows where the visitor came from by `document.referrer`. The pixels were already how the first site's own pages changed.
- **What keeps it safe:** the colour lifts by itself about 6 s after closing if the page never changes, and the opening starts at most about 1 s after the first frame, so nobody is stuck behind it. Back, reload, new tabs and reduced motion stay plain.
