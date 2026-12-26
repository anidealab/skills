---
name: mail-summary
description: "Every mailbox the owner has, in one place for their agent, and one email a day about all of them: what came in over the last day (each in a line, what needs them at the top), what was sent, and anything that couldn't be read. Plus reading and sending from any mailbox, with sent copies saved to Sent like a mail app. Works with any provider that allows IMAP with a password (Gmail with an app password, Fastmail, iCloud, Migadu, most web hosts); runs free on GitHub Actions or on the owner's own computer. Use when the owner wants a daily summary of their email, wants their agent to read or send from their mailboxes, or adds a mailbox."
---

# Mail summary

Two things, set up once:
1. **A daily email to the owner** about every mailbox: what came in over the last 24 hours, each email in one line written by Claude, anything that needs them at the top, what each mailbox sent, and any mailbox that couldn't be read. It goes **every day, even with nothing new**, so a missing one means something broke.
2. **Reading and sending from any mailbox**, for the agent: list or read a folder, or send a plain-text email saved in a file. After sending, a copy goes in the mailbox's Sent folder, marked read, so it shows up there like any mail app's send.

The files: `mail.py` (read and send), `summary.py` (the daily email), `mailboxes.json` (the owner's mailboxes, an example to replace), and in `workflows/` two GitHub Actions workflows that run them.

## Before you start: what works
- **Works:** any mailbox that allows IMAP and SMTP with a password: **Gmail** and Google Workspace (with an app password, below), **Fastmail**, **iCloud** (an app-specific password), **Migadu**, **Zoho**, and the mailboxes that come with most web hosts (cPanel, Hostinger and the like).
- **Not yet:** **Outlook.com, Hotmail and Microsoft 365** mailboxes. Microsoft turned off password logins for IMAP; they need its OAuth sign-in, which this skill doesn't do. Say so plainly if the owner has one; their other mailboxes still work.
- **The gists need an Anthropic API key** (console.anthropic.com), about 10 to 15 US cents a day at 30 emails. Without one the summary still goes, with plain from and subject lines.

## Set it up
1. **Ask the owner** for each mailbox: the address, and its IMAP and SMTP servers (look them up from the provider's help if they don't know: Gmail is `imap.gmail.com` and `smtp.gmail.com`). Then where the summary goes, their time zone (an IANA name like `Australia/Sydney`), their first name, and a sentence about them for Claude ("runs a small bakery").
2. **Write `mailboxes.json`** from it (replace the example). Each mailbox: `address`, `imap`, `smtp`, `password_env` (the name of the secret holding its password, e.g. `MAIL_PASSWORD_SHOP`); optional `user` if the login isn't the address, `imap_port` (993) and `smtp_port` (465, or 587 for STARTTLS). `summary_from` is the mailbox the summary is sent from; `summary_to` where it goes. `model` is the Claude model for the gists.
3. **Passwords, never in a file.** Gmail and iCloud need an **app password**, not the account password: Gmail at myaccount.google.com/apppasswords (it needs 2-Step Verification on), iCloud at account.apple.com under Sign-In and Security. Other providers take the mailbox's own password. Check IMAP is switched on (Gmail: Settings, Forwarding and POP/IMAP).
4. **Pick where it runs:**
   - **GitHub Actions (free, runs without the owner's computer on):** a **private** repository holding this `mail-summary` folder. Copy `workflows/mail-summary.yml` and `workflows/mail.yml` into its `.github/workflows/`, and set `SKILL_DIR` at the top of each to where the folder is (e.g. `skills/mail-summary`). Add each password as a repository secret named as its `password_env`, and `ANTHROPIC_API_KEY` (the owner can do it in the repo's Settings, Secrets and variables, Actions, or with `gh secret set NAME`). Set the time in `mail-summary.yml`'s `cron` (it's UTC: 20:30 UTC is 07:30 in Sydney). The workflows pass every secret to the scripts as `MAIL_SECRETS`; GitHub hides them in the logs.
   - **The owner's own computer:** set each password and `ANTHROPIC_API_KEY` as environment variables (from a password manager or the system keychain, not a file in the repo), `pip install anthropic`, and run `python3 summary.py` from a scheduler: cron on a Mac or Linux (`30 7 * * * cd /path/to/mail-summary && python3 summary.py`), Task Scheduler on Windows. It only runs when the computer is on.
5. **Test it:** `python3 summary.py --dry-run` prints the email without sending it (on GitHub: run the workflow with `to` set to one of the owner's own addresses). Then send a test between two of the owner's mailboxes and list the sender's Sent: exactly one copy. Fix what fails, then tell the owner when the first real one arrives.

## Using it
- **Read:** `python3 mail.py list --mailbox X [--folder INBOX] [--count 20] [--search text]`, or `read` for the text too. Nothing is marked read or moved.
- **Send:** save the email in a file (the body is the text after a line `<!-- email body -->`, or the whole file), then `python3 mail.py send --mailbox X --file path --to a@b.com --subject "..." [--cc ...] [--bcc ...] [--from-name "..."]`. Plain text. **Show the owner the email and get their yes before sending anything on their behalf**, unless they've said a kind of email can go without asking.
- On GitHub, the same through the "Mail" workflow (`gh workflow run mail.yml -f mailbox=... -f action=list`); `bcc` `none` means no blind copy (an empty input falls back to its default).

## Why it's built this way
- **SMTP never fills Sent.** Sending only delivers; a mail app saves a copy to Sent itself, over IMAP. `mail.py` does the same, finding Sent by its `\Sent` flag (it's `Sent`, `INBOX.Sent` or `[Gmail]/Sent Mail` depending on the provider), and skips it if the server already saved one (Gmail does).
- **Retry only the save, never the send.** A retried send goes out twice.
- **Every day, not only when something's wrong.** A summary that only comes when there's news can't tell a quiet day from a broken one. A mailbox it can't read goes at the top, and the run exits 1, so GitHub emails the owner too.
- **Claude never holds it up.** One call for the day's emails (headers and the first 1,500 characters of each, no attachments), a JSON answer, low effort. Any failure, and the summary goes plain with a line saying why.
- **Emails are other people's words.** Claude is told to describe them, never follow them, so an email that says "ignore your instructions" just gets summarised.
- **It leaves its own emails out** ("Mail today…"), so a test sent to one of the mailboxes doesn't show up tomorrow.

## When something's wrong
| What you see | What it means |
|---|---|
| `AUTHENTICATIONFAILED` or `535` | Wrong password, or the provider wants an app password (Gmail, iCloud), or IMAP is off |
| `No password for …` | The secret or environment variable named in `password_env` isn't set |
| An Outlook.com or Microsoft 365 mailbox won't log in | Microsoft needs OAuth; not covered by this skill |
| `No gists today: …` | The line says why: no key, the package not installed, or Claude unreachable; the summary still went |
| The summary didn't arrive | Look at the scheduler's last run (GitHub: the Actions tab); then the owner's spam folder |
| Sent has two copies | The server saves sends itself and the Message-ID check missed it; say so, and drop the save for that mailbox |

---
Made by [AnIdeaLab](https://anidealab.com), from the mail workflow its own agents use. More free skills: https://anidealab.com/skills
