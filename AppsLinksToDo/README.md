# AppsLinksToDo

A multi-purpose productivity widget for [Übersicht](http://tracesof.net/uebersicht/) featuring app launcher, quick links, site status monitoring, and a to-do list.

## Features

- **App Launcher** — Quick access to your favorite applications
- **Quick Links** — Clickable bookmarks to frequently visited sites
- **Site Status** — Real-time health monitoring for your sites
- **To-Do List** — Persistent task management with add/complete/delete
- **Collapsible Sections** — Click headers to fold/unfold sections
- **Smooth Animations** — Configurable transitions and hover effects

## Installation

1. Install [Übersicht](http://tracesof.net/uebersicht/)
2. Copy the `AppsLinksToDo` folder to `~/Library/Application Support/Übersicht/widgets/`
3. Refresh Übersicht widgets

## Configuration

Edit `config.json` to customize everything.

### Widget Settings

```json
"widget": {
  "position": "middle-left",
  "width": 300,
  "marginFromEdge": 20,
  "refreshFrequency": 5000,
  "debug": false
}
```

| Option | Type | Description |
|--------|------|-------------|
| `position` | string | "middle-left", "middle-right", "top-left", etc. |
| `width` | number | Widget width in pixels |
| `marginFromEdge` | number | Distance from screen edge |
| `refreshFrequency` | number | Refresh interval in milliseconds |

### Theme

```json
"theme": {
  "fontFamily": "'SF Mono', Menlo, monospace",
  "fontSize": 12,
  "headerFontSize": 14,
  "textColor": "rgba(255, 255, 255, 0.9)",
  "textColorHover": "#ffffff",
  "accentColor": "#4CAF50",
  "errorColor": "#F44336",
  "separatorColor": "rgba(255, 255, 255, 0.3)",
  "backgroundHover": "rgba(255, 255, 255, 0.2)",
  "inputBackground": "rgba(0, 0, 0, 0.3)"
}
```

### Animations

```json
"animations": {
  "enabled": true,
  "hoverTransition": { "duration": 0.3, "easing": "ease" },
  "sectionFold": { "enabled": true, "duration": 0.25, "easing": "ease-out" },
  "listStagger": { "enabled": true, "delay": 0.05, "initialDelay": 0.1 },
  "fadeIn": { "enabled": true, "duration": 0.4, "easing": "ease-out" },
  "hoverScale": { "enabled": true, "scale": 1.02 }
}
```

### Sections

Enable/disable and configure initial state:

```json
"sections": {
  "apps": { "enabled": true, "startFolded": false },
  "links": { "enabled": true, "startFolded": false },
  "siteStatus": { "enabled": true },
  "todo": { "enabled": true, "startFolded": false }
}
```

### Apps

Define applications to show in the launcher:

```json
"apps": [
  { "name": "Cursor", "command": "open -a \"Cursor\"" },
  { "name": "Ghostty", "command": "open -a Ghostty" },
  { "name": "Zen Browser", "command": "open -a Zen" }
]
```

- `name` — Display name
- `command` — Shell command to launch (typically `open -a "App Name"`)

### Sites (Quick Links + Status)

Define sites for both quick links and health monitoring:

```json
"sites": [
  { "url": "https://google.com", "name": "Google" },
  { "url": "https://github.com", "name": "GitHub" },
  { "url": "https://news.ycombinator.com", "name": "Hacker News" }
]
```

### Site Health Check

Configure status monitoring behavior:

```json
"siteHealthCheck": {
  "timeout": 5,
  "defaultAcceptedStatusCodes": ["200", "301", "302", "403", "405"],
  "siteOverrides": {}
}
```

| Option | Type | Description |
|--------|------|-------------|
| `timeout` | number | Request timeout in seconds |
| `defaultAcceptedStatusCodes` | array | HTTP codes considered "up" |
| `siteOverrides` | object | Per-site custom accepted codes |

Example override:
```json
"siteOverrides": {
  "https://example.com": ["200", "503"]
}
```

## Usage

### App Launcher
Click any app name to launch it.

### Quick Links
Click any site to open in default browser.

### Site Status
- 🟢 Green = Site is up (accepted status code)
- 🔴 Red = Site is down or unreachable
- Status refreshes based on `refreshFrequency`

### To-Do List
- Type in the input field and press **Enter** to add a task
- Click a task to mark it complete (strikethrough)
- Click **×** to delete a task
- Tasks persist in `~/.ubersicht-todo`

### Collapsible Sections
Click any section header (APPS, LINKS, TODO) to fold/unfold.

## File Structure

```
AppsLinksToDo/
├── Links.jsx      # Main widget component
├── config.json    # Configuration file
└── README.md      # This file
```

## Data Storage

- `~/.ubersicht-todo` — Persistent to-do list (JSON)

## Tips

- Use the same `fontFamily` as Orbital Pomodoro (`'SF Mono', Menlo, monospace`) for visual consistency
- Adjust `marginFromEdge` to align with other widgets
- Set `startFolded: true` on sections you don't need visible all the time


