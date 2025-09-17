const { run } = require('@johnste/ubersicht');
const React = require('react');
const { useState, useEffect } = React;

const SpotifyPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState({});
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  const getCurrentTrack = async () => {
    const script = `
      if application "Spotify" is running then
        tell application "Spotify"
          if player state is playing then
            set artUrl to artwork url of current track
            return (get name of current track) & "||" & 
                   (get artist of current track) & "||" & 
                   (get player position) & "||" & 
                   (get duration of current track) & "||" &
                   artUrl & "||" & "playing"
          else
            return "||" & "||" & "||" & "||" & "||" & "paused"
          end if
        end tell
      end if
    `;
    
    const result = await run(`osascript -e '${script}'`);
    const [title, artist, pos, dur, artUrl, state] = result.split('||');
    
    if (title) {
      setCurrentTrack({ title, artist, artUrl });
      setPosition(Math.floor(Number(pos)));
      setDuration(Math.floor(Number(dur)));
      setIsPlaying(state.trim() === 'playing');
    }
  };

  useEffect(() => {
    const interval = setInterval(getCurrentTrack, 1000);
    return () => clearInterval(interval);
  }, []);

  const playPause = () => {
    run(`osascript -e 'tell application "Spotify" to playpause'`);
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    run(`osascript -e 'tell application "Spotify" to next track'`);
  };

  const previousTrack = () => {
    run(`osascript -e 'tell application "Spotify" to previous track'`);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  const styles = {
    container: {
      backgroundColor: 'rgba(0,0,0,0.8)',
      padding: '20px',
      borderRadius: '10px',
      color: '#fff',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu',
      width: '300px'
    },
    artwork: {
      width: '60px',
      height: '60px',
      borderRadius: '5px',
      marginRight: '15px'
    },
    controls: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginTop: '10px'
    },
    button: {
      backgroundColor: '#1DB954',
      border: 'none',
      borderRadius: '50%',
      width: '30px',
      height: '30px',
      color: 'white',
      cursor: 'pointer'
    },
    progress: {
      height: '3px',
      backgroundColor: '#535353',
      borderRadius: '2px',
      margin: '10px 0'
    },
    progressBar: {
      height: '100%',
      backgroundColor: '#1DB954',
      width: `${progress}%`,
      transition: 'width 0.3s ease'
    }
  };

  return (
    <div style={styles.container}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {currentTrack.artUrl && (
          <img 
            src={currentTrack.artUrl} 
            alt="Album Art" 
            style={styles.artwork}
          />
        )}
        <div>
          <div style={{ fontWeight: 'bold' }}>{currentTrack.title || 'Not Playing'}</div>
          <div style={{ fontSize: '0.9em', color: '#b3b3b3' }}>
            {currentTrack.artist || 'Spotify'}
          </div>
        </div>
      </div>
      
      <div style={styles.progress}>
        <div style={styles.progressBar} />
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8em' }}>
        <span>{formatTime(position)}</span>
        <span>{formatTime(duration)}</span>
      </div>

      <div style={styles.controls}>
        <button style={styles.button} onClick={previousTrack}>⏪</button>
        <button 
          style={styles.button} 
          onClick={playPause}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button style={styles.button} onClick={nextTrack}>⏩</button>
      </div>
    </div>
  );
};

export default SpotifyPlayer;
