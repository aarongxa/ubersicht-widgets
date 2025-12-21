# Orbital Pomodoro

A minimal, circular Pomodoro timer widget for [Übersicht](http://tracesof.net/uebersicht/) with focus tracking, distraction detection, and Apple Notes integration.

![Orbital Pomodoro Demo](feature-orbital-demo-gif.gif)

## Features

- **Orbital Timer** — Clean circular progress ring with time display
- **Focus Tracking** — Detects when you open distracting apps or websites
- **Distraction Alerts** — Ring turns red and shows warning when distracted
- **Focus Score** — Tracks your focus percentage per session
- **Apple Notes Integration** — Automatically logs completed sessions
- **Do Not Disturb** — Optionally enables macOS Focus mode during work sessions
- **Hover Stats Panel** — Shows detailed stats on mouseover

## Installation

1. Install [Übersicht](http://tracesof.net/uebersicht/)
2. Copy the `orbital-pomodoro` folder to `~/Library/Application Support/Übersicht/widgets/`
3. Refresh Übersicht widgets

## Usage

- **Click** the timer to start/pause
- **Hover** to reveal stats panel with reset, skip, and export controls
- Timer auto-advances through work → break → work cycles

## Configuration

Edit `config.json` to customize:

### Timer Settings

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `workMinutes` | number | 25 | Work session duration |
| `shortBreakMinutes` | number | 5 | Short break duration |
| `longBreakMinutes` | number | 15 | Long break duration |
| `sessionsBeforeLongBreak` | number | 4 | Work sessions before long break |

### Appearance

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `color` | string | "white" | Timer color ("white" or "black") |
| `glowColor` | string | "white" | Glow effect color |
| `size` | number | 125 | Timer diameter in pixels |
| `position` | string | "top left" | Widget position (see positions below) |
| `showSeconds` | boolean | true | Show seconds in time display |
| `showSessionCount` | boolean | false | Show "focus · X today" header |

### Position Options

- `"top left"`, `"top right"`
- `"middle left"`, `"middle right"`
- `"bottom left"`, `"bottom right"`
- `"center top"`, `"center middle"`, `"center bottom"`

### Effects

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enableGlow` | boolean | true | Enable glow effect around ring |
| `enableGlowPulse` | boolean | true | Enable subtle pulse animation |
| `enableUrgencyColors` | boolean | true | Change color as time runs low |
| `enableDND` | boolean | true | Enable Do Not Disturb during focus |

### Focus Tracking

```json
"focusTracking": {
  "enabled": true,
  "distractingApps": ["Discord", "Slack", "Messages", "Mail", "Twitter"],
  "distractingSites": ["twitter.com", "x.com", "youtube.com", "reddit.com"],
  "alertCooldown": 30,
  "showDistractionCount": true
}
```

| Option | Type | Description |
|--------|------|-------------|
| `enabled` | boolean | Enable/disable focus tracking |
| `distractingApps` | array | Apps that trigger distraction alert |
| `distractingSites` | array | Websites that trigger distraction alert |
| `alertCooldown` | number | Seconds between repeat alerts |
| `showDistractionCount` | boolean | Show distraction count in stats |

### Supported Browsers for Site Detection

| Browser | Detection Method |
|---------|-----------------|
| Safari | Full URL detection |
| Chrome | Full URL detection |
| Arc | Full URL detection |
| Edge | Full URL detection |
| Brave | Full URL detection |
| Firefox | Window title matching |
| Zen | Window title matching |

### Apple Notes

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `enableAppleNotes` | boolean | true | Auto-save sessions to Notes |
| `appleNotesFolder` | string | "Pomodoro Stats" | Notes folder name |

## Stats Panel (Hover)

When you hover over the timer, a panel slides out showing:

- **FOCUS** — Total focus time today
- **SESSIONS** — Completed pomodoros today
- **DISTRACTIONS** — Count for current session
- **SCORE** — Focus percentage (100% - 5% per distraction)

Controls:
- **reset** — Reset current timer
- **skip** — Skip to next session type
- **export** — Manually save stats to Apple Notes

## File Structure

```
orbital-pomodoro/
├── Pomodoro.widget.jsx  # Main widget component
├── config.json          # Configuration file
└── README.md            # This file
```

## Data Storage

- `~/.pomodoro_stats` — Daily session stats (JSON)
- Apple Notes → "Pomodoro Stats" folder — Session logs


