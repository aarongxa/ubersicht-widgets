# Übersicht Widget Collection

A curated set of desktop widgets for [Übersicht](http://tracesof.net/uebersicht/) — because your Mac desktop should do more than just sit there looking pretty.

These widgets are designed to keep you informed, focused, and productive without getting in your way. They live quietly on your desktop, ready when you need them.

---

## What's Inside

### 🍅 [Orbital Pomodoro](./orbital-pomodoro/)

A sleek circular timer that takes the Pomodoro Technique seriously so you don't have to micromanage yourself.

**The gist:** Click to start a 25-minute focus session. The ring fills up as time passes. When you get distracted (and it *knows* when you do), it turns red and judges you silently. After four sessions, you've earned a longer break.

**Highlights:**
- Detects when you wander off to Twitter, Discord, or wherever your attention goes
- Tracks your focus score — try to keep that 100%, you can do it
- Optionally turns on Do Not Disturb so you don't get pinged mid-flow
- Logs your sessions to Apple Notes if you're into that kind of accountability

### 👻 [Ghost System Monitor](./ghost-system-monitor/)

A cyberpunk-themed dashboard that tells you everything happening under the hood. Think of it as neofetch, but it lives on your desktop and looks cooler.

**The gist:** Glowing neon readouts for CPU, memory, disk, battery, temperature, and network info. The top 5 most CPU-hungry processes are right there so you know exactly what's making your fans spin up.

**Highlights:**
- Pulsing status indicators and scanline effects (very *Ghost in the Shell* vibes)
- Live clock that actually updates every second
- CPU temperature monitoring if you install `osx-cpu-temp`
- Multiple color themes: Cyberpunk, Matrix, Sunset, Ocean — pick your aesthetic

### 📋 [AppsLinksToDo](./AppsLinksToDo/)

Your productivity sidebar: launch apps, access bookmarks, check if your sites are up, and manage a quick todo list. All in one compact widget.

**The gist:** It's the stuff you reach for constantly, always visible. Click an app to launch it. Click a link to open it. Add a todo and actually get around to checking it off.

**Highlights:**
- Site status monitoring with green/red indicators — handy if you run servers
- Collapsible sections so you can hide what you don't need right now
- Todo list persists between restarts (stored in `~/.ubersicht-todo`)
- Fully configurable via a clean `config.json`

---

## Installation

1. **Install Übersicht** from [tracesof.net/uebersicht](http://tracesof.net/uebersicht/) (or `brew install --cask ubersicht`)

2. **Copy the widget folders** you want to:
   ```
   ~/Library/Application Support/Übersicht/widgets/
   ```

3. **Refresh Übersicht** (or just wait — it picks up new widgets automatically)

That's it. They should appear on your desktop.

### Quick Copy Script

There's a handy `copy2ubersicht.sh` script included that copies everything over for you:

```bash
./copy2ubersicht.sh
```

---

## Making Them Play Nice Together

These widgets were built with visual harmony in mind. Here are some tips for getting them to coexist peacefully:

### Suggested Layout

| Widget | Position | Why |
|--------|----------|-----|
| Orbital Pomodoro | `top left` | Small and unobtrusive, always visible |
| AppsLinksToDo | `middle-left` | Easy reach for apps and links |
| Ghost System Monitor | `right` | Dashboard-style info panel |

### Visual Consistency

All three widgets use similar font stacks (`SF Mono`, `Menlo`, monospace) so they look like they belong together. If you tweak fonts in one, consider doing the same in the others.

The Ghost monitor's neon cyan (`#00ffd5`) pairs nicely with the Pomodoro's white glow. Or go full cyberpunk and give Pomodoro a matching `glowColor`.

---

## Configuration

Each widget has its own config file (usually `config.json` or a `config` object in the JSX). Check the individual READMEs for all the options:

- [Orbital Pomodoro Configuration](./orbital-pomodoro/README.md#configuration)
- [Ghost System Monitor Configuration](./ghost-system-monitor/README.md#%EF%B8%8F-configuration)
- [AppsLinksToDo Configuration](./AppsLinksToDo/README.md#configuration)

---

## Data & Storage

These widgets store some state locally:

| Widget | Storage Location | What's Saved |
|--------|-----------------|--------------|
| Orbital Pomodoro | `~/.pomodoro_stats` | Daily session history |
| Orbital Pomodoro | Apple Notes | Session logs (optional) |
| AppsLinksToDo | `~/.ubersicht-todo` | Your todo items |

Nothing leaves your machine. No accounts, no sync, no telemetry.

---

## Requirements

- macOS (tested on recent versions, should work on anything Übersicht supports)
- [Übersicht](http://tracesof.net/uebersicht/)
- **Optional:** `osx-cpu-temp` for CPU temperature in Ghost (`brew install osx-cpu-temp`)

---

## Troubleshooting

**Widget not showing up?**
- Make sure the folder is directly inside `~/Library/Application Support/Übersicht/widgets/`
- Try refreshing widgets from the Übersicht menu bar icon

**Site status always red?**
- Some sites block curl requests or return non-standard status codes
- Check the `siteHealthCheck.defaultAcceptedStatusCodes` in AppsLinksToDo config

**Focus tracking not working?**
- Make sure the browser you're using is in the supported list
- For Firefox/Zen, detection is based on window titles (less reliable than URL matching)

**CPU temperature showing "N/A"?**
- Install osx-cpu-temp: `brew install osx-cpu-temp`

---

## Credits

- Shell scripts in Ghost System Monitor adapted from [neofetch](https://github.com/dylanaraps/neofetch) by Dylan Araps
- Built for [Übersicht](http://tracesof.net/uebersicht/) by Felix Hageloh

---

## License

Do what you want with these. Customize them, break them, make them your own. That's the point.


