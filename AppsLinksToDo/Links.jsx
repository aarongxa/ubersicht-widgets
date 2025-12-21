import { run, React } from 'uebersicht'

// Default configuration (used as fallback)
const DEFAULT_CONFIG = {
  widget: {
    position: "middle-left",
    width: 300,
    marginFromEdge: 20,
    refreshFrequency: 5000,
    debug: false
  },
  animations: {
    enabled: true,
    hoverTransition: { duration: 0.3, easing: "ease" },
    sectionFold: { enabled: true, duration: 0.25, easing: "ease-out" },
    listStagger: { enabled: true, delay: 0.05, initialDelay: 0.1 },
    fadeIn: { enabled: true, duration: 0.4, easing: "ease-out" },
    hoverScale: { enabled: true, scale: 1.02 }
  },
  theme: {
    fontFamily: "'Futura', sans-serif",
    fontSize: 12,
    headerFontSize: 14,
    textColor: "rgba(255, 255, 255, 0.9)",
    textColorHover: "#ffffff",
    accentColor: "#4CAF50",
    errorColor: "#F44336",
    separatorColor: "rgba(255, 255, 255, 0.3)",
    backgroundHover: "rgba(255, 255, 255, 0.2)",
    inputBackground: "rgba(0, 0, 0, 0.3)"
  },
  sections: {
    apps: { enabled: true, startFolded: false },
    links: { enabled: true, startFolded: false },
    siteStatus: { enabled: true },
    todo: { enabled: true, startFolded: false }
  },
  apps: [],
  sites: [],
  siteHealthCheck: {
    timeout: 5,
    defaultAcceptedStatusCodes: ["200", "301", "302"],
    siteOverrides: {}
  }
};

// Configuration cache
let configCache = null;

// Load configuration from unified JSON file
const loadConfig = async () => {
  try {
    const configData = await run('cat ~/ubersicht-widgets/AppsLinksToDo/config.json');
    const config = JSON.parse(configData);
    // Merge with defaults to ensure all properties exist
    configCache = {
      ...DEFAULT_CONFIG,
      ...config,
      widget: { ...DEFAULT_CONFIG.widget, ...config.widget },
      animations: {
        ...DEFAULT_CONFIG.animations,
        ...config.animations,
        hoverTransition: { ...DEFAULT_CONFIG.animations.hoverTransition, ...config.animations?.hoverTransition },
        sectionFold: { ...DEFAULT_CONFIG.animations.sectionFold, ...config.animations?.sectionFold },
        listStagger: { ...DEFAULT_CONFIG.animations.listStagger, ...config.animations?.listStagger },
        fadeIn: { ...DEFAULT_CONFIG.animations.fadeIn, ...config.animations?.fadeIn },
        hoverScale: { ...DEFAULT_CONFIG.animations.hoverScale, ...config.animations?.hoverScale }
      },
      theme: { ...DEFAULT_CONFIG.theme, ...config.theme },
      sections: {
        apps: { ...DEFAULT_CONFIG.sections.apps, ...config.sections?.apps },
        links: { ...DEFAULT_CONFIG.sections.links, ...config.sections?.links },
        siteStatus: { ...DEFAULT_CONFIG.sections.siteStatus, ...config.sections?.siteStatus },
        todo: { ...DEFAULT_CONFIG.sections.todo, ...config.sections?.todo }
      },
      siteHealthCheck: { ...DEFAULT_CONFIG.siteHealthCheck, ...config.siteHealthCheck }
    };
    return configCache;
  } catch (error) {
    console.error('Error loading config:', error);
    return DEFAULT_CONFIG;
  }
};

// Debug logger - only logs when debug mode is enabled
const debugLog = (config, ...args) => {
  if (config?.widget?.debug) {
    console.log('[Links Widget]', ...args);
  }
};

export const command = "echo Hello && cat ~/.todo_notes_content 2>/dev/null || echo ''"

export const refreshFrequency = 5000

// Generate CSS based on configuration
const generateClassName = (config) => {
  const { widget, theme, animations } = config;
  const isRight = widget.position === "middle-right";
  const animEnabled = animations?.enabled !== false;
  
  // Animation timing
  const hoverDur = animations?.hoverTransition?.duration || 0.3;
  const hoverEase = animations?.hoverTransition?.easing || 'ease';
  const foldDur = animations?.sectionFold?.duration || 0.25;
  const foldEase = animations?.sectionFold?.easing || 'ease-out';
  const fadeDur = animations?.fadeIn?.duration || 0.4;
  const fadeEase = animations?.fadeIn?.easing || 'ease-out';
  const hoverScale = animations?.hoverScale?.enabled !== false ? (animations?.hoverScale?.scale || 1.02) : 1;
  
  return `
    ${isRight ? 'right' : 'left'}: ${widget.marginFromEdge}px;
    top: 50%;
    transform: translateY(-50%);
    background-color: transparent;
    font-family: ${theme.fontFamily};
    font-weight: 300;
    font-size: ${theme.fontSize}px;
    color: ${theme.textColor};
    width: ${widget.width}px;
    ${isRight ? 'text-align: right;' : ''}

    /* Fade in animation */
    ${animEnabled && animations?.fadeIn?.enabled !== false ? `
    @keyframes widgetFadeIn {
      from {
        opacity: 0;
        transform: translateY(-50%) translateX(${isRight ? '10px' : '-10px'});
      }
      to {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }
    }
    animation: widgetFadeIn ${fadeDur}s ${fadeEase} forwards;
    ` : ''}

    /* Stagger animation for list items */
    @keyframes itemSlideIn {
      from {
        opacity: 0;
        transform: translateX(${isRight ? '10px' : '-10px'});
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    /* Section fold animation */
    @keyframes sectionExpand {
      from {
        opacity: 0;
        max-height: 0;
        transform: translateY(-5px);
      }
      to {
        opacity: 1;
        max-height: 500px;
        transform: translateY(0);
      }
    }

    ul {
      list-style-type: none;
      padding: 0;
      margin: 0 0 10px 0;
    }

    li {
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      ${isRight ? 'flex-direction: row-reverse;' : ''}
      ${animEnabled && animations?.listStagger?.enabled !== false ? `
      opacity: 0;
      animation: itemSlideIn 0.3s ${fadeEase} forwards;
      ` : ''}
    }

    .arrow {
      ${isRight ? 'margin-left: 5px;' : 'margin-right: 5px;'}
      color: white;
      ${animEnabled ? `transition: transform ${hoverDur}s ${hoverEase};` : ''}
    }

    a, button {
      color: ${theme.textColor};
      text-decoration: none;
      ${animEnabled ? `transition: all ${hoverDur}s ${hoverEase};` : ''}
      cursor: pointer;
      padding: 2px 4px;
      border-radius: 3px;
      background: none;
      border: none;
      font-size: ${theme.fontSize}px;
      font-family: inherit;
    }

    a:hover, button:hover {
      background-color: ${theme.backgroundHover};
      color: ${theme.textColorHover};
      ${animEnabled && hoverScale !== 1 ? `transform: scale(${hoverScale});` : ''}
    }

    li:hover .arrow {
      ${animEnabled ? `transform: translateX(${isRight ? '-3px' : '3px'});` : ''}
    }

    .separator {
      width: 100%;
      height: 1px;
      background-color: ${theme.separatorColor};
      margin: 10px 0;
      ${animEnabled ? `transition: opacity ${hoverDur}s ${hoverEase};` : ''}
    }

    .status {
      font-size: ${theme.fontSize - 2}px;
      font-weight: bold;
      ${animEnabled ? `transition: all ${hoverDur}s ${hoverEase};` : ''}
    }

    .sites-healthy {
      color: ${theme.accentColor};
    }

    .sites-unhealthy {
      color: ${theme.errorColor};
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      font-weight: bold;
      font-size: ${theme.headerFontSize}px;
      ${isRight ? 'flex-direction: row-reverse;' : ''}
    }

    .fold-icon {
      cursor: pointer;
      width: 14px;
      height: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid ${theme.textColor};
      border-radius: 2px;
      ${isRight ? 'margin-right: 8px;' : 'margin-left: 8px;'}
      ${animEnabled ? `transition: transform ${foldDur}s ${foldEase}, border-color ${hoverDur}s ${hoverEase};` : ''}
    }

    .fold-icon:hover {
      border-color: ${theme.textColorHover};
    }

    .fold-icon::after {
      content: '';
      display: block;
      width: 0;
      height: 0;
      border-left: 3px solid transparent;
      border-right: 3px solid transparent;
      ${animEnabled ? `transition: transform ${foldDur}s ${foldEase};` : ''}
    }

    .fold-icon.folded::after {
      border-top: 5px solid ${theme.textColor};
    }

    .fold-icon.unfolded::after {
      border-bottom: 5px solid ${theme.textColor};
    }

    .section-content {
      overflow: hidden;
      ${animEnabled && animations?.sectionFold?.enabled !== false ? `
      animation: sectionExpand ${foldDur}s ${foldEase} forwards;
      ` : ''}
    }

    .section-content.folding {
      animation: sectionExpand ${foldDur}s ${foldEase} reverse forwards;
    }

    textarea {
      width: 100%;
      height: 100px;
      background-color: ${theme.inputBackground};
      border: none;
      border-radius: 3px;
      color: ${theme.textColor};
      padding: 2px 4px;
      font-size: ${theme.fontSize}px;
      resize: vertical;
      font-family: inherit;
      ${animEnabled ? `transition: all ${hoverDur}s ${hoverEase};` : ''}
    }

    textarea:focus {
      outline: none;
      background-color: ${theme.backgroundHover};
      color: ${theme.textColorHover};
    }

    .section {
      margin-bottom: 20px;
    }

    .save-container {
      display: flex;
      align-items: center;
      margin-top: 5px;
      ${isRight ? 'flex-direction: row-reverse;' : ''}
    }

    .save-button {
      background-color: transparent;
      color: ${theme.textColor};
      border: 1px solid ${theme.separatorColor};
      border-radius: 3px;
      padding: 2px 8px;
      font-size: ${theme.fontSize - 2}px;
      cursor: pointer;
      ${animEnabled ? `transition: all ${hoverDur}s ${hoverEase};` : ''}
    }

    .save-button:hover {
      background-color: rgba(255, 255, 255, 0.1);
      ${animEnabled && hoverScale !== 1 ? `transform: scale(${hoverScale});` : ''}
    }

    .save-status {
      ${isRight ? 'margin-right: 10px;' : 'margin-left: 10px;'}
      font-size: ${theme.fontSize - 2}px;
      color: ${theme.accentColor};
      ${animEnabled ? `
      opacity: 0;
      animation: itemSlideIn 0.3s ${fadeEase} forwards;
      ` : ''}
    }

    .loading {
      opacity: 0.6;
      font-style: italic;
    }
  `;
};

// Use default className initially - will be updated dynamically
export const className = generateClassName(DEFAULT_CONFIG);

const getCurrentDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const saveToAppleNotes = () => {
  const script = `
osascript -e '
try
  set content to do shell script "cat ~/.todo_notes_content"
  set currentDate to do shell script "date +%Y-%m-%d"
  
  tell application "Notes"
    if not (exists folder "Macbook Notes") then
      make new folder with properties {name:"Macbook Notes"}
    end if
    
    set noteCount to count of (notes of folder "Macbook Notes" whose name is "To-Do " & currentDate)
    
    if noteCount > 0 then
      set todoNote to (first note of folder "Macbook Notes" whose name is "To-Do " & currentDate)
      set existingContent to body of todoNote
      set body of todoNote to existingContent & return & return & content
    else
      make new note at folder "Macbook Notes" with properties {name:"To-Do " & currentDate, body:content}
    end if
  end tell

  return "Note saved successfully"
  
on error errMsg
  return "An error occurred: " & errMsg
end try
'
  `;
  return run(script).catch(error => "Error: " + error);
};

const saveToFile = (content) => {
  run(`echo '${content.replace(/'/g, "'\\''")}' > ~/.todo_notes_content`);
};

class Widget extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      config: DEFAULT_CONFIG,
      siteStatus: {},
      appsSectionFolded: false,
      linksSectionFolded: false,
      todoSectionFolded: false,
      todoContent: props.output.split('\n')[1] || '',
      saveStatus: '',
      configLoaded: false
    };
    this.handleTodoChange = this.handleTodoChange.bind(this);
    this.handleSave = this.handleSave.bind(this);
  }

  async componentDidMount() {
    const config = await loadConfig();
    this.setState({ 
      config,
      configLoaded: true,
      appsSectionFolded: config.sections.apps.startFolded,
      linksSectionFolded: config.sections.links.startFolded,
      todoSectionFolded: config.sections.todo.startFolded
    });
    this.checkStatus(config);
  }

  componentDidUpdate(prevProps) {
    if (this.props.output !== prevProps.output) {
      this.checkStatus(this.state.config);
      this.setState({ todoContent: this.props.output.split('\n')[1] || '' });
    }
  }

  async checkSiteAvailability(url, config) {
    try {
      const timeout = config.siteHealthCheck?.timeout || 5;
      const result = await run(`curl -I --max-time ${timeout} -s ${url} | head -n 1`);
      
      // Check for site-specific overrides first, then use defaults
      const siteOverrides = config.siteHealthCheck?.siteOverrides || {};
      let acceptedCodes = config.siteHealthCheck?.defaultAcceptedStatusCodes || ["200", "302"];
      
      // Check if there's a specific override for this URL
      for (const [domain, codes] of Object.entries(siteOverrides)) {
        if (url.includes(domain)) {
          acceptedCodes = codes;
          break;
        }
      }
      
      return acceptedCodes.some(code => 
        result.includes(`HTTP/1.1 ${code}`) || result.includes(`HTTP/2 ${code}`)
      );
      
    } catch (error) {
      debugLog(config, 'Error checking site availability:', error);
      return false;
    }
  }

  checkStatus(config) {
    const sites = config.sites || [];
    debugLog(config, 'Checking status for sites:', sites.map(s => s.name));
    
    Promise.all(sites.map(site => this.checkSiteAvailability(site.url, config)))
      .then(results => {
        debugLog(config, 'Site check results:', results);
        const statuses = {};
        sites.forEach((site, index) => {
          statuses[site.url] = results[index];
        });
        this.setState({ siteStatus: statuses });
      })
      .catch(error => {
        debugLog(config, 'Error in checkStatus:', error);
        const statuses = {};
        sites.forEach(site => {
          statuses[site.url] = false;
        });
        this.setState({ siteStatus: statuses });
      });
  }

  openURL(url) {
    run(`open "${url}"`);
  }

  launchApp(command) {
    run(command);
  }

  getSiteStatus() {
    const { siteStatus, config } = this.state;
    const sites = config.sites || [];
    
    const totalSites = sites.length;
    const healthySites = sites.filter(site => siteStatus[site.url]).length;
    const allHealthy = healthySites === totalSites;
    
    return (
      <div className={`status ${allHealthy ? 'sites-healthy' : 'sites-unhealthy'}`}>
        {healthySites}/{totalSites} websites healthy
      </div>
    );
  }

  toggleSection(section) {
    this.setState(prevState => ({
      [section]: !prevState[section]
    }));
  }

  handleTodoChange(event) {
    this.setState({ todoContent: event.target.value, saveStatus: '' });
  }

  handleSave() {
    const { todoContent } = this.state;
    saveToFile(todoContent);
    saveToAppleNotes();
    this.setState({ saveStatus: 'Saved' });
    setTimeout(() => this.setState({ saveStatus: '' }), 2000);
  }

  renderSection(title, foldedKey, enabled, content) {
    if (!enabled) return null;
    
    const isFolded = this.state[foldedKey];
    const { animations } = this.state.config;
    const animEnabled = animations?.enabled !== false;
    const sectionFoldEnabled = animEnabled && animations?.sectionFold?.enabled !== false;
    
    return (
      <div className="section">
        <div className="section-header">
          <span>{title}</span>
          <span 
            className={`fold-icon ${isFolded ? 'folded' : 'unfolded'}`}
            onClick={() => this.toggleSection(foldedKey)}
          />
        </div>
        {!isFolded && (
          <div className={sectionFoldEnabled ? 'section-content' : ''}>
            {content}
          </div>
        )}
      </div>
    );
  }

  render() {
    const { 
      config, 
      configLoaded, 
      appsSectionFolded, 
      linksSectionFolded, 
      todoSectionFolded, 
      todoContent, 
      saveStatus 
    } = this.state;
    
    const { sections, apps, sites } = config;
    const isRight = config.widget.position === "middle-right";

    if (!configLoaded) {
      return <div className="loading">Loading...</div>;
    }

    // Apply dynamic styles
    const dynamicStyle = {
      [isRight ? 'right' : 'left']: `${config.widget.marginFromEdge}px`,
      [isRight ? 'left' : 'right']: 'auto',
      width: `${config.widget.width}px`,
      textAlign: isRight ? 'right' : 'left'
    };

    // Animation settings
    const { animations } = config;
    const animEnabled = animations?.enabled !== false;
    const staggerEnabled = animEnabled && animations?.listStagger?.enabled !== false;
    const staggerDelay = animations?.listStagger?.delay || 0.05;
    const initialDelay = animations?.listStagger?.initialDelay || 0.1;

    // Helper to get stagger style for list items
    const getStaggerStyle = (index) => {
      if (!staggerEnabled) return {};
      return { animationDelay: `${initialDelay + (index * staggerDelay)}s` };
    };

    return (
      <div style={dynamicStyle}>
        {/* Apps Section */}
        {this.renderSection('Apps', 'appsSectionFolded', sections.apps.enabled, (
          <ul>
            {apps.map((app, index) => (
              <li key={index} style={getStaggerStyle(index)}>
                <span className="arrow">{isRight ? '←' : '→'}</span>
                <button onClick={() => this.launchApp(app.command)}>
                  {app.name}
                </button>
              </li>
            ))}
          </ul>
        ))}
        
        {sections.apps.enabled && sections.links.enabled && <div className="separator" />}
        
        {/* Links Section */}
        {this.renderSection('Links', 'linksSectionFolded', sections.links.enabled, (
          <ul>
            {sites.map((site, index) => (
              <li key={index} style={getStaggerStyle(index)}>
                <span className="arrow">{isRight ? '←' : '→'}</span>
                <a onClick={() => this.openURL(site.url)}>
                  {site.name}
                </a>
              </li>
            ))}
          </ul>
        ))}
        
        {sections.links.enabled && sections.siteStatus.enabled && <div className="separator" />}
        
        {/* Site Status */}
        {sections.siteStatus.enabled && this.getSiteStatus()}
        
        {sections.siteStatus.enabled && sections.todo.enabled && <div className="separator" />}
        
        {/* To-Do Section */}
        {this.renderSection('To-Do / Notes', 'todoSectionFolded', sections.todo.enabled, (
          <div>
            <textarea
              value={todoContent}
              onChange={this.handleTodoChange}
              placeholder="Type your notes here..."
            />
            <div className="save-container">
              <button className="save-button" onClick={this.handleSave}>Save</button>
              <span className="save-status">{saveStatus}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }
}

export const render = ({ output }) => {
  return <Widget output={output} />;
}
