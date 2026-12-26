#!/usr/bin/env python3
"""Read and send from any of your mailboxes, the way a mail app does (part of the mail-summary skill).

    python3 mail.py list  --mailbox you@example.com [--folder INBOX] [--count 20] [--search text]
    python3 mail.py read  --mailbox you@example.com [--folder INBOX] [--count 5]  [--search text]
    python3 mail.py send  --mailbox you@example.com --file email.md --to a@b.com [--cc ...] [--bcc ...]
                          --subject "..." [--from-name "..."]

The mailboxes and their servers are in mailboxes.json beside this script (or the file in MAILBOXES_FILE); each
mailbox's password comes from the environment variable its "password_env" names, or, inside GitHub Actions, from
MAIL_SECRETS (the workflow passes every secret as JSON). Never prints a password.

list and read never change anything (BODY.PEEK: mail stays unread). send sends plain text over SMTP, then saves a
copy in the mailbox's Sent folder over IMAP, marked read, since SMTP never does that itself (a mail app does it as
a second step). Only the save is ever retried, never the send: a retried send goes out twice. If the server already
saved one (Gmail does), it isn't added again. The email's body is the text after a line `<!-- email body -->` in
the file, or the whole file without its front matter. Plain Python 3.9+, no packages.
"""
import argparse
import email
import html
import imaplib
import json
import os
import re
import smtplib
import ssl
import sys
import time
from email.header import decode_header, make_header
from email.message import EmailMessage
from email.utils import formataddr, formatdate, make_msgid

HERE = os.path.dirname(os.path.abspath(__file__))


def config():
    with open(os.environ.get("MAILBOXES_FILE") or os.path.join(HERE, "mailboxes.json"), encoding="utf-8") as f:
        return json.load(f)


def secret(name):
    if os.environ.get(name):
        return os.environ[name]
    try:
        return json.loads(os.environ.get("MAIL_SECRETS") or "{}").get(name) or ""
    except ValueError:
        return ""


def box_settings(address, cfg=None):
    cfg = cfg or config()
    for b in cfg["mailboxes"]:
        if b["address"].lower() == address.lower():
            pw = secret(b["password_env"])
            if not pw:
                raise SystemExit(f"No password for {address}: set {b['password_env']} (a secret in GitHub, or an environment variable)")
            return {**b, "user": b.get("user") or b["address"], "password": pw,
                    "imap_port": b.get("imap_port", 993), "smtp_port": b.get("smtp_port", 465)}
    raise SystemExit(f"{address} isn't in mailboxes.json")


def dec(v):
    try:
        return str(make_header(decode_header(v or "")))
    except Exception:
        return v or ""


def text_of(m):
    """A message's readable text: the plain part, or the HTML part with its tags taken out."""
    plain, rich = None, None
    for part in (m.walk() if m.is_multipart() else [m]):
        if part.get_content_maintype() == "multipart" or (part.get("Content-Disposition") or "").startswith("attachment"):
            continue
        data = part.get_payload(decode=True)
        if data is None:
            continue
        s = data.decode(part.get_content_charset() or "utf-8", "replace")
        if part.get_content_type() == "text/plain" and plain is None:
            plain = s
        elif part.get_content_type() == "text/html" and rich is None:
            rich = s
    if plain is None and rich:
        plain = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"(?is)<(style|script).*?</\1>", "", rich)))
    return re.sub(r"[ \t]+\n", "\n", re.sub(r"\n{3,}", "\n\n", (plain or "").strip()))


def folders(box):
    out = []
    for f in box.list()[1] or []:
        m = re.match(r'\((?P<flags>[^)]*)\) (?:"[^"]*"|NIL) (?P<name>.+)$', f.decode(errors="replace"))
        if m:
            out.append((m["flags"], m["name"].strip().strip('"')))
    return out


def sent_folder(box):
    """The folder flagged \\Sent: Sent, INBOX.Sent, [Gmail]/Sent Mail, Sent Items..."""
    fs = folders(box)
    for flags, name in fs:
        if "\\Sent" in flags:
            return name
    for want in ("Sent", "INBOX.Sent", "Sent Items", "Sent Messages", "[Gmail]/Sent Mail"):
        if any(n == want for _, n in fs):
            return want
    return "Sent"


def login(b):
    box = imaplib.IMAP4_SSL(b["imap"], b["imap_port"], timeout=60)
    box.login(b["user"], b["password"])
    return box


def show(b, action, folder, count, search):
    box = login(b)
    print("Folders:", ", ".join(name for _, name in folders(box)))
    if box.select(f'"{folder}"', readonly=True)[0] != "OK":
        raise SystemExit(f"No folder {folder} in {b['address']}")
    ids = box.search(None, "ALL")[1][0].split()[::-1]
    print(f"{b['address']}: {len(ids)} messages in {folder}")
    shown, want = 0, (search or "").lower()
    for i in ids:
        if shown >= count:
            break
        part = "BODY.PEEK[]" if action == "read" else "BODY.PEEK[HEADER.FIELDS (DATE FROM TO SUBJECT)]"
        m = email.message_from_bytes(box.fetch(i, f"({part})")[1][0][1])
        frm, subj = dec(m.get("From")), dec(m.get("Subject"))
        if want and want not in (frm + " " + subj).lower():
            continue
        shown += 1
        print(f"\n--- {m.get('Date')} | {frm} | to {dec(m.get('To'))} | {subj}")
        if action == "read":
            print(text_of(m)[:6000])
    box.logout()


def send(b, file, to, cc, bcc, subject, from_name):
    text = open(file, encoding="utf-8").read()
    body = text.split("<!-- email body -->", 1)[1] if "<!-- email body -->" in text else re.sub(r"\A---\n.*?\n---\n", "", text, flags=re.S)
    body = body.strip() + "\n"
    split = lambda v: [a.strip() for a in (v or "").split(",") if a.strip()]
    to, cc, bcc = split(to), split(cc), split(bcc)
    if not to or not subject:
        raise SystemExit("send needs --to and --subject")
    m = EmailMessage()
    m["From"] = formataddr((from_name or "", b["address"]))
    m["To"] = ", ".join(to)
    if cc:
        m["Cc"] = ", ".join(cc)
    m["Subject"] = subject
    m["Date"] = formatdate(localtime=False)
    m["Message-ID"] = make_msgid(domain=b["address"].split("@")[1])
    m.set_content(body)
    if b["smtp_port"] == 465:
        s = smtplib.SMTP_SSL(b["smtp"], 465, timeout=60, context=ssl.create_default_context())
    else:
        s = smtplib.SMTP(b["smtp"], b["smtp_port"], timeout=60)
        s.starttls(context=ssl.create_default_context())
    s.login(b["user"], b["password"])
    s.send_message(m, to_addrs=to + cc + bcc)
    s.quit()
    print(f"Sent '{subject}' from {b['address']} to {', '.join(to + cc)}{' (bcc ' + ', '.join(bcc) + ')' if bcc else ''}, id {m['Message-ID']}")

    if bcc:  # the Sent copy keeps the Bcc line for the record; the email itself never carries it
        m["Bcc"] = ", ".join(bcc)
    err = None
    for attempt in range(4):
        try:
            box = login(b)
            folder = sent_folder(box)
            box.select(f'"{folder}"')
            if box.search(None, "HEADER", "Message-ID", m["Message-ID"])[1][0].split():
                print(f"Already in {folder} (the server saved it), not added again.")
            else:
                typ, d = box.append(f'"{folder}"', "(\\Seen)", imaplib.Time2Internaldate(time.time()), m.as_bytes())
                if typ != "OK":
                    raise RuntimeError(f"APPEND said {typ} {d}")
                print(f"Saved to {folder}, marked read.")
            box.logout()
            return
        except Exception as e:  # the email has gone; only the Sent copy is at stake
            err = e
            time.sleep(5 * (attempt + 1))
    print(f"The email went, but its copy couldn't be saved to Sent: {type(err).__name__}: {err}", file=sys.stderr)


if __name__ == "__main__":
    a = argparse.ArgumentParser(description="Read and send from any of your mailboxes.")
    a.add_argument("action", choices=["list", "read", "send"])
    a.add_argument("--mailbox", required=True)
    a.add_argument("--folder", default="INBOX")
    a.add_argument("--count", type=int, default=20)
    a.add_argument("--search", default="")
    a.add_argument("--file")
    a.add_argument("--to", default="")
    a.add_argument("--cc", default="")
    a.add_argument("--bcc", default="")
    a.add_argument("--subject", default="")
    a.add_argument("--from-name", default="")
    o = a.parse_args()
    b = box_settings(o.mailbox)
    if o.action == "send":
        if not o.file:
            raise SystemExit("send needs --file")
        send(b, o.file, o.to, o.cc, o.bcc, o.subject, o.from_name)
    else:
        show(b, o.action, o.folder, max(1, min(o.count, 100)), o.search)
