---
name: task-note
description: "Keep one note per job that always says where the job stands, what's next, what it's waiting on and where everything is, so a fresh chat on any AI can carry the job on from the note alone. Use when a job will outlive this chat, wait on someone, or be handed on; when the person pastes a task note's path and says 'continue'; and before you stop for any reason."
---

# The task note

A big job dies when its chat ends: the next chat doesn't know what was asked, what's done or where the files are. A task note fixes that. It's one plain Markdown file per job, kept up to date as the work goes, so it's always true. Any chat, on any AI, can read it and carry on.

Two rules make it work:
1. **The status is rewritten, never stacked.** The top of the note says what's true now. When that changes, you change those lines in place. Nobody should have to read down a pile of old "next steps" to find the real one.
2. **The record only grows.** What was asked, what was decided, what went wrong and what happened are added to, never rewritten.

## Where the notes live
One folder of the person's notes, one file per job: `tasks/<job-name>.md`. Use the folder they already have if there is one. Name the file after the job, in lower case with hyphens.

## Its shape
```
---
about: "<what the job is and where it stands, in a line or two>"
status: doing
holder: <who is working on it now: this chat, the person, or open>
due: <a date, if it has one>
updated: <today's date>
---
# <The job>

## The ask
## Where it stands
## Next
## Waiting on
## Where everything is
## Decisions
## Watch-outs
## The last messages
## Progress
```
`status` is one of `open`, `doing`, `waiting`, `done` or `dropped`.

| Part | What it holds | How it changes |
|---|---|---|
| **The ask** | What was asked, in the person's own words, with the date | Only grows: a later change goes under it, dated, in their words |
| **Where it stands** | First a line saying when and by whom. Then a few lines: what's now true, what's half done and in what state, what isn't done or hasn't been checked | Rewritten in place each time |
| **Next** | The steps left, in order, the one in hand marked, clear enough to start cold | Rewritten in place |
| **Waiting on** | What only the person can answer or do, one line each with your suggested answer; anything waiting on someone else or a timer | Rewritten in place; an answered line moves to Decisions |
| **Where everything is** | The files and folders, the repository and branch and whether it's pushed, links, and anything that lives somewhere else: a folder on a computer, a preview's address, something still running | Rewritten in place |
| **Decisions** | The person's, in their words with the date; your own calls, marked as yours | Only grows |
| **Watch-outs** | What was tried and didn't work, what's easy to get wrong, what not to redo | Only grows |
| **The last messages** | Only when a chat stops mid-conversation: the last few exchanges, word for word, so a reply like "yes, send it" still makes sense | Replaced each time; deleted once they're acted on |
| **Progress** | One dated line per stage or chat, saying who wrote it, newest last | Only grows, a line at the end |

Skip a part with nothing in it. The top four parts are the status, and they stay short: about a screen. When Progress passes about 20 lines, move the older ones, word for word, to a history file beside the note and say where they went.

Never pass a guess off as the person's words. Quote what they said; mark what you decided.

## When to update it
- **When the job starts,** if it will outlive this chat, wait on someone or be handed on: make the note, with the ask and the plan as Next. Put yourself as `holder` and save that first, so it's clear the job is taken.
- **When a stage, or a piece that works, is finished:** rewrite Where it stands and Next, and add one Progress line, saved together with the work.
- **When the person decides something or changes the ask:** their words go in then, not at the end.
- **When something starts waiting** on the person, someone else or a timer, or stops waiting.
- **Before you stop, whatever the reason:** the end of the chat, the chat getting long, a usage limit coming, the person leaving. Add The last messages if the talk is mid-way.
- **When it's done or dropped:** the status, a last Progress line, and anything learned that's worth keeping.
- **Not** after every reply or step. A job finished in one go needs no task note at all.

Each update also changes the top of the file: `status`, `holder`, `updated`, and `about` when where it stands has moved. When you update the note, tell the person its path, so they have it to paste.

## Starting from a task note
When the person pastes a note's path and says "continue" (`tasks/<job-name>.md continue`):
1. Read the whole note before anything else. Open what Where everything is points to, as far as you need it.
2. Check that the note is still true where that's cheap: the files exist, the branch is where it says.
3. Say back in a line or two where the job stands and what you're about to do, taken from Next.
4. Put yourself as `holder`, save, and start on the step marked as in hand.
5. If Waiting on has something only the person can answer and the next step needs it, ask that first, with your suggested answer.

Don't ask the person to explain the job again. If the note can't answer something it should, that's a gap in the note: ask, then write the answer in.

## One holder
Only one chat at a time rewrites the status. That's what stops two chats writing over each other.
- **The holder writes the status.** Only the chat named in `holder` rewrites the top four parts and Where everything is. To take a job, set `holder` to yourself and save that alone before you start. If someone else has just taken it, it's theirs.
- **Everyone else only adds.** A chat that isn't the holder adds one line at the end of Progress (or under The ask, if the person said it to them), and touches nothing else.
- **A second chat on the same job gets a piece, with a note of its own.** The holder lists the piece under Next with the other note's path; the second chat holds that note, and the holder folds the result in when the piece is done. Two chats never share one status.
- **Save at once.** Read the newest copy of the note right before you edit it, change only that file, and save it straight away. Never leave it edited and unsaved while you work.
- **A holder that's gone quiet:** if the holder is a chat and the note hasn't changed for two days, take it over and say so in Progress.

### If the notes are in git
Git is the only thing every chat shares, so use it as the lock:
- Pull right before you edit the note, commit only that file, and push at once.
- If the push is refused because someone else took the job first, it's theirs.
- If two edits clash: keep both sides' Progress lines, in time order. In the status the holder's text stands, and the other side's facts become a Progress line. Nothing either side wrote is dropped.

## An example
```
---
about: "Moving the shop's product photos to the new site. 140 of 320 are across; the rest wait on the supplier's files."
status: waiting
holder: open
updated: 3 March
---
# Move the product photos to the new site

## The ask
- 1 March, the owner: "Get all the product photos onto the new site, same names, and tell me which ones look bad."

## Where it stands
3 March, by the second chat. 140 of 320 photos are on the new site and checked by name. The other 180 aren't started: their files are missing from the shared folder. 12 of the 140 look soft; they're listed in `photos/soft.md`. Nothing has been checked on a phone.

## Next
1. (in hand) Upload the 180 once the files arrive.
2. Check ten pages on a phone.
3. Send the owner the list of soft photos.

## Waiting on
- The supplier, for the 180 missing files. Asked 2 March.
- The owner: re-shoot the 12 soft ones, or leave them? Suggested: leave them for now.

## Where everything is
- The photos: `photos/originals/`. The upload script: `photos/upload.py`.
- The list of soft photos: `photos/soft.md`.
- The new site's preview: the address in `site/README.md`.

## Decisions
- 1 March, the owner: "Same names." So no renaming, even where a name has a typo.
- Mine: uploaded in batches of 20, so a failed batch is cheap to redo.

## Watch-outs
- The upload script skips a file whose name has a space. Rename a copy; don't change the original.

## Progress
- 1 March, first chat: the note made, 60 uploaded.
- 2 March, first chat: 80 more; the supplier asked for the missing files.
- 3 March, second chat: the 140 checked by name, 12 soft ones listed.
```
A fresh chat given `tasks/move-product-photos.md continue` knows what was asked, what's true, what to do first and what it can't do yet, without anyone explaining.

---
Made by [AnIdeaLab](https://anidealab.com), from the task notes its own agents keep on every long job. More free skills: https://anidealab.com/skills
