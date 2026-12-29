import { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import weddingConfig from '../data/weddingConfig';
import '../styles/MusicPlayer.css';

export default function MusicPlayer() {
  const { media, design } = weddingConfig;
  const youtubeId = media.youtubeTrack?.videoId || 'eqqn1bPPp1M';
  const trackTitle = media.youtubeTrack?.title || 'Bol Na Halke Halke (Flute Version)';

  const [hasInteracted, setHasInteracted] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const { isPlaying, toggle } = useMusicPlayer({
    youtubeId,
    audioSrc: media.musicFile,
    title: trackTitle,
  });

  // Gently auto-fade the hint after 9 seconds if user hasn't clicked yet
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowHint(false);
    }, 9000);
    return () => clearTimeout(timer);
  }, []);

  const handleClick = (e) => {
    // Release focus from the toggle button so key navigation (arrows, space) continues to scroll
    e.currentTarget?.blur();
    setHasInteracted(true);
    setShowHint(false);
    toggle();
    if (document.activeElement?.tagName === 'IFRAME') {
      window.focus();
    }
  };

  const isPrompting = !hasInteracted && !isPlaying;

  return (
    <div className="music-player-container" aria-hidden="false">
      {/* Subtle, elegant discovery hint */}
      {showHint && isPrompting && (
        <span className="music-player__hint" aria-hidden="true">
          Tap for music ♫
        </span>
      )}

      {/* Existing Music Toggle Button */}
      <button
        type="button"
        className={`music-player ${isPlaying ? 'music-player--playing' : ''} ${isPrompting ? 'music-player--prompt' : ''}`}
        onClick={handleClick}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title={isPlaying ? `Pause: ${trackTitle}` : `Play: ${trackTitle}`}
        style={{
          '--accent': design.colors.accent,
          '--accent-light': design.colors.accentLight,
        }}
      >
        <span className="music-player__icon">
          {isPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </span>
        <span className="music-player__bars" aria-hidden="true">
          <span className="music-player__bar" />
          <span className="music-player__bar" />
          <span className="music-player__bar" />
          <span className="music-player__bar" />
        </span>
      </button>

      {/* Completely off-screen, non-interactive Official YouTube IFrame Container */}
      <div
        className="youtube-audio-frame"
        aria-hidden="true"
        tabIndex="-1"
      >
        <div id="youtube-audio-player" tabIndex="-1" />
      </div>
    </div>
  );
}
