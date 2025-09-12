# AppsLinksToDo - Übersicht Widget

A customizable macOS desktop widget for [Übersicht](http://tracesof.net/uebersicht/) that provides quick access to applications, websites, website health monitoring, and a note-taking interface.

## Features

### 🚀 Quick App Launcher
- Launch your favorite applications with one click
- Configurable app list with custom launch commands
- Clean, minimal interface with collapsible sections

### 🔗 Website Quick Links
- One-click access to your most-used websites
- Customizable link list
- Visual indicators for easy navigation

### 🌐 Website Health Monitoring
- Real-time monitoring of website availability
- Health status displayed as "X/Y websites healthy"
- Color-coded status: Green when all sites are up, Red when any site is down
- Checks websites every 5 seconds using curl
- Configurable status codes for different sites

### 📝 Notes & To-Do
- Built-in note-taking interface
- Auto-save to file system
- Apple Notes integration - saves notes to a "Macbook Notes" folder
- Date-organized notes with automatic daily note creation

## Installation

1. **Install Übersicht**: Download from [http://tracesof.net/uebersicht/](http://tracesof.net/uebersicht/)

2. **Copy Widget**: Use the provided script to install the widget:
   ```bash
   ./copy2ubersicht.sh
   ```
   
   Or manually copy the `AppsLinksToDo` folder to:
   ```
   ~/Library/Application Support/Übersicht/widgets/
   ```

3. **Refresh Übersicht**: The widget should appear on your desktop automatically.

## Configuration

### Adding/Removing Applications

Edit `AppsLinksToDo/apps.json`:
```json
[
  { "name": "Cursor", "command": "open -a \"Cursor\"" },
  { "name": "iTerm2", "command": "open -a iTerm" },
  { "name": "Your App", "command": "open -a \"Your App Name\"" }
]
```

### Adding/Removing Websites

Edit `AppsLinksToDo/sites.json`:
```json
[
  { "url": "https://google.com", "name": "Google" },
  { "url": "https://github.com", "name": "GitHub" },
  { "url": "https://your-site.com", "name": "Your Site" }
]
```

### Customizing Health Check Status Codes

Edit `AppsLinksToDo/site-config.json` to customize which HTTP status codes are considered "healthy":
```json
{
  "siteConfigurations": {
    "default": {
      "acceptedStatusCodes": ["200", "301", "302", "403", "405"]
    }
  }
}
```

**Supported Status Codes:**
- `200` - OK
- `301` - Moved Permanently (redirect)
- `302` - Found (redirect)
- `403` - Forbidden (site is up but blocks HEAD requests)
- `405` - Method Not Allowed (site is up but doesn't allow HEAD method)

## Widget Layout

The widget appears on the left side of your screen and includes:

1. **Apps Section** - Collapsible list of quick-launch applications
2. **Links Section** - Collapsible list of website shortcuts
3. **Health Status** - Real-time website health monitoring
4. **To-Do/Notes Section** - Text area for notes with save functionality

## Styling

The widget uses a modern, minimal design with:
- Semi-transparent background
- Futura font family
- Smooth hover animations
- Collapsible sections with arrow indicators
- Color-coded health status

## File Structure

```
AppsLinksToDo/
├── Links.jsx           # Main widget component
├── apps.json          # Application launcher configuration
├── sites.json         # Website links and health monitoring targets
└── site-config.json   # HTTP status code configuration
```

## Notes Integration

### File System
- Notes are automatically saved to `~/.todo_notes_content`
- Content persists between widget refreshes

### Apple Notes Integration
- Notes are saved to "Macbook Notes" folder in Apple Notes app
- Creates daily notes with format "To-Do YYYY-MM-DD"
- Appends new content to existing daily notes

## Troubleshooting

### Health Monitoring Issues
- Check that websites are accessible via curl: `curl -I --max-time 5 -s https://example.com`
- Verify `site-config.json` includes appropriate status codes for your sites
- Check browser console for debug logs

### Widget Not Refreshing
- Ensure Übersicht has proper permissions
- Try refreshing the widget manually in Übersicht
- Check that the refresh frequency (5 seconds) isn't being blocked

### Apple Notes Not Working
- Ensure Apple Notes app is installed and accessible
- Check that Übersicht has permissions to run AppleScript
- Verify the "Macbook Notes" folder exists in Apple Notes

## Technical Details

- **Refresh Rate**: 5 seconds
- **Position**: Left side of screen, vertically centered
- **Framework**: React with Übersicht
- **Health Checks**: Uses curl with 5-second timeout
- **Persistence**: File system + Apple Notes integration

## Contributing

Feel free to submit issues and enhancement requests! The widget is designed to be easily customizable through the JSON configuration files.

## License

This project is open source and available under the MIT License.
