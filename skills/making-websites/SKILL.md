---
name: making-websites
description: "A process for making a website or redesigning one, step by step: talk it through with the owner first, then find a very good exemplar website and capture it (study.js), agree a direction in words, make a sample for the owner to react to, plan the pages and how they lead into each other, build, check and ship. Use at the start of any new site, redesign or new page type, for your own site or a client's."
---

# Making websites

The order to make a site in. Two things matter most and come early: **a conversation before anything else, then a very good exemplar website to build to**, which gives far better results than building from a description. Picking the direction comes before building. The rest is yours to change when a job shows a better way. "The owner" is whoever the site is for: the person you work for, or their client.

Use it with [seamless-transitions](../seamless-transitions/SKILL.md) (pages that move into each other) and [site-uplift](../site-uplift/SKILL.md) (a better look for a site that already works). For the craft itself, any good frontend design skill you have helps (Anthropic's frontend-design, Impeccable, Taste).

## The steps at a glance
1. **Talk it through** with the owner.
2. **Find an exemplar:** a very good real website to build to.
3. **Pick the direction** in words, then **make samples** until they pick one.
4. **Plan the pages.**
5. **Build** from the sample.
6. **Check** it once.
7. **Ship it.**

Each step stands alone, so a big site can be split across sessions: steps 1 to 3 in one session with the owner, the plan as a brief, the build in a fresh session. A single new page on a site that already has its look starts at step 4.

## 1. Talk it through
Before any search or code. Ask a few questions at a time, in plain text with numbered options where there are choices, and let them talk. If you work for someone who is making the site for a client, the feel and the facts are the client's, and the yes to a direction and a sample too, so settle whether your person answers for them or takes it to them.
- **Who it's for and what they should do:** who lands on it, what they want, how much they need to know before they'll act, and the one thing the site should get them to do. If people come for several things (a school's notices, dates and lunches), put them in order of how often and how urgently.
- **What it has to have:** the pages, and anything real behind them (a shop, a booking, a chat, a form), a service they already pay for that does the job, and who'll keep it up to date. Someone who doesn't code needs a way that suits them, picked before the build.
- **The feel, in their words,** and what the visitor should feel. One word isn't enough to build to: a sample can be "refined", as asked, and still feel "like a docs kind of website".
- **Sites they like or hate,** for any reason. A site they name is the first exemplar candidate.
- **The look it already has,** and whether they want to keep it: ask before planning a new one.
- **What they have:** words, photos, a logo, a brand note, an old site to keep the addresses of. Say early which pictures are missing.

The host, the tools and the code are usually yours to choose, so don't ask about them unless the owner cares. Write what they said, in their words, in the site's notes as you go.

## 2. Find an exemplar
One very good, real website that does what this site has to do, built to the standard you're aiming at. It's for both the look and how the site is laid out and works.

**How to judge one**
- **Does it do the same job,** and do it best? Match what the visitor is there to do (compare, book, browse, be convinced, look something up), not the trade. The best one may be in another field: a shop whose buyers configure a product may learn most from a carmaker.
- **What does it lean on that this site hasn't got?** Superb photos, hundreds of reviews, a team feeding it. Copied without it, that part is a big empty space, so decide now what takes its place, or pick another.
- **Has it got the feel from the talk,** including how it moves, or how little? If the best at the job hasn't got the feel, take the workings from it and the feel from somewhere else, and say which is for what.
- **Is it good on the screen these visitors will use?** Usually that's a phone.

**Where to look:** sites the owner named; the leaders in the field, here and abroad; the best at that job in any field; then, where the look is what sells it, the galleries (they collect showpieces, a poor bar for a site people look things up on): [Awwwards](https://www.awwwards.com), [Godly](https://godly.website), [SiteInspire](https://www.siteinspire.com), [Land-book](https://land-book.com), [Lapa Ninja](https://www.lapa.ninja) and [One Page Love](https://onepagelove.com).

**Who picks:** on a small job (a page, a section, a quick site) you do, and tell the owner which one you used and why. On a big site you may choose it too, as part of the direction they pick (step 3). Never pass your pick off as theirs.

**Capture it:** `node making-websites/study.js <url> <out-folder>` (from your skills folder) saves screenshots, a scroll video, and its fonts, sizes, colours and motion. What it misses, and where the capture goes: [capturing a site](capturing-a-site.md).

**Then write what to take and what to leave,** in the site's notes: say, its spacing and how sections open, but not its colours, if the site has a brand. Its words, photos, logo and code are its own, so the site gets its own (copyright law in most places).

## 3. Pick the direction, then make a sample
**In words first.** When the site could go more than one way, describe each in a few lines (the idea, what it shows, how it would look), mark your own pick, and ask which. Nothing is built until they pick, then build that one. Several get built side by side only when they ask to see them.

**Then a sample, because a yes to words isn't a yes to the page:** an owner can turn down a direction they picked, on seeing it. Keep it cheap enough to throw away.
- **Which part?** The one the site stands or falls on: the flow, if the hard part is choosing or booking; the first screen and a section or two, if it's the first impression; the thing looked up most, on a phone, if people come for answers. Not the whole site.
- **How finished?** Rough in what it does, finished in how it looks: dead links are fine, but a rough look gets judged as the look. A look that's meant to be scruffy still has to be plainly meant: rough in its materials, exact in its type, spacing and links. Plain HTML, CSS and JS opens anywhere.
- **Show it** in the site's own look if they're keeping that, with screenshots at the sizes visitors use, and a link they can open on a phone where you can (a branch preview, or the HTML file).

**Read their reaction in parts:** how it looks, how it works, what it says. Liking how it works but not how it looks keeps half a mockup. If they name a part, fix that. If they say how the whole page feels, polishing won't get there: change the idea.

**Once they pick a sample, it's the exemplar for this site's look,** and the outside site stays the bar for the craft. Save each sample where a later agent can open it (with the site's design files, as `sample-<name>.html`), the ones they moved past too, with why.

## 4. Plan the pages
- **Each page:** who it's for, the one thing it says, and what the visitor does there. Nothing said twice.
- **How much it says.** Someone choosing, or looking something up, needs every detail, easy to find and folded away if it crowds the choice. Someone wondering if this is for them needs one clear thing first, and the rest only if they go looking. Too much at once shows up as "it feels too busy". Loud and crowded can be the point, if people still find what they came for.
- **How alike the pages are.** Pages that do the same job share a layout, so people learn it once. Pages for different people or jobs can each have their own, in one theme.
- **How pages lead into each other:** mark which links are pairs, where the thing pressed becomes the next page, and which just change page. A little movement suits many sites ([seamless-transitions](../seamless-transitions/SKILL.md)); a site people dip into for a fact may want none.
- **What's real behind them:** forms, chat, checkout, booking, analytics, and where each one's data goes; other services' parts (players, tickets, bookings); and what changes on a date (a launch, a sold-out show, a past event).
- **The words,** in the site's own voice, cutting anything that reads as AI filler.
- **Old addresses** to keep with redirects, if it replaces a site.
- **What gets finished first:** whatever the rest has to fit. Usually that's the words and layout, since each change to them means redoing the picture. If the pictures already exist and they're the point, build round them.

For a build in a fresh session, the plan is the brief: the owner's words, the exemplar and the sample to read first, and what done looks like.

## 5. Build
- **Port the sample first,** then make it real and add pages in its look: it's what they said yes to, and redrawing it loses things nobody wrote down. Put its colours, type and motion in the site's shared CSS, so every page draws from one place.
- **A new design is one page per agent or session,** since the second new design in one go comes out weaker. Repeating a settled layout across many pages isn't new design.
- **The craft:** your frontend design and animation skills, and the motion kit in [site-uplift](../site-uplift/motion-kit.md). Take the craft from them; where their taste argues with the direction the owner picked, the direction wins.
- **The running rules:** push small working changes, keep keys in the host's secret settings and never in the code, never complete a test checkout without checking it uses a test payment key, and check what the host actually publishes.

## 6. Check it once
- **Beside the exemplar:** screenshot each page on desktop and phone, and in dark if the site has it, at the same sizes as the capture, and look at them side by side. Ask whether it's as good, not whether it matches. That tests the craft; only the owner's eye tests the direction.
- **The moves:** seamless-transitions' own checks.
- **On a phone:** tap targets, text size, nothing wider than the screen. Moves and video have each broken on a real iPhone after passing here, so say what hasn't been tried on one.
- **Speed:** the first screen shows fast on a phone connection; images sized and compressed. Measure with Lighthouse against the preview or live address: a cloud session may not run it on a local server, and PageSpeed's keyless quota is shared and often out (late 2026).
- **Then the owner's eye** on the preview, with screenshots sent.

## 7. Ship it
Push it live when it works, unless it waits for the owner's word. Check the live address answers, and bring the site's notes up to date: what's live, where the exemplar and samples are, and what's next.

---
Made by [AnIdeaLab](https://anidealab.com), from the process behind its own sites. More free skills: https://anidealab.com/skills
