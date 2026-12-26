# Seamless page transitions: an agent skill

Makes a multi-page website move between pages like an app: a card grows into its page, a photo glides to its new place, or the page just changes quietly. It helps an agent work out which move each link should have, then build it. It uses the browser's own cross-document view transitions, so each page keeps its real address and there's no framework.

## Install
It's a standard agent skill folder (a `SKILL.md` with its files beside it).
- **Claude Code:** put this `seamless-transitions` folder in `.claude/skills/` in your project (or `~/.claude/skills/` for every project). Claude picks it up when you ask for page transitions, or say "use the seamless-transitions skill".
- **Claude.ai:** zip the folder and add it under Settings, Capabilities, Skills.
- **Any other agent:** point it at `SKILL.md` and tell it to follow it.

## What's in it
- `SKILL.md`: how to settle a site's moves, what holds whatever the move is, the parts, and watch-outs.
- `safari-and-phones.md`: what an iPhone does to a page move, and what fixed it.
- `checking.md`: how to watch a move frame by frame, and what a script can't show.
- `examples.md`: six moves from four live sites, and why each was right there. For after you've settled your own.
- `reference/`: working code for one of them, a card into its page: `head.html` (what goes in each page's head), `move.js` (the script; edit `PAGES` for your site) and `move.css` (the animation; set its length and curve at the top, and swap in your colour tokens).
- `webkit/`: the checking scripts, for Safari's engine and Chromium with Playwright.

---
Made by [AnIdeaLab](https://anidealab.com), from the moves on real sites. More free skills: https://anidealab.com/skills
