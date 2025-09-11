import { run, React } from 'uebersicht'

// Define your apps here
const apps = [
  { name: 'VSCode', command: 'open -a "Visual Studio Code"' },
  { name: 'iTerm2', command: 'open -a iTerm' },
  { name: 'Chrome', command: 'open -a "Google Chrome"' }
];

// Define your sites here
const sites = [
  { url: 'https://google.com', name: 'Google' },
  { url: 'https://x.com', name: 'X' },
  { url: 'https://youtube.com', name: 'YouTube' },
  { url: 'https://netflix.com', name: 'Netflix' },
  { url: 'https://spotify.com', name: 'Spotify' },
  { url: 'https://reddit.com', name: 'Reddit' },
  { url: 'https://twitch.tv', name: 'Twitch' },
  { url: 'https://tiktok.com', name: 'TikTok' },
  { url: 'https://instagram.com', name: 'Instagram' },
  { url: 'https://facebook.com', name: 'Facebook' },
  { url: 'https://twitter.com', name: 'Twitter' },
  { url: 'https://linkedin.com', name: 'LinkedIn' },
  { url: 'https://github.com', name: 'GitHub' },
  { url: 'https://gitlab.com', name: 'GitLab' },
  { url: 'https://bitbucket.org', name: 'Bitbucket' },
  { url: 'https://medium.com', name: 'Medium' },
  { url: 'https://dev.to', name: 'DEV' },
  { url: 'https://codesandbox.io', name: 'CodeSandbox' },
  { url: 'https://repl.it', name: 'Repl.it' },
];

export const command = "echo Hello && cat ~/.todo_notes_content 2>/dev/null || echo ''"

export const refreshFrequency = 5000 // Refresh every 5 seconds

export const className = `
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  background-color: transparent;
  font-family: 'Futura', sans-serif;
  font-weight: 300;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.9);
  width: 300px;

  ul {
    list-style-type: none;
    padding: 0;
    margin: 0 0 10px 0;
  }

  li {
    margin-bottom: 8px;
    display: flex;
    align-items: center;
  }

  .arrow {
    margin-right: 5px;
    color: white;
  }

  a, button {
    color: rgba(255, 255, 255, 0.9);
    text-decoration: none;
    transition: all 0.3s ease;
    cursor: pointer;
    padding: 2px 4px;
    border-radius: 3px;
    background: none;
    border: none;
    font-size: 12px;
    font-family: inherit;
  }

  a:hover, button:hover {
    background-color: rgba(255, 255, 255, 0.2);
    color: #ffffff;
  }

  .separator {
    width: 100%;
    height: 1px;
    background-color: rgba(255, 255, 255, 0.3);
    margin: 10px 0;
  }

  .status {
    font-size: 10px;
    font-weight: bold;
  }

  .vpn-connected {
    color: #4CAF50;
  }

  .vpn-disconnected {
    color: #F44336;
  }

  .sites-online {
    color: #4CAF50;
  }

  .sites-offline {
    color: #F44336;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    font-weight: bold;
    font-size: 14px;
  }

  .fold-icon {
    cursor: pointer;
    width: 14px;
    height: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(255, 255, 255, 0.9);
    border-radius: 2px;
    margin-left: 8px;
  }

  .fold-icon::after {
    content: '';
    display: block;
    width: 0;
    height: 0;
    border-left: 3px solid transparent;
    border-right: 3px solid transparent;
  }

  .fold-icon.folded::after {
    border-top: 5px solid rgba(255, 255, 255, 0.9);
  }

  .fold-icon.unfolded::after {
    border-bottom: 5px solid rgba(255, 255, 255, 0.9);
  }

  textarea {
    width: 100%;
    height: 100px;
    background-color: rgba(0, 0, 0, 0.3);
    border: none;
    border-radius: 3px;
    color: rgba(255, 255, 255, 0.9);
    padding: 2px 4px;
    font-size: 12px;
    resize: vertical;
    font-family: inherit;
    transition: all 0.3s ease;
  }

  textarea:focus {
    outline: none;
    background-color: rgba(255, 255, 255, 0.2);
    color: #ffffff;
  }

  .section {
    margin-bottom: 20px;
  }

  .save-container {
    display: flex;
    align-items: center;
    margin-top: 5px;
  }

  .save-button {
    background-color: transparent;
    color: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.5);
    border-radius: 3px;
    padding: 2px 8px;
    font-size: 10px;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .save-button:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }

  .save-status {
    margin-left: 10px;
    font-size: 10px;
    color: #4CAF50;
  }
`

const getCurrentDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const saveToAppleNotes = () => {
  const script = `
osascript -e '
try
  -- Get content from the file
  set content to do shell script "cat ~/.todo_notes_content"
  
  -- Get the current date in YYYY-MM-DD format
  set currentDate to do shell script "date +%Y-%m-%d"
  
  -- Tell the Notes application
  tell application "Notes"
    
    -- Check if the folder "Macbook Notes" exists, and create it if not
    if not (exists folder "Macbook Notes") then
      make new folder with properties {name:"Macbook Notes"}
    end if
    
    -- Check if a note with today’s date already exists in the folder
    set noteCount to count of (notes of folder "Macbook Notes" whose name is "To-Do " & currentDate)
    
    if noteCount > 0 then
      -- If the note exists, update its body by appending new content
      set todoNote to (first note of folder "Macbook Notes" whose name is "To-Do " & currentDate)
      set existingContent to body of todoNote
      set body of todoNote to existingContent & return & return & content
    else
      -- If the note does not exist, create a new note with today’s date and the content
      make new note at folder "Macbook Notes" with properties {name:"To-Do " & currentDate, body:content}
    end if
  end tell

  return "Note saved successfully"
  
on error errMsg
  return "An error occurred: " & errMsg
end try
'

  `;
  return run(script).then(result => {
    console.log("AppleScript result:", result);
    return result;
  }).catch(error => {
    console.error("AppleScript error:", error);
    return "Error: " + error;
  });
};

const saveToFile = (content) => {
  run(`echo '${content.replace(/'/g, "'\\''")}' > ~/.todo_notes_content`);
};

class Widget extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      siteStatus: {},
      vpnStatus: false,
      appsSectionFolded: false,
      linksSectionFolded: false,
      todoSectionFolded: false,
      todoContent: props.output.split('\n')[1] || '',
      saveStatus: ''
    };
    this.handleTodoChange = this.handleTodoChange.bind(this);
    this.handleSave = this.handleSave.bind(this);
  }

  componentDidMount() {
    this.checkStatus();
  }

  componentDidUpdate(prevProps) {
    if (this.props.output !== prevProps.output) {
      this.checkStatus();
      this.setState({ todoContent: this.props.output.split('\n')[1] || '' });
    }
  }

  async checkSiteAvailability(url) {
    try {
      // Get the HTTP response
      const result = await run(`curl -I --max-time 5 -s ${url} | head -n 1`);
      
      // Read site configuration from external file
      const configResult = await run('cat ~/ubersicht-widgets/site-config.json 2>/dev/null || echo "{}"');
      let config;
      
      try {
        config = JSON.parse(configResult);
      } catch (parseError) {
        console.warn('Failed to parse site-config.json, using defaults:', parseError);
        config = { siteConfigurations: { default: { acceptedStatusCodes: ["200", "302"] } } };
      }
      
      // Find configuration for this URL
      const siteConfigurations = config.siteConfigurations || {};
      let siteConfig = siteConfigurations.default || { acceptedStatusCodes: ["200", "302"] };
      
      // Check if there's a specific configuration for this URL
      for (const [domain, domainConfig] of Object.entries(siteConfigurations)) {
        if (domain !== 'default' && url.includes(domain)) {
          siteConfig = domainConfig;
          break;
        }
      }
      
      // Check if any of the accepted status codes are present
      const acceptedCodes = siteConfig.acceptedStatusCodes || ["200", "302"];
      return acceptedCodes.some(code => 
        result.includes(`HTTP/1.1 ${code}`) || result.includes(`HTTP/2 ${code}`)
      );
      
    } catch (error) {
      console.error('Error checking site availability:', error);
      return false;
    }
  }
// Cisco AnyConnect VPN Status on Mac
  checkVPNStatus() {
    return run('/opt/cisco/anyconnect/bin/vpn status')
      .then(result => result.includes('Connected'))
      .catch(() => false);
  }

  checkStatus() {
    Promise.all(sites.map(site => this.checkSiteAvailability(site.url)))
      .then(results => {
        const statuses = {};
        sites.forEach((site, index) => {
          statuses[site.url] = results[index];
        });
        return statuses;
      })
      .then(siteStatus => {
        this.checkVPNStatus().then(vpnStatus => {
          this.setState({ siteStatus, vpnStatus });
        });
      });
  }

  openURL(url) {
    run(`open "${url}"`);
  }

  launchApp(command) {
    run(command);
  }

  getSiteStatus() {
    const { siteStatus, vpnStatus } = this.state;
    if (!vpnStatus) return null;

    const offlineSites = sites.filter(site => !siteStatus[site.url]);
    if (offlineSites.length === 0) {
      return <div className="status sites-online">All Sites Online</div>;
    } else {
      return (
        <div className="status sites-offline">
          Offline: {offlineSites.map(site => site.name).join(', ')}
        </div>
      );
    }
  }

  toggleSection(section) {
    this.setState(prevState => ({
      [section]: !prevState[section]
    }));
  }

  handleTodoChange(event) {
    const newContent = event.target.value;
    this.setState({ todoContent: newContent, saveStatus: '' });
  }

  handleSave() {
    const { todoContent } = this.state;
    saveToFile(todoContent);
    saveToAppleNotes(todoContent);
    this.setState({ saveStatus: 'Saved' });
    setTimeout(() => this.setState({ saveStatus: '' }), 2000);
  }

  render() {
    const { vpnStatus, appsSectionFolded, linksSectionFolded, todoSectionFolded, todoContent, saveStatus } = this.state;

    return (
      <div>
        <div className="section">
          <div className="section-header">
            <span>Apps</span>
            <span 
              className={`fold-icon ${appsSectionFolded ? 'folded' : 'unfolded'}`}
              onClick={() => this.toggleSection('appsSectionFolded')}
            />
          </div>
          {!appsSectionFolded && (
            <ul>
              {apps.map((app, index) => (
                <li key={index}>
                  <span className="arrow">→</span>
                  <button onClick={() => this.launchApp(app.command)}>
                    {app.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="separator"></div>
        <div className="section">
          <div className="section-header">
            <span>Links</span>
            <span 
              className={`fold-icon ${linksSectionFolded ? 'folded' : 'unfolded'}`}
              onClick={() => this.toggleSection('linksSectionFolded')}
            />
          </div>
          {!linksSectionFolded && (
            <ul>
              {sites.map((site, index) => (
                <li key={index}>
                  <span className="arrow">→</span>
                  <a onClick={() => this.openURL(site.url)}>
                    {site.name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="separator"></div>
        <div className={`status ${vpnStatus ? 'vpn-connected' : 'vpn-disconnected'}`}>
          {vpnStatus ? 'VPN Connected' : 'VPN Disconnected'}
        </div>
        {this.getSiteStatus()}
        <div className="separator"></div>
        <div className="section">
          <div className="section-header">
            <span>To-Do / Notes</span>
            <span 
              className={`fold-icon ${todoSectionFolded ? 'folded' : 'unfolded'}`}
              onClick={() => this.toggleSection('todoSectionFolded')}
            />
          </div>
          {!todoSectionFolded && (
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
          )}
        </div>
      </div>
    );
  }
}

export const render = ({ output }) => {
  return <Widget output={output} />;
}