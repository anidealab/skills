# Free skills for Claude and other AI agents

Seven free skills we made for our own AI agents at [AnIdeaLab](https://anidealab.com), for Claude Code, Codex, Cursor and any agent that reads a `SKILL.md`. Each is a folder of plain Markdown, some with a small script.

| Skill | What your agent can do with it |
|---|---|
| [task-note](skills/task-note/SKILL.md) | Keep one note per job, so a new chat carries on where the last one stopped. Paste the note's path and say "continue" |
| [mail-summary](skills/mail-summary/SKILL.md) | Send you one email a day about all your mailboxes, with what needs you at the top. Read and send from any of them |
| [page-fetch](skills/page-fetch/SKILL.md) | Open public web pages that block its own fetches, in the real Chrome or Edge on your computer |
| [fal](skills/fal/SKILL.md) | Make images, video, sound, voices and 3D with any model on fal.ai, on your own key, under a spending cap you set |
| [making-websites](skills/making-websites/SKILL.md) | Make a new website or redesign one, step by step, starting with a talk about what you want |
| [site-uplift](skills/site-uplift/SKILL.md) | Give a website a better look and feel, and keep what it says and what works |
| [seamless-transitions](skills/seamless-transitions/SKILL.md) | Make a website move between its pages like an app, with no framework |

Two more, for making films and music from code, are bigger and come from our site: [Agent-first studios](https://anidealab.com/skills/agent-studios).

## Install
**Any agent,** one line in your terminal. It asks which skills and which agents:

```
npx skills add AnIdeaLab/skills
```

One skill by itself:

```
npx skills add AnIdeaLab/skills --skill task-note
```

**Claude Code,** all seven as one plugin:

```
/plugin install anidealab-skills --marketplace AnIdeaLab/skills
```

**By hand:** copy a skill's folder from [skills/](skills/) into `.claude/skills/` in your project, or `~/.claude/skills/` for every project. In the Claude app, zip the folder and upload it in the skills settings.

Watch each one do its job, without the skill and then with it, at [anidealab.com/skills](https://anidealab.com/skills).

## Questions

### Are they free?
Yes, under the [MIT licence](LICENSE): use them, change them and share them. The fal skill runs on your own fal.ai account, which charges for what you make.

### Do they work with agents other than Claude?
Yes. A skill is a folder of plain Markdown with a short header, so any agent that can read files can follow it.

### How do I make Claude remember my projects between chats?
Start with [task-note](skills/task-note/SKILL.md) for one job. For all your projects, there's our free [second brain](https://github.com/AnIdeaLab/brain-kit), with nothing to install.

### Something's wrong with one. What do I do?
[Open an issue](https://github.com/AnIdeaLab/skills/issues), or email hello@anidealab.com.
