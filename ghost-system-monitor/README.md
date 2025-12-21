# GHOST :: System Monitor

A cyberpunk-inspired system dashboard widget for [Übersicht](http://tracesof.net/uebersicht/).

![Ghost Screenshot](screenshot.png)

## ✨ Features

### Visual Design
- **Cyberpunk HUD Aesthetic** — Neon cyan and magenta accents with a dark terminal-like interface
- **Animated Elements** — Pulsing status indicators, scanline effects, and smooth progress bar animations
- **Glowing Borders** — Subtle breathing glow effect on the container
- **Staggered Fade-in** — Each section animates in sequence on load

### System Information
- **Hostname & OS** — Current user, macOS version with codename and architecture
- **Hardware Details** — Mac model, CPU, GPU information
- **Uptime Tracking** — Live system uptime display
- **Live Clock** — Real-time clock with seconds, updating every second

### Resource Monitoring
- **CPU Usage** — Real-time CPU utilization with animated progress bar (updates every 3s)
- **Memory Usage** — RAM consumption with used/total breakdown (updates every minute)
- **Disk Usage** — Storage space visualization for your main drive (updates every 5 min)
- **Battery Status** — Current charge level and charging state
- **CPU Temperature** — Live temperature reading (requires `osx-cpu-temp`)

### Process Tracking
- **Top 5 Processes** — Shows most CPU-intensive processes in real-time (updates every 5s)

### Network Information
- **WiFi SSID** — Current wireless network name
- **Local IP** — Your machine's IP address on the network
- **Gateway/Router IP** — Network gateway address
- **MAC Address** — Hardware network address

## 📦 Installation

1. Install [Übersicht](http://tracesof.net/uebersicht/)
2. Copy the `ghost-system-monitor` folder to `~/Library/Application Support/Übersicht/widgets/`
3. The widget should appear automatically

### Optional: CPU Temperature

To enable CPU temperature monitoring, install `osx-cpu-temp`:

```bash
brew install osx-cpu-temp
```

## ⚙️ Configuration

Edit the `config` object at the top of `fetch.jsx`:

```javascript
const config = {
    // Widget name - change this to whatever you want!
    name: "GHOST",
    
    // Accent colors - neon cyberpunk palette
    accentPrimary: "#00ffd5",    // Cyan neon
    accentSecondary: "#ff00a0",  // Magenta neon
    accentWarning: "#ffaa00",    // Amber
    accentDanger: "#ff3366",     // Red
    
    // Position on screen
    position: "right", // "left" or "right"
};
```

### Color Themes

**Default (Cyberpunk)**
- Primary: `#00ffd5` (Cyan)
- Secondary: `#ff00a0` (Magenta)

**Matrix**
- Primary: `#00ff00` (Green)
- Secondary: `#00cc00` (Dark Green)

**Sunset**
- Primary: `#ff6b35` (Orange)
- Secondary: `#f7c59f` (Peach)

**Ocean**
- Primary: `#00d9ff` (Sky Blue)
- Secondary: `#0077b6` (Deep Blue)

## 🔧 Update Frequencies

| Data | Interval |
|------|----------|
| Clock | 1 second |
| CPU Usage | 3 seconds |
| Top Processes | 5 seconds |
| System Info | 60 seconds |
| Disk Usage | 5 minutes |
| CPU Temperature | 10 seconds |

## 📁 File Structure

```
ghost-system-monitor/
├── fetch.jsx           # Main widget component
├── README.md           # This file
├── screenshot.png      # Preview image
└── scripts/
    ├── runOnce.sh         # Static system info (runs once)
    └── runEveryMinute.sh  # Dynamic info (uptime, battery, etc.)
```

## 🙏 Credits

Shell scripts adapted from [neofetch](https://github.com/dylanaraps/neofetch) by Dylan Araps.
