---
name: seamless-transitions
description: "How to make a website move between real pages like an app, using the browser's own cross-document view transitions, prerendering and real addresses: working out what each link's move should say and what carries from one page to the next, the parts and working code, what iPhones do to it, and how to check it. Use for any site where one page leads into another, a shop, a portfolio, a set of guides, a product site."
---

# Seamless page transitions

Real pages with their own addresses that move into each other like an app. Which links move, and how, is for each site to settle.

It rests on six moves across four live sites. **Settle your own first, then open [examples.md](examples.md)** to see what each of those chose and why, and how one was built that's like yours.

## Why real pages, not a single-page app
- **Each page has its own address,** so the back button, links in messages and emails, sharing and search all work, and a search engine sees every page in the HTML.
- **The browser does the move** (cross-document view transitions): no framework or router, and nothing to maintain. It's in Chrome and Edge (126 and up) and Safari (18.2 and up, iOS included), as of Nov 2026. Other browsers just open the page, which is fine, so nothing needs a fallback.
- **The catch:** the move can't start until the next page has loaded. Prerendering covers that in Chrome and Edge, and [Safari needs its own help](safari-and-phones.md#the-first-tap). If a site ever needs the move in every browser, the alternative is the site fetching and swapping pages itself, which is much more code.
- **Only within one origin** (the same protocol, host and port). Between two domains the first page can close to a flat colour and the second open from the same one: [how it was done](examples.md#one-site-into-another).

## Settle the move before any code
List the kinds of link the site has. For each, finish the sentence "tapping this does that, **because**", from these questions.

1. **What does the link mean?** A move tells people where they've gone. Growing out of a thing says "you're inside it now", which is true of a card and its page, and untrue of a footer link or the next article along. Say what the link means in words (into, along, back out, somewhere else), and only then what shows it.
2. **What's really on both pages?** Put the page being left beside the top of the page arriving, at a phone's size. A photo, a name, a drawing, a panel of colour or the logo can carry across. If one thing is on both and stays a thing, it can glide to its new place while the page changes round it. If what's tapped turns into the page's ground, its box can grow and the page come up on it. If nothing's shared, don't invent an object for the move's sake: use a quiet change, or none. Something the visitor would be glad of anyway, such as a line of their answers so far, can be added to both pages and then carry.
3. **What does the thing tapped promise?** It should land on what's behind it, not on itself again: a drawn door that opened onto a picture of another door felt wrong to the site's owner. And it should look like the same object all the way: a blue doorway that landed on a near-black sheet stopped being one thing, and was fixed by matching the two. So settle the colour before the thing travels. Either the two pages match, or what's tapped takes the landing colour first and then moves.
4. **What do all the other links do?** Changing plainly keeps the special moves special, and there's nothing to test. A quiet move on every link (the old page clears, the new one comes up, the logo stays) makes the site feel like one piece, at the cost of a moment on every tap and a script on every page. Look at how many pages a visitor goes through, and whether a plain change feels like a bump beside the moves you've made.
5. **How long, and how does it settle?** Whoever tapped is waiting. A big thing crossing the whole screen needs longer to follow than a small one; a move somebody makes twenty times in a visit should be shorter than one they make once. Ours ran from 0.3 s (quiet) to 0.6 s (a photo crossing the page), all slowing into place. Take the feel from the site's own motion if it has any, so one hand seems to have made both. The page's own entrance comes on top, so count from the tap to being able to read.
6. **Is there somewhere to land on a phone?** At Safari's real size on a normal iPhone (393 x 659), is the landing place on screen, and is the shared thing on screen when the link is tapped? If not, fill the screen with its colour and clear to the page, let the thing tapped stand in for the shared one, or go quiet.
7. **What does going back do?** Running it the other way says "you're back where you were". It has to work from the browser's back too, and go quiet when the thing it returns to is off screen or filtered out.

8. **Is it one of a row?** Next and previous, or the steps of a form, are "along", and people need to know which way they went and where they are. Pick what says it: a marker that moves along a row of steps, a small shift in the direction of travel, or a quiet change with the place written on the page. Someone going through many wants it very short, or plain, and it has to survive being tapped again mid-move. A full slide isn't built here, and an iPhone's own swipe back already slides the page, so if you want one, try the two together early.

**A move can't fix everything that feels disjointed.** If people get lost, lose what they typed, or can't tell how far along they are, that needs a progress row, answers that are still there on going back, or fewer pages. Sort that first. A long half-filled form may also do better as one page with steps than as several real ones.

**How you'd notice it going wrong:** you can read two pages' words at once; you can't say afterwards where the thing went; by the third tap you're watching the move, not the page. The bar is "natural", not "okay", which is what a first try got that faded the whole new page in over a growing box.

## What holds whatever the move is
- **Two pages' words showing through each other read as a smudge.** The browser's default fades one whole page into the other. Unless both are nearly empty, turn that off, and clear or cover the old page before the new one appears. People picked it up on two sites, once from a split second of it on an iPhone. It passed on a shop where both pages are mostly white and the fade is short, so look at the middle frame before you decide.
- **A moving part is a picture while it moves,** so scaled text blurs. Lay a shared part with words in it out at the same size on both pages, or lay the card's copy out at the page's size and shrink it with a transform (`.vt-probe` in the reference measures this). Draw a growing box with the transition's own image pair (a background, a hairline), not a snapshot of a page. If a photo's shape differs between the pages, `height: 100%; object-fit: cover` on both its snapshots crops it on the way, where the default leaves the two at different heights.
- **Hold still only what's identical.** A logo can stay. A top bar with one different button cross-fades into a smudge, so name the logo, not the bar.
- **What carried across lands finished, and nothing on the arriving page moves until the move has ended.** If a drawing or conversation starts again from nothing on landing, it reads as a glitch, and an iPhone restarts anything that's running as the move ends ([how to hold it](safari-and-phones.md#motion-restarts-as-the-move-ends)). A video or a live scene lands on its still and starts after.
- **Links stay links.** Modified clicks, new tabs, downloads, email, payment links and other sites are left alone, and a link to part of a page lands on that part.
- **Reduced motion means no move.** The opt-in sits inside `prefers-reduced-motion: no-preference`.

## The parts
In the head of every page that takes part, before anything that paints ([reference/head.html](reference/head.html)):
1. **The opt-in:** `@view-transition { navigation: auto; }`, inside the reduced-motion query. Both pages need it.
2. **`<link rel="expect" href="#id" blocking="render">`:** holds the first frame until the element with that id has been parsed, so the parts that move exist when the snapshot is taken. Point it at an element just after them, no further down. Where the thing could be far down a long list, leave this off, or every first visit waits for the whole list.
3. **Speculation rules** that prerender the page at the other end of a link when it's pointed at or touched (`"eagerness": "moderate"`), so the move never waits on the network. Chrome and Edge do this; Safari doesn't. Never prerender a page that does something by being opened (after paying, signing out).
4. **The script** ([reference/move.js](reference/move.js)), inline, so it's listening before the first frame:
   - **`pageswap`** fires on the page being left, with `e.viewTransition`. If this link has no move, call `skipTransition()`. Otherwise name the parts that move, with `style.viewTransitionName`, if they're on screen.
   - **`pagereveal`** fires on the page arriving. Give the matching parts the same names, mark which move it is on `<html>` (`data-move`) for the CSS, and clear the names when `viewTransition.finished` settles, which it also does after a skip.
   - **Which move it is:** on the page arriving, `navigation.activation.from.url` says where the visitor came from (`document.referrer` where there's no Navigation API). On the page being left, `e.activation.entry.url` says where they're going. Keep which pages pair up in one place (`PAGES` in the reference).
   - **A name must be unique at the moment of capture,** so name only the tapped card's parts, never every card's.
5. **The CSS** ([reference/move.css](reference/move.css)): what each named part does and when, stacked by `z-index` on the groups, in the site's own colour tokens.

**The reference is one move:** a card whose frame grows into a full-screen sheet, with every other link plain. Reuse its structure (naming, revealing, clearing, telling the moves apart). Its sheet, page list and selectors are one site's, and so are the length and curve set at the top of `move.css`. Other moves from the same parts:
- **A thing glides to its new place:** name only that thing, on both pages. The browser moves and resizes it by itself.
- **A quiet change:** don't skip; fade the old root out, then the new root in, with `::view-transition` painted the page's colour so it isn't the browser's white in between, and the logo named.
- **A panel both pages open with, or filling the screen and clearing:** [how each was built](examples.md).

## Watch-outs
**Before building, read [the lessons](LESSONS.md) and [Safari and phones](safari-and-phones.md)**: how to keep the old page from showing round the edges on an iPhone, what makes the first tap slow, and moves back into something far down the page. Then:
- **A name on something hidden** (`display: none`: a filter, a carousel, a tab) or off screen breaks the move. Name only what's visible, and on the way back read the filter from the address, so the card is there to go back into.
- **A page's own back link** calls `history.back()` when the page it came from is behind it, so it's the same move and the history stays clean. After a few "next" taps the list is no longer right behind it, so check, and otherwise open the list as an ordinary link.
- **Addresses with a query:** the reference gives them no move. A site whose links carry one (a filter, a search) needs that opened up: compare the path to decide which move it is, and keep the query to put the list back as it was.
- **A link can't hold another link.** A card that leads to several places either becomes one link, with the others moved onto the page it opens, or stays a plain box whose title and button the script treats as the card.
- **The page's own script may run before `pagereveal` or after it** (before when prerendered, and in WebKit). When the move changes something on the page, tell it both ways: an event, and a state it can read as it starts.
- **Long-cached CSS and JS** (a year, on many hosts): a changed file needs a new name or version, or returning visitors keep the old one mid-move.
- **Analytics:** a prerendered page runs its scripts before anyone sees it. Google's tag waits until the page is shown; a hand-made counter, or anything that saves or sends on load, must check `document.prerendering` and wait for `prerenderingchange`.

## Checking it
Step through each kind of move frame by frame, there and back, at a phone's size and a computer's, and once with reduced motion. **Playwright can show Chromium and Safari's engine, but not prerendering, touch or an iPhone's toolbar,** so a real iPhone still has to try it once. The scripts, what each one misses and how to install Safari's engine: [checking.md](checking.md).

---
Made by [AnIdeaLab](https://anidealab.com), from the moves on real sites. More free skills: https://anidealab.com/skills
