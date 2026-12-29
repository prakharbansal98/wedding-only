import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Custom hook for background music playback via official YouTube IFrame Player API
 * with soft volume fade-in (45% -> 70% over 3.5 seconds) and HTML5 Audio fallback.
 *
 * Rules:
 * - Never autoplays on load.
 * - Starts only after user interaction.
 * - Soft fade-in starting at ~45% up to ~70% over 3.5 seconds.
 * - Continuous playback across scrolling and section changes without restarts.
 * - Preserves playback position on pause and resume.
 */
export function useMusicPlayer({ youtubeId, audioSrc, title } = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  const playerRef = useRef(null);
  const pendingPlayRef = useRef(false);
  const audioRef = useRef(null);
  const fadeTimerRef = useRef(null);

  // Smooth volume ramp from startVol (45) to targetVol (70) over durationMs (3500ms)
  const startVolumeFadeIn = useCallback((targetPlayer, isHtmlAudio = false) => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }

    const startVol = 45;
    const targetVol = 70;
    const durationMs = 3500;
    const steps = 35; // step every 100ms
    const stepInterval = durationMs / steps;
    const volIncrement = (targetVol - startVol) / steps;

    let currentVol = startVol;

    // Set initial soft volume
    if (isHtmlAudio && targetPlayer) {
      targetPlayer.volume = currentVol / 100;
    } else if (targetPlayer && typeof targetPlayer.setVolume === 'function') {
      try {
        targetPlayer.setVolume(Math.round(currentVol));
      } catch {}
    }

    fadeTimerRef.current = setInterval(() => {
      currentVol += volIncrement;
      if (currentVol >= targetVol) {
        currentVol = targetVol;
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }

      if (isHtmlAudio && targetPlayer) {
        targetPlayer.volume = currentVol / 100;
      } else if (targetPlayer && typeof targetPlayer.setVolume === 'function') {
        try {
          targetPlayer.setVolume(Math.round(currentVol));
        } catch {}
      }
    }, stepInterval);
  }, []);

  // Initialize YouTube IFrame Player if youtubeId is present
  useEffect(() => {
    if (!youtubeId) return;

    let isSubscribed = true;

    const initPlayer = () => {
      if (!window.YT || !window.YT.Player) return;

      const container = document.getElementById('youtube-audio-player');
      if (!container) return;

      try {
        const player = new window.YT.Player('youtube-audio-player', {
          height: '100',
          width: '100',
          videoId: youtubeId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            loop: 1,
            playlist: youtubeId,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (!isSubscribed) return;
              playerRef.current = event.target;
              setIsReady(true);
              // Prepare initial soft volume and configure iframe isolation
              try {
                event.target.setVolume(45);
                event.target.setPlaybackQuality?.('small');
                const iframe = event.target.getIframe?.();
                if (iframe) {
                  iframe.setAttribute('tabindex', '-1');
                  iframe.setAttribute('aria-hidden', 'true');
                  iframe.blur?.();
                }
              } catch {}
              if (pendingPlayRef.current) {
                pendingPlayRef.current = false;
                event.target.playVideo();
                startVolumeFadeIn(event.target, false);
              }
            },
            onStateChange: (event) => {
              if (!isSubscribed) return;
              // 1 = playing, 2 = paused, 0 = ended, 3 = buffering
              if (event.data === 1) {
                setIsPlaying(true);
                // Ensure iframe cannot capture focus away from page
                try {
                  event.target.getIframe?.()?.blur?.();
                } catch {}
                if (document.activeElement?.tagName === 'IFRAME') {
                  window.focus();
                }
              } else if (event.data === 2 || event.data === 0) {
                setIsPlaying(false);
              }
            },
            onError: (err) => {
              console.warn('YouTube Player error:', err);
              if (!isSubscribed) return;
              setHasError(true);
              setIsPlaying(false);
            },
          },
        });
      } catch (err) {
        console.warn('Error instantiating YouTube player:', err);
      }
    };

    // Load YouTube API script if not already present
    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevCallback) prevCallback();
        if (isSubscribed) initPlayer();
      };

      if (!document.getElementById('youtube-iframe-api-tag')) {
        const tag = document.createElement('script');
        tag.id = 'youtube-iframe-api-tag';
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScript = document.getElementsByTagName('script')[0];
        if (firstScript && firstScript.parentNode) {
          firstScript.parentNode.insertBefore(tag, firstScript);
        } else {
          document.head.appendChild(tag);
        }
      }
    }

    return () => {
      isSubscribed = false;
      if (fadeTimerRef.current) {
        clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch {}
        playerRef.current = null;
      }
    };
  }, [youtubeId, startVolumeFadeIn]);

  // Fallback: HTML5 Audio if audioSrc is provided and no youtubeId
  const getAudio = useCallback(() => {
    if (youtubeId || !audioSrc) return null;
    if (!audioRef.current) {
      const audio = new Audio(audioSrc);
      audio.loop = true;
      audio.volume = 0.45;
      audio.addEventListener('canplaythrough', () => setIsReady(true));
      audio.addEventListener('ended', () => setIsPlaying(false));
      audioRef.current = audio;
    }
    return audioRef.current;
  }, [youtubeId, audioSrc]);

  // Toggle Play / Pause handler with soft volume fade-in
  const toggle = useCallback(() => {
    // 1. YouTube Player Mode
    if (youtubeId) {
      const player = playerRef.current;
      if (player && typeof player.playVideo === 'function') {
        if (isPlaying) {
          if (fadeTimerRef.current) {
            clearInterval(fadeTimerRef.current);
            fadeTimerRef.current = null;
          }
          player.pauseVideo();
          setIsPlaying(false);
        } else {
          player.playVideo();
          try {
            const iframe = player.getIframe?.();
            if (iframe) {
              iframe.setAttribute('tabindex', '-1');
              iframe.setAttribute('aria-hidden', 'true');
              iframe.blur?.();
            }
          } catch {}
          if (document.activeElement?.tagName === 'IFRAME') {
            window.focus();
          }
          setIsPlaying(true);
          startVolumeFadeIn(player, false);
        }
      } else {
        // Player not ready yet; queue playback as soon as onReady fires
        pendingPlayRef.current = !pendingPlayRef.current;
        setIsPlaying(pendingPlayRef.current);
      }
      return;
    }

    // 2. HTML5 Audio Mode
    const audio = getAudio();
    if (audio) {
      if (isPlaying) {
        if (fadeTimerRef.current) {
          clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
        }
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.play().then(() => {
          setIsPlaying(true);
          startVolumeFadeIn(audio, true);
        }).catch(() => {});
      }
    } else {
      setIsPlaying((prev) => !prev);
    }
  }, [youtubeId, isPlaying, getAudio, startVolumeFadeIn]);

  return {
    isPlaying,
    isReady,
    hasError,
    toggle,
    trackTitle: title || 'Bol Na Halke Halke (Flute Version)',
    hasMusic: Boolean(youtubeId || audioSrc),
  };
}
