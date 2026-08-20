import { run, React } from 'uebersicht'

// Persistent timer state
let timer = {
  running: false,
  startedAt: null,
  pausedAt: 0,
  duration: 25 * 60,
  notified: false,
  sessionType: 'work', // 'work', 'shortBreak', 'longBreak'
  sessionsCompleted: 0,
  todayStats: { sessions: 0, focusTime: 0, date: null },
  lastNotedSession: 0, // Track which session was last saved to Apple Notes
  // Focus tracking
  distractionCount: 0,
  isDistracted: false,
  lastDistractionAlert: 0,
  currentApp: ''
};

// Configuration defaults
const defaults = {
  color: "white",
  glowColor: "white",
  workMinutes: 25,
  workSeconds: 0,
  shortBreakMinutes: 5,
  shortBreakSeconds: 0,
  longBreakMinutes: 15,
  longBreakSeconds: 0,
  sessionsBeforeLongBreak: 4,
  position: "top right",
  size: 200,
  showSeconds: true,
  enableDND: true,
  showSessionCount: true,
  enableGlow: true,
  enableGlowPulse: true,
  enableUrgencyColors: true,
  enableAppleNotes: true,
  appleNotesFolder: "Pomodoro Stats",
  // Focus tracking
  focusTracking: {
    enabled: true,
    distractingApps: ["Discord", "Slack", "Messages", "Mail", "Twitter"],
    distractingSites: ["twitter.com", "x.com", "youtube.com", "reddit.com", "facebook.com", "instagram.com", "tiktok.com", "netflix.com", "twitch.tv"],
    alertCooldown: 30, // seconds between alerts for same distraction
    showDistractionCount: true
  }
};

// Position presets
const positions = {
  "top left": { top: "20px", left: "20px" },
  "top right": { top: "20px", right: "20px" },
  "middle left": { top: "50%", left: "20px", transform: "translateY(-50%)" },
  "middle right": { top: "50%", right: "20px", transform: "translateY(-50%)" },
  "bottom left": { bottom: "20px", left: "20px" },
  "bottom right": { bottom: "20px", right: "20px" },
  "center top": { top: "20px", left: "50%", transform: "translateX(-50%)" },
  "center middle": { top: "50%", left: "50%", transform: "translate(-50%, -50%)" },
  "center bottom": { bottom: "20px", left: "50%", transform: "translateX(-50%)" }
};

// Format time (with or without seconds)
const formatTime = (secs, showSeconds = true) => {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  if (showSeconds) {
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}`;
};

// Get today's date string
const getTodayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Notify on completion
// Play the sound directly rather than attaching it to the notification.
// A notification and its sound are suppressed while a macOS Focus mode is
// active, and enableDND turns Focus on during work sessions - which silences
// the very alert that marks the end of the session.
const notify = (message, sound = "Glass") => {
  run(`afplay /System/Library/Sounds/${sound}.aiff >/dev/null 2>&1 &`);
  run(`osascript -e 'display notification "${message}" with title "Pomodoro"'`);
};

// Toggle Do Not Disturb
const setDND = (enabled) => {
  if (enabled) {
    run(`shortcuts run "Turn On Focus" 2>/dev/null || osascript -e 'do shell script "defaults write com.apple.controlcenter DoNotDisturb -bool true && killall ControlCenter"' 2>/dev/null`);
  } else {
    run(`shortcuts run "Turn Off Focus" 2>/dev/null || osascript -e 'do shell script "defaults write com.apple.controlcenter DoNotDisturb -bool false && killall ControlCenter"' 2>/dev/null`);
  }
};

// Check current frontmost application
const checkCurrentApp = async () => {
  try {
    const app = await run(`osascript -e 'tell application "System Events" to get name of first application process whose frontmost is true' 2>/dev/null`);
    return app.trim();
  } catch (e) {
    return '';
  }
};

// Get current browser URL (supports Safari, Chrome, Arc, Edge, Brave)
const getBrowserURL = async (appName) => {
  const app = appName.toLowerCase();
  let script = '';
  
  if (app.includes('safari')) {
    script = `osascript -e 'tell application "Safari" to get URL of current tab of front window' 2>/dev/null`;
  } else if (app.includes('chrome')) {
    script = `osascript -e 'tell application "Google Chrome" to get URL of active tab of front window' 2>/dev/null`;
  } else if (app.includes('arc')) {
    script = `osascript -e 'tell application "Arc" to get URL of active tab of front window' 2>/dev/null`;
  } else if (app.includes('edge')) {
    script = `osascript -e 'tell application "Microsoft Edge" to get URL of active tab of front window' 2>/dev/null`;
  } else if (app.includes('brave')) {
    script = `osascript -e 'tell application "Brave Browser" to get URL of active tab of front window' 2>/dev/null`;
  } else if (app.includes('zen') || app.includes('firefox')) {
    // Firefox/Zen don't support AppleScript URLs well, check window title instead
    try {
      const title = await run(`osascript -e 'tell application "System Events" to get name of front window of (first process whose frontmost is true)' 2>/dev/null`);
      return title.trim(); // Return title to match against site names
    } catch (e) {
      return '';
    }
  }
  
  if (!script) return '';
  
  try {
    const url = await run(script);
    return url.trim();
  } catch (e) {
    return '';
  }
};

// Extract site name without TLD for title matching (e.g., "youtube.com" -> "youtube")
const getSiteVariants = (site) => {
  const variants = [site.toLowerCase()];
  // Remove common TLDs to get base name
  const withoutTLD = site.replace(/\.(com|org|net|io|tv|co|app|me|gg)$/i, '').toLowerCase();
  if (withoutTLD !== site.toLowerCase()) {
    variants.push(withoutTLD);
  }
  return variants;
};

// Check if URL or title matches distracting sites
const isURLDistracting = (url) => {
  if (!url || !config.focusTracking?.enabled) return false;
  const distractingSites = config.focusTracking?.distractingSites || [];
  const urlLower = url.toLowerCase();
  
  return distractingSites.some(site => {
    const variants = getSiteVariants(site);
    return variants.some(variant => urlLower.includes(variant));
  });
};

// Get display name for distraction (site name from URL or app name)
const getDistractionName = (url, appName) => {
  if (!url) return appName;
  const distractingSites = config.focusTracking?.distractingSites || [];
  const urlLower = url.toLowerCase();
  
  const matchedSite = distractingSites.find(site => {
    const variants = getSiteVariants(site);
    return variants.some(variant => urlLower.includes(variant));
  });
  return matchedSite || appName;
};

// Check if current app is distracting
const isAppDistracting = (appName) => {
  if (!config.focusTracking?.enabled) return false;
  const distractingApps = config.focusTracking?.distractingApps || defaults.focusTracking.distractingApps;
  return distractingApps.some(app => appName.toLowerCase().includes(app.toLowerCase()));
};

// Save daily stats to file
const saveStats = async () => {
  const stats = JSON.stringify(timer.todayStats);
  await run(`echo '${stats}' > ~/.pomodoro_stats 2>/dev/null`);
};

// Format focus time as hours and minutes
const formatFocusTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};

// Save stats to Apple Notes
const saveToAppleNotes = async (sessionNum, focusTime) => {
  if (!config.enableAppleNotes) return;
  
  const folder = config.appleNotesFolder || "Pomodoro Stats";
  const date = getTodayString();
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const focusFormatted = formatFocusTime(focusTime);
  
  const content = `Session ${sessionNum} completed at ${time}\\nTotal focus time today: ${focusFormatted}`;
  
  const script = `osascript -e '
try
  tell application "Notes"
    -- Check if folder exists, create if not
    if not (exists folder "${folder}") then
      make new folder with properties {name:"${folder}"}
    end if
    
    -- Check if note for today exists
    set noteTitle to "Pomodoro ${date}"
    set noteCount to count of (notes of folder "${folder}" whose name is noteTitle)
    
    if noteCount > 0 then
      -- Append to existing note
      set todayNote to (first note of folder "${folder}" whose name is noteTitle)
      set existingContent to body of todayNote
      set body of todayNote to existingContent & "<br><br>" & "${content}"
    else
      -- Create new note for today
      set noteBody to "<h1>Pomodoro Sessions - ${date}</h1><br><br>${content}"
      make new note at folder "${folder}" with properties {name:noteTitle, body:noteBody}
    end if
  end tell
  return "Saved to Apple Notes"
on error errMsg
  return "Error: " & errMsg
end try
'`;
  
  try {
    const result = await run(script);
    console.log("Apple Notes:", result);
  } catch (e) {
    console.error("Apple Notes error:", e);
  }
};

// Load daily stats
const loadStats = async () => {
  try {
    const data = await run('cat ~/.pomodoro_stats 2>/dev/null');
    const stats = JSON.parse(data);
    if (stats.date === getTodayString()) {
      timer.todayStats = stats;
      timer.sessionsCompleted = stats.sessions;
    } else {
      // New day, reset stats
      timer.todayStats = { sessions: 0, focusTime: 0, date: getTodayString() };
    }
  } catch (e) {
    timer.todayStats = { sessions: 0, focusTime: 0, date: getTodayString() };
  }
};

// Load config
let config = { ...defaults };
let configLoaded = false;

const loadConfig = async () => {
  if (configLoaded) return;
  try {
    // Ubersicht runs commands from the widgets directory, so read the config
    // shipped next to this widget. The previous hardcoded path is kept as a
    // fallback so existing setups keep working.
    const data = await run(
      'cat orbital-pomodoro/config.json 2>/dev/null || cat ~/ubersicht-widgets/orbital-pomodoro/config.json 2>/dev/null'
    );
    const parsed = JSON.parse(data);
    config = { ...defaults, ...parsed };
    timer.duration = (config.workMinutes * 60) + (config.workSeconds || 0);
  } catch (e) {
    // Config not found or invalid, use defaults
  }
  configLoaded = true;
  await loadStats();
};

// Get duration for session type
const getDuration = (type) => {
  switch (type) {
    case 'shortBreak':
      return (config.shortBreakMinutes * 60) + (config.shortBreakSeconds || 0);
    case 'longBreak':
      return (config.longBreakMinutes * 60) + (config.longBreakSeconds || 0);
    default:
      return (config.workMinutes * 60) + (config.workSeconds || 0);
  }
};

// Get urgency color based on remaining time (no red - reserved for distractions)
const getUrgencyColor = (remaining, total, baseColor) => {
  if (!config.enableUrgencyColors) return baseColor;
  
  const percent = remaining / total;
  
  if (percent <= 0.1) {
    // Last 10% - orange (softer than red)
    return "#ffaa00";
  } else if (percent <= 0.25) {
    // Last 25% - yellow-orange
    return "#ffcc44";
  } else if (percent <= 0.5) {
    // Last 50% - soft yellow
    return "#ffdd77";
  }
  return baseColor;
};

// Get session label
const getSessionLabel = (type) => {
  switch (type) {
    case 'shortBreak': return 'break';
    case 'longBreak': return 'long break';
    default: return 'focus';
  }
};

// Command to trigger refresh cycles
export const command = "date +%s%N";

// Widget component
const Pomodoro = ({ output }) => {
  const [, forceUpdate] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);
  
  React.useEffect(() => {
    loadConfig().then(() => forceUpdate(n => n + 1));
  }, []);
  
  // Focus tracking - check current app and website on each refresh
  React.useEffect(() => {
    if (!timer.running || timer.sessionType !== 'work') {
      timer.isDistracted = false;
      return;
    }
    
    if (config.focusTracking?.enabled) {
      checkCurrentApp().then(async (appName) => {
        const wasDistracted = timer.isDistracted;
        let isDistracted = isAppDistracting(appName);
        let distractionSource = appName;
        
        // If not distracted by app, check if browser is showing distracting site
        if (!isDistracted) {
          const url = await getBrowserURL(appName);
          if (isURLDistracting(url)) {
            isDistracted = true;
            distractionSource = getDistractionName(url, appName);
          }
        }
        
        timer.currentApp = distractionSource;
        timer.isDistracted = isDistracted;
        
        // Count new distraction and alert
        if (timer.isDistracted && !wasDistracted) {
          const now = Date.now() / 1000;
          const cooldown = config.focusTracking?.alertCooldown || 30;
          
          if (now - timer.lastDistractionAlert > cooldown) {
            timer.distractionCount++;
            timer.lastDistractionAlert = now;
            notify(`Distraction detected: ${distractionSource}`, "Basso");
          }
        }
      });
    }
  }, [output]);
  
  // Drive the countdown from an internal 1 Hz interval rather than from
  // Ubersicht's refresh cycle. The refresh cycle spawned a shell process ten
  // times a second only to read the clock, which this widget already reads
  // through Date.now().
  React.useEffect(() => {
    const id = setInterval(() => forceUpdate(n => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Calculate elapsed time
  const getElapsed = () => {
    if (!timer.running || !timer.startedAt) {
      return timer.pausedAt;
    }
    return timer.pausedAt + (Date.now() - timer.startedAt) / 1000;
  };

  const elapsed = getElapsed();
  const remaining = Math.max(0, timer.duration - elapsed);
  const progress = Math.min(100, (elapsed / timer.duration) * 100);

  // Check for completion
  if (remaining <= 0 && timer.running && !timer.notified) {
    timer.running = false;
    timer.notified = true;
    timer.pausedAt = timer.duration;
    
    // Handle session completion
    if (timer.sessionType === 'work') {
      timer.sessionsCompleted++;
      timer.todayStats.sessions = timer.sessionsCompleted;
      timer.todayStats.focusTime += timer.duration;
      timer.todayStats.date = getTodayString();
      saveStats();
      
      // Only save to Apple Notes if we haven't already for this session
      if (timer.lastNotedSession < timer.sessionsCompleted) {
        timer.lastNotedSession = timer.sessionsCompleted;
        saveToAppleNotes(timer.sessionsCompleted, timer.todayStats.focusTime);
      }
      
      // Determine next break type
      if (timer.sessionsCompleted % config.sessionsBeforeLongBreak === 0) {
        timer.sessionType = 'longBreak';
        notify(`Great work! Time for a long break. Sessions today: ${timer.sessionsCompleted}`, "Purr");
      } else {
        timer.sessionType = 'shortBreak';
        notify(`Session complete! Take a short break. Sessions today: ${timer.sessionsCompleted}`, "Glass");
      }
    } else {
      // Break complete
      timer.sessionType = 'work';
      notify("Break over! Ready to focus?", "Pop");
    }
    
    // Turn off DND during breaks
    if (config.enableDND && timer.sessionType !== 'work') {
      setDND(false);
    }
    
    // Auto-setup next session
    timer.duration = getDuration(timer.sessionType);
    timer.pausedAt = 0;
    timer.notified = false;
  }

  // Toggle start/pause
  const toggle = () => {
    if (timer.running) {
      // Pause
      timer.pausedAt = getElapsed();
      timer.startedAt = null;
      timer.running = false;
      if (config.enableDND) setDND(false);
    } else {
      // Start
      timer.startedAt = Date.now();
      timer.running = true;
      timer.notified = false;
      // Reset distraction count for new work session
      if (timer.sessionType === 'work' && timer.pausedAt === 0) {
        timer.distractionCount = 0;
        timer.isDistracted = false;
      }
      if (config.enableDND && timer.sessionType === 'work') setDND(true);
    }
    forceUpdate(n => n + 1);
  };

  // Reset timer
  const reset = (e) => {
    e.stopPropagation();
    timer.running = false;
    timer.startedAt = null;
    timer.pausedAt = 0;
    timer.notified = false;
    if (config.enableDND) setDND(false);
    forceUpdate(n => n + 1);
  };

  // Skip to next session
  const skip = (e) => {
    e.stopPropagation();
    timer.running = false;
    timer.startedAt = null;
    timer.pausedAt = 0;
    timer.notified = false;
    
    // Cycle to next session type
    if (timer.sessionType === 'work') {
      timer.sessionType = 'shortBreak';
    } else {
      timer.sessionType = 'work';
    }
    timer.duration = getDuration(timer.sessionType);
    if (config.enableDND) setDND(false);
    forceUpdate(n => n + 1);
  };

  // Export stats to Apple Notes manually
  const exportStats = (e) => {
    e.stopPropagation();
    if (timer.todayStats.sessions > 0) {
      saveToAppleNotes(timer.todayStats.sessions, timer.todayStats.focusTime);
      notify("Stats exported to Apple Notes!", "Pop");
    }
    forceUpdate(n => n + 1);
  };

  // Styling
  const size = config.size;
  const strokeWidth = Math.max(2, Math.min(8, size / 20));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;
  const baseColor = config.color === "white" ? "#fff" : "#000";
  const distractionColor = "#ff4444"; // Red reserved for distractions
  const circleColor = timer.isDistracted ? distractionColor : 
                      (timer.running ? getUrgencyColor(remaining, timer.duration, baseColor) : baseColor);
  const pos = positions[config.position] || positions["top right"];
  const fontSize = Math.max(12, size / 6);
  
  // Glow effect - use custom glow color from config, red when distracted
  const glowEnabled = timer.running && config.enableGlow;
  const configGlowColor = config.glowColor === "white" ? "#fff" : 
                          config.glowColor === "black" ? "#000" : config.glowColor;
  const urgencyGlowColor = timer.isDistracted ? distractionColor :
                           (config.enableUrgencyColors ? 
                           getUrgencyColor(remaining, timer.duration, configGlowColor) : configGlowColor);
  const glowStyle = glowEnabled ? `0 0 ${size / 8}px ${urgencyGlowColor}` : 'none';
  
  // Pulse animation - subtle pulse while running, distraction pulse when off-task
  const isUrgent = timer.running && (remaining / timer.duration) <= 0.1;
  const shouldPulse = timer.running && config.enableGlowPulse;
  const pulseAnimation = timer.isDistracted ? "pulseDistracted 1s ease-in-out infinite" :
                         (isUrgent ? "pulseUrgent 2s ease-in-out infinite" : "pulseSubtle 3s ease-in-out infinite");

  // Focus score: a flat 5% penalty per counted distraction. This is a count,
  // not a share of time - a 3 second and a 40 minute distraction cost the same.
  const sessionFocusTime = timer.running ? getElapsed() : timer.pausedAt;
  const focusScore = timer.distractionCount === 0 ? 100 : 
    Math.max(0, Math.round(100 - (timer.distractionCount * 5))); // Lose 5% per distraction

  return (
    <div 
      style={{
        position: "fixed",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        cursor: "pointer",
        ...pos
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main timer container */}
      <div style={{
        width: size,
        height: size + (config.showSessionCount ? 30 : 0),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
      }} onClick={toggle}>
      {/* Session counter */}
      {config.showSessionCount && (
        <div style={{
          color: timer.isDistracted ? distractionColor : baseColor,
          fontSize: fontSize * 0.35,
          fontFamily: "SF Mono, Menlo, monospace",
          fontWeight: 300,
          opacity: 0.7,
          marginBottom: 4,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          transition: "color 0.3s ease"
        }}>
          {timer.isDistracted ? `⚠ ${timer.currentApp}` : getSessionLabel(timer.sessionType)} · {timer.sessionsCompleted} today
          {config.focusTracking?.showDistractionCount && timer.distractionCount > 0 && (
            <span style={{ opacity: 0.6 }}> · {timer.distractionCount} distraction{timer.distractionCount !== 1 ? 's' : ''}</span>
          )}
        </div>
      )}
      
      {/* Timer circle */}
      <div style={{
        width: size,
        height: size,
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "50%",
        boxShadow: glowStyle,
        transition: "box-shadow 0.3s ease",
        animation: shouldPulse ? pulseAnimation : "none"
      }}>
        <svg width={size} height={size} style={{ position: "absolute" }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={baseColor}
            strokeWidth={strokeWidth}
            opacity={0.15}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={circleColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            opacity={0.9}
            style={{ 
              transition: "stroke-dashoffset 0.1s linear, stroke 0.5s ease",
              filter: glowEnabled ? `drop-shadow(0 0 ${strokeWidth}px ${urgencyGlowColor})` : 'none'
            }}
          />
        </svg>
        
        {/* Time display */}
        <span style={{
          color: circleColor,
          fontSize,
          fontFamily: "SF Mono, Menlo, monospace",
          fontWeight: 200,
          letterSpacing: "0.05em",
          zIndex: 1,
          transition: "color 0.5s ease"
        }}>
          {formatTime(remaining, config.showSeconds)}
        </span>
      </div>
      
      </div>

      {/* Stats panel - appears on hover */}
      <div style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        overflow: "hidden",
        maxWidth: isHovered ? 200 : 0,
        opacity: isHovered ? 1 : 0,
        transition: "max-width 0.3s ease, opacity 0.3s ease",
        marginLeft: isHovered ? 8 : 0
      }}>
        {/* Vertical bar */}
        <div style={{
          width: 2,
          height: size * 0.6,
          backgroundColor: baseColor,
          opacity: 0.4,
          borderRadius: 1,
          marginRight: 12,
          flexShrink: 0
        }} />
        
        {/* Stats list */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          whiteSpace: "nowrap"
        }}>
          <div style={{
            color: baseColor,
            fontSize: fontSize * 0.38,
            fontFamily: "SF Mono, Menlo, monospace",
            fontWeight: 300,
            opacity: 0.9,
            letterSpacing: "0.05em"
          }}>
            <span style={{ opacity: 0.5 }}>FOCUS</span> {formatFocusTime(timer.todayStats.focusTime)}
          </div>
          <div style={{
            color: baseColor,
            fontSize: fontSize * 0.38,
            fontFamily: "SF Mono, Menlo, monospace",
            fontWeight: 300,
            opacity: 0.9,
            letterSpacing: "0.05em"
          }}>
            <span style={{ opacity: 0.5 }}>SESSIONS</span> {timer.sessionsCompleted}
          </div>
          <div style={{
            color: timer.distractionCount > 0 ? distractionColor : baseColor,
            fontSize: fontSize * 0.38,
            fontFamily: "SF Mono, Menlo, monospace",
            fontWeight: 300,
            opacity: 0.9,
            letterSpacing: "0.05em"
          }}>
            <span style={{ opacity: 0.5 }}>DISTRACTIONS</span> {timer.distractionCount}
          </div>
          <div style={{
            color: focusScore >= 80 ? "#4ade80" : focusScore >= 50 ? "#fbbf24" : distractionColor,
            fontSize: fontSize * 0.38,
            fontFamily: "SF Mono, Menlo, monospace",
            fontWeight: 300,
            opacity: 0.9,
            letterSpacing: "0.05em"
          }}>
            <span style={{ opacity: 0.5, color: baseColor }}>SCORE</span> {focusScore}%
          </div>
          
          {/* Controls */}
          <div style={{
            display: "flex",
            gap: 12,
            marginTop: 8,
            paddingTop: 8,
            borderTop: `1px solid ${baseColor}33`
          }}>
            {timer.pausedAt > 0 && (
              <span
                onClick={reset}
                style={{
                  color: baseColor,
                  fontSize: fontSize * 0.35,
                  fontFamily: "SF Mono, Menlo, monospace",
                  fontWeight: 300,
                  opacity: 0.6,
                  cursor: "pointer",
                  transition: "opacity 0.2s ease"
                }}
                onMouseEnter={(e) => e.target.style.opacity = 1}
                onMouseLeave={(e) => e.target.style.opacity = 0.6}
              >
                reset
              </span>
            )}
            <span
              onClick={skip}
              style={{
                color: baseColor,
                fontSize: fontSize * 0.35,
                fontFamily: "SF Mono, Menlo, monospace",
                fontWeight: 300,
                opacity: 0.6,
                cursor: "pointer",
                transition: "opacity 0.2s ease"
              }}
              onMouseEnter={(e) => e.target.style.opacity = 1}
              onMouseLeave={(e) => e.target.style.opacity = 0.6}
            >
              skip
            </span>
            {config.enableAppleNotes && timer.todayStats.sessions > 0 && (
              <span
                onClick={exportStats}
                style={{
                  color: baseColor,
                  fontSize: fontSize * 0.35,
                  fontFamily: "SF Mono, Menlo, monospace",
                  fontWeight: 300,
                  opacity: 0.6,
                  cursor: "pointer",
                  transition: "opacity 0.2s ease"
                }}
                onMouseEnter={(e) => e.target.style.opacity = 1}
                onMouseLeave={(e) => e.target.style.opacity = 0.6}
              >
                export
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const refreshFrequency = false;

export const className = `
  * { box-sizing: border-box; }
  
  @keyframes pulseSubtle {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.005); opacity: 0.97; }
  }
  
  @keyframes pulseUrgent {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.01); opacity: 0.92; }
  }
  
  @keyframes pulseDistracted {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.02); opacity: 0.9; }
  }
`;

export const render = ({ output }) => <Pomodoro output={output} />;
