import React from 'react';

interface AudioPlayerProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isSynthActive: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onVolumeChange: (vol: number) => void;
  onSeek: (time: number) => void;
  onToggleSynth: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  isPlaying,
  currentTime,
  duration,
  volume,
  isSynthActive,
  onPlay,
  onPause,
  onStop,
  onVolumeChange,
  onSeek,
  onToggleSynth
}) => {
  // Format seconds to MM:SS
  const formatTime = (time: number) => {
    if (isNaN(time) || time === Infinity) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleTimelineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSeek(parseFloat(e.target.value));
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onVolumeChange(parseFloat(e.target.value));
  };

  return (
    <div className="audio-player glass-panel">
      <div className="player-main">
        {/* Playback Controls */}
        <div className="playback-buttons">
          {isPlaying ? (
            <button className="control-btn pause-btn" onClick={onPause} title="Pause">
              Ⅱ
            </button>
          ) : (
            <button 
              className="control-btn play-btn" 
              onClick={onPlay} 
              title="Play"
            >
              ▶
            </button>
          )}
          <button 
            className="control-btn stop-btn" 
            onClick={onStop} 
            title="Stop"
          >
            ■
          </button>
        </div>

        {/* Audio Source / Status Display */}
        <div className="player-status">
          <span className="source-badge">
            {isSynthActive ? 'GEN SYNTH' : 'AUDIO FILE'}
          </span>
          <span className="status-text">
            {isSynthActive 
              ? 'Synthesizer generating live ambient arpeggios...' 
              : isPlaying 
                ? 'Playing music track' 
                : 'Ready to play'}
          </span>
        </div>

        {/* Generative Synth Switch */}
        <div className="synth-toggle-container">
          <button 
            className={`synth-toggle-btn ${isSynthActive ? 'active' : ''}`}
            onClick={onToggleSynth}
          >
            {isSynthActive ? '🎹 SYNTH PLAYING' : '🎹 PLAY GENERATIVE SYNTH'}
          </button>
        </div>
      </div>

      {/* Progress Timeline (only active if not Synth) */}
      <div className="player-timeline">
        <span className="time-display">{formatTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={isSynthActive ? 100 : duration || 100}
          value={isSynthActive ? 0 : currentTime}
          onChange={handleTimelineChange}
          disabled={isSynthActive || duration === 0}
          className="timeline-slider"
        />
        <span className="time-display">
          {isSynthActive ? '--:--' : formatTime(duration)}
        </span>
      </div>

      {/* Volume Bar */}
      <div className="player-volume">
        <span className="volume-icon">🔊</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={handleVolumeChange}
          className="volume-slider"
        />
        <span className="volume-percent">{Math.round(volume * 100)}%</span>
      </div>
    </div>
  );
};
