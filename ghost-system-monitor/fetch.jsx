import { run } from "uebersicht";

// ═══════════════════════════════════════════════════════════════════════════════
// System Monitor Widget
// A cyberpunk-inspired system dashboard for Übersicht
// ═══════════════════════════════════════════════════════════════════════════════

const config = {
    // Widget name - change this to whatever you want!
    name: "GHOST",
    
    // Accent colors - neon cyberpunk palette
    accentPrimary: "#00ffd5",    // Cyan neon
    accentSecondary: "#ff00a0",  // Magenta neon
    accentWarning: "#ffaa00",    // Amber
    accentDanger: "#ff3366",     // Red
    textPrimary: "#e0e0e0",
    textDim: "#707080",
    bgDark: "rgba(10, 12, 18, 0.85)",
    bgCard: "rgba(20, 25, 35, 0.6)",
    
    // Position
    position: "right", // "left" or "right"
};

// CSS Styles with animations and cyberpunk aesthetics
export const className = `
    position: fixed;
    top: 50%;
    ${config.position}: 24px;
    transform: translateY(-50%);
    width: 320px;
    font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
    font-size: 11px;
    color: ${config.textPrimary};
    z-index: 1000;

    * {
        box-sizing: border-box;
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }

    @keyframes scanline {
        0% { transform: translateY(-100%); }
        100% { transform: translateY(100%); }
    }

    @keyframes glow {
        0%, 100% { 
            box-shadow: 0 0 5px ${config.accentPrimary}40,
                        0 0 10px ${config.accentPrimary}20,
                        inset 0 0 20px ${config.accentPrimary}05;
        }
        50% { 
            box-shadow: 0 0 10px ${config.accentPrimary}60,
                        0 0 20px ${config.accentPrimary}30,
                        inset 0 0 30px ${config.accentPrimary}10;
        }
    }

    @keyframes dataStream {
        0% { background-position: 0% 50%; }
        100% { background-position: 100% 50%; }
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateX(${config.position === 'right' ? '20px' : '-20px'}); }
        to { opacity: 1; transform: translateX(0); }
    }

    @keyframes barFill {
        from { width: 0%; }
    }

    .nexus-container {
        background: ${config.bgDark};
        border: 1px solid ${config.accentPrimary}40;
        border-radius: 8px;
        overflow: hidden;
        animation: glow 3s ease-in-out infinite, fadeIn 0.6s ease-out;
        position: relative;
    }

    .nexus-container::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 100%;
        background: linear-gradient(
            180deg,
            transparent 0%,
            ${config.accentPrimary}03 50%,
            transparent 100%
        );
        animation: scanline 4s linear infinite;
        pointer-events: none;
        z-index: 100;
    }

    .header {
        background: linear-gradient(135deg, ${config.accentPrimary}15, ${config.accentSecondary}10);
        padding: 12px 16px;
        border-bottom: 1px solid ${config.accentPrimary}30;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .header-left {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .logo {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 3px;
        background: linear-gradient(90deg, ${config.accentPrimary}, ${config.accentSecondary});
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-transform: uppercase;
    }

    .status-dot {
        width: 8px;
        height: 8px;
        background: ${config.accentPrimary};
        border-radius: 50%;
        animation: pulse 2s ease-in-out infinite;
        box-shadow: 0 0 10px ${config.accentPrimary};
    }

    .clock {
        font-size: 13px;
        font-weight: 600;
        color: ${config.accentPrimary};
        font-variant-numeric: tabular-nums;
        letter-spacing: 1px;
    }

    .content {
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .section {
        background: ${config.bgCard};
        border-radius: 6px;
        padding: 10px 12px;
        border-left: 2px solid ${config.accentPrimary}60;
        animation: fadeIn 0.4s ease-out backwards;
    }

    .section:nth-child(1) { animation-delay: 0.1s; }
    .section:nth-child(2) { animation-delay: 0.2s; }
    .section:nth-child(3) { animation-delay: 0.3s; }
    .section:nth-child(4) { animation-delay: 0.4s; }
    .section:nth-child(5) { animation-delay: 0.5s; }

    .section-title {
        font-size: 9px;
        font-weight: 600;
        letter-spacing: 2px;
        text-transform: uppercase;
        color: ${config.accentPrimary};
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .section-title::before {
        content: '▸';
        font-size: 8px;
    }

    .info-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 3px 0;
        border-bottom: 1px solid ${config.textDim}15;
    }

    .info-row:last-child {
        border-bottom: none;
    }

    .label {
        color: ${config.textDim};
        font-size: 10px;
    }

    .value {
        color: ${config.textPrimary};
        font-weight: 500;
        font-size: 10px;
        text-align: right;
        max-width: 180px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .value.highlight {
        color: ${config.accentPrimary};
    }

    .progress-container {
        margin-top: 6px;
    }

    .progress-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 4px;
    }

    .progress-label {
        font-size: 9px;
        color: ${config.textDim};
    }

    .progress-value {
        font-size: 9px;
        color: ${config.textPrimary};
        font-weight: 600;
    }

    .progress-bar {
        height: 4px;
        background: ${config.textDim}20;
        border-radius: 2px;
        overflow: hidden;
    }

    .progress-fill {
        height: 100%;
        border-radius: 2px;
        background: linear-gradient(90deg, ${config.accentPrimary}, ${config.accentSecondary});
        animation: barFill 1s ease-out;
        transition: width 0.5s ease;
    }

    .progress-fill.warning {
        background: linear-gradient(90deg, ${config.accentWarning}, ${config.accentDanger});
    }

    .processes {
        margin-top: 6px;
    }

    .process-row {
        display: flex;
        justify-content: space-between;
        padding: 4px 0;
        font-size: 9px;
        border-bottom: 1px dashed ${config.textDim}15;
    }

    .process-row:last-child {
        border-bottom: none;
    }

    .process-name {
        color: ${config.textPrimary};
        max-width: 140px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .process-cpu {
        color: ${config.accentWarning};
        font-weight: 600;
        min-width: 45px;
        text-align: right;
    }

    .network-speeds {
        display: flex;
        gap: 16px;
        margin-top: 6px;
    }

    .speed-item {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .speed-arrow {
        font-size: 10px;
    }

    .speed-arrow.down {
        color: ${config.accentPrimary};
    }

    .speed-arrow.up {
        color: ${config.accentSecondary};
    }

    .speed-value {
        font-size: 10px;
        font-weight: 600;
        color: ${config.textPrimary};
    }

    .footer {
        padding: 8px 16px;
        background: ${config.bgCard};
        border-top: 1px solid ${config.accentPrimary}20;
        display: flex;
        justify-content: space-between;
        font-size: 8px;
        color: ${config.textDim};
        letter-spacing: 1px;
    }

    .temp-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 6px;
        background: ${config.bgCard};
        border-radius: 4px;
        font-size: 9px;
        color: ${config.accentWarning};
    }
`;

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const ProgressBar = ({ label, value, max, unit = "", warning = false }) => {
    const percent = Math.min(100, Math.max(0, (value / max) * 100));
    const isWarning = warning || percent > 80;
    
    return (
        <div className="progress-container">
            <div className="progress-header">
                <span className="progress-label">{label}</span>
                <span className="progress-value">{value}{unit} / {max}{unit}</span>
            </div>
            <div className="progress-bar">
                <div 
                    className={`progress-fill ${isWarning ? 'warning' : ''}`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
};

const InfoRow = ({ label, value, highlight = false }) => (
    <div className="info-row">
        <span className="label">{label}</span>
        <span className={`value ${highlight ? 'highlight' : ''}`}>{value || '—'}</span>
    </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN RENDER
// ═══════════════════════════════════════════════════════════════════════════════

export const render = ({
    // Static info
    hostname,
    os,
    model,
    kernel,
    cpu,
    gpu,
    mac,
    // Dynamic info
    clock,
    uptime,
    memory,
    memoryUsed,
    memoryTotal,
    battery,
    batteryPercent,
    localIp,
    routerIp,
    ssid,
    // New features
    cpuUsage,
    diskUsed,
    diskTotal,
    diskName,
    temperature,
    topProcesses,
    networkDown,
    networkUp,
}) => {
    return (
        <div className="nexus-container">
            {/* Header */}
            <div className="header">
                <div className="header-left">
                    <span className="logo">{config.name}</span>
                    <div className="status-dot" />
                </div>
                <div className="clock">{clock || '--:--:--'}</div>
            </div>

            <div className="content">
                {/* System Section */}
                <div className="section">
                    <div className="section-title">System</div>
                    <InfoRow label="Host" value={hostname} highlight />
                    <InfoRow label="OS" value={os} />
                    <InfoRow label="Model" value={model} />
                    <InfoRow label="Uptime" value={uptime} />
                </div>

                {/* Resources Section */}
                <div className="section">
                    <div className="section-title">Resources</div>
                    
                    {cpuUsage !== undefined && (
                        <ProgressBar 
                            label="CPU" 
                            value={cpuUsage} 
                            max={100} 
                            unit="%" 
                        />
                    )}
                    
                    {memoryUsed && memoryTotal && (
                        <ProgressBar 
                            label="Memory" 
                            value={memoryUsed} 
                            max={memoryTotal} 
                            unit=" GB" 
                        />
                    )}
                    
                    {diskUsed && diskTotal && (
                        <ProgressBar 
                            label={`Disk ${diskName ? `(${diskName})` : ''}`}
                            value={diskUsed} 
                            max={diskTotal} 
                            unit=" GB" 
                        />
                    )}

                    <div style={{ marginTop: '8px' }}>
                        <InfoRow label="Battery" value={battery} />
                        {temperature && (
                            <InfoRow label="CPU Temp" value={`${temperature}°C`} />
                        )}
                    </div>
                </div>

                {/* Top Processes */}
                {topProcesses && topProcesses.length > 0 && (
                    <div className="section">
                        <div className="section-title">Top Processes</div>
                        <div className="processes">
                            {topProcesses.slice(0, 5).map((proc, i) => (
                                <div className="process-row" key={i}>
                                    <span className="process-name">{proc.name}</span>
                                    <span className="process-cpu">{proc.cpu}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Network Section */}
                <div className="section">
                    <div className="section-title">Network</div>
                    <InfoRow label="SSID" value={ssid} highlight />
                    <InfoRow label="Local IP" value={localIp} />
                    <InfoRow label="Gateway" value={routerIp} />
                    <InfoRow label="MAC" value={mac} />
                    
                    {(networkDown || networkUp) && (
                        <div className="network-speeds">
                            <div className="speed-item">
                                <span className="speed-arrow down">↓</span>
                                <span className="speed-value">{networkDown || '0 KB/s'}</span>
                            </div>
                            <div className="speed-item">
                                <span className="speed-arrow up">↑</span>
                                <span className="speed-value">{networkUp || '0 KB/s'}</span>
                            </div>
                        </div>
                    )}
                </div>

            </div>

            {/* Footer */}
            <div className="footer">
                <span>KERNEL: {kernel}</span>
                <span>{cpu?.split(' ')[0] || 'CPU'}</span>
            </div>
        </div>
    );
};

// ═══════════════════════════════════════════════════════════════════════════════
// STATE MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

export const updateState = (data, previousState) => ({
    ...previousState,
    ...data,
});

const execute = (action, interval) => {
    action();
    setInterval(action, interval);
};

// ═══════════════════════════════════════════════════════════════════════════════
// COMMAND & DATA FETCHING
// ═══════════════════════════════════════════════════════════════════════════════

export const command = async (dispatch) => {
    // Static data - run once
    run(`./ghost-system-monitor/scripts/runOnce.sh`).then((data) => {
        const lines = data.split("\n");
        dispatch({
            hostname: lines[0],
            os: lines[1],
            model: lines[2],
            kernel: lines[3],
            cpu: lines[4],
            gpu: lines[5],
            mac: lines[6],
        });
    });

    // Clock - update every second
    execute(() => {
        const now = new Date();
        dispatch({
            clock: now.toLocaleTimeString('en-US', { 
                hour12: false, 
                hour: '2-digit', 
                minute: '2-digit', 
                second: '2-digit' 
            })
        });
    }, 1000);

    // Dynamic data - update every minute
    execute(() => {
        run("./ghost-system-monitor/scripts/runEveryMinute.sh").then((data) => {
            const lines = data.split("\n");
            
            // Parse memory (e.g., "12345MiB / 16384MiB")
            const memMatch = lines[1]?.match(/(\d+).*?\/\s*(\d+)/);
            const memUsed = memMatch ? Math.round(parseInt(memMatch[1]) / 1024 * 10) / 10 : null;
            const memTotal = memMatch ? Math.round(parseInt(memMatch[2]) / 1024 * 10) / 10 : null;

            // Parse battery percentage
            const battMatch = lines[2]?.match(/(\d+)%/);
            const battPercent = battMatch ? parseInt(battMatch[1]) : null;

            dispatch({
                uptime: lines[0],
                memory: lines[1],
                memoryUsed: memUsed,
                memoryTotal: memTotal,
                battery: lines[2],
                batteryPercent: battPercent,
                date: lines[3],
                localIp: lines[4],
                routerIp: lines[5],
                ssid: lines[6],
            });
        });
    }, 1000 * 60);

    // CPU usage - update every 3 seconds
    execute(() => {
        run(`top -l 1 -n 0 | grep "CPU usage" | awk '{print $3}' | tr -d '%'`).then((data) => {
            const cpuUsage = parseFloat(data.trim());
            if (!isNaN(cpuUsage)) {
                dispatch({ cpuUsage: Math.round(cpuUsage) });
            }
        });
    }, 3000);

    // Disk usage - update every 5 minutes
    execute(() => {
        run(`df -h / | tail -1 | awk '{print $3,$4,$5}'`).then((data) => {
            const parts = data.trim().split(/\s+/);
            if (parts.length >= 2) {
                // Parse values like "180Gi" -> 180
                const parseSize = (s) => {
                    const match = s?.match(/([\d.]+)/);
                    return match ? parseFloat(match[1]) : 0;
                };
                const used = parseSize(parts[0]);
                const avail = parseSize(parts[1]);
                dispatch({
                    diskUsed: Math.round(used),
                    diskTotal: Math.round(used + avail),
                    diskName: "Macintosh HD"
                });
            }
        });
    }, 1000 * 60 * 5);

    // Top processes - update every 5 seconds
    execute(() => {
        run(`ps -Ao comm,%cpu -r | head -6 | tail -5`).then((data) => {
            const processes = data.trim().split('\n').map(line => {
                const parts = line.trim().split(/\s+/);
                const cpu = parts.pop();
                const name = parts.join(' ').split('/').pop();
                return { name, cpu: parseFloat(cpu).toFixed(1) };
            }).filter(p => p.name && !isNaN(parseFloat(p.cpu)));
            
            dispatch({ topProcesses: processes });
        });
    }, 5000);

    // CPU Temperature (requires osx-cpu-temp or similar, gracefully fails if not available)
    execute(() => {
        run(`which osx-cpu-temp > /dev/null 2>&1 && osx-cpu-temp | grep -o '[0-9.]*' | head -1 || echo ""`).then((data) => {
            const temp = parseFloat(data.trim());
            if (!isNaN(temp) && temp > 0) {
                dispatch({ temperature: Math.round(temp) });
            }
        });
    }, 10000);
};

export const refreshFrequency = false;
