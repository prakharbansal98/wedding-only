import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import weddingConfig from '../data/weddingConfig';
import { FramePlayer } from '../utils/framePlayer';
import CelebrationsModal from './CelebrationsModal';
import CountdownTimer from './CountdownTimer';
import '../styles/CinematicJourney.css';

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

// Smoothstep ease curve for natural transitions
const smoothstep = (min, max, value) => {
  const x = clamp((value - min) / (max - min), 0, 1);
  return x * x * (3 - 2 * x);
};

const CinematicJourney = ({ onProgressUpdate, onFilmReady }) => {
  const { couple, families, wedding, cinematicJourney, events, invitation } = weddingConfig;
  const { chapters, framesBase, poster, skylineUrl } = cinematicJourney;

  const canvasRef = useRef(null);
  const journeyRef = useRef(null);
  const stageRef = useRef(null);
  const heroContentRef = useRef(null);
  const progressFillRef = useRef(null);
  const skylineRef = useRef(null);

  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [isCelebrationsOpen, setIsCelebrationsOpen] = useState(false);

  const starts = useMemo(() => chapters.map((c) => c.startTime), [chapters]);
  const duration = cinematicJourney.duration || 50.416667;
  const FPS = cinematicJourney.fps || 24;
  const FRAME = 1 / FPS;

  // Track mutable state in ref to ensure absolute render stability
  const stateRef = useRef({
    player: null,
    presented: 0,
    activeChapter: 0,
    filmReady: false,
    stageWidth: 0,
    stageHeight: 0,
    isCelebrationsOpen: false,
    starts,
    duration,
    FRAME,
    onProgressUpdate,
    onFilmReady,
  });

  stateRef.current.isCelebrationsOpen = isCelebrationsOpen;
  stateRef.current.starts = starts;
  stateRef.current.duration = duration;
  stateRef.current.FRAME = FRAME;
  stateRef.current.onProgressUpdate = onProgressUpdate;
  stateRef.current.onFilmReady = onFilmReady;

  // Real-time temple skyline vector occlusion for Slide 01
  // Progressively clips text at the temple canopy contour as the monument rises during scroll
  const updateHeroDepth = useCallback((time) => {
    const skyline = skylineRef.current;
    const stage = stageRef.current;
    if (!skyline || !stage) return;

    const heroNode = document.querySelector('.hero-depth');
    const heroContent = heroContentRef.current;
    if (!heroNode) return;

    if (time >= stateRef.current.starts[1]) {
      heroNode.style.clipPath = 'none';
      heroNode.style.webkitClipPath = 'none';
      if (heroContent) heroContent.style.transform = 'none';
      return;
    }

    const stageWidth = stateRef.current.stageWidth || stage.clientWidth || window.innerWidth;
    const stageHeight = stateRef.current.stageHeight || stage.clientHeight || window.innerHeight;
    if (!stageWidth || !stageHeight) return;

    const frameIdx = Math.min(
      skyline.frames.length - 1,
      Math.max(0, Math.floor(time * skyline.fps + 0.01))
    );
    const boundary = skyline.frames[frameIdx];
    if (!boundary) return;

    const scale = Math.max(stageWidth / skyline.width, stageHeight / skyline.height);
    const offsetX = (stageWidth - skyline.width * scale) / 2;
    const offsetY = (stageHeight - skyline.height * scale) / 2;
    const right = offsetX + skyline.width * scale;

    const topY = Math.min(offsetY, 0) - 200;
    const leftX = Math.min(offsetX, 0) - 200;
    const rightX = Math.max(right, stageWidth) + 200;

    const points = [
      `${leftX.toFixed(1)}px ${topY.toFixed(1)}px`,
      `${rightX.toFixed(1)}px ${topY.toFixed(1)}px`,
      `${rightX.toFixed(1)}px ${(offsetY + boundary[boundary.length - 1] * scale).toFixed(1)}px`,
    ];

    for (let x = boundary.length - 1; x >= 0; x--) {
      points.push(`${(offsetX + (x + 0.5) * scale).toFixed(2)}px ${(offsetY + boundary[x] * scale).toFixed(2)}px`);
    }
    points.push(`${leftX.toFixed(1)}px ${(offsetY + boundary[0] * scale).toFixed(1)}px`);

    const polyString = `polygon(${points.join(',')})`;
    heroNode.style.clipPath = polyString;
    heroNode.style.webkitClipPath = polyString;

    // Subtle 3D receding parallax depth as monument comes closer
    if (heroContent) {
      const depth = clamp(time / 5.5, 0, 1);
      heroContent.style.transform = `translate3d(0, ${(-depth * 20).toFixed(1)}px, 0) scale(${(1 - depth * 0.05).toFixed(3)})`;
    }
  }, []);

  // Compute smooth chapter opacities and subtle vertical motion
  const updateChapterVisuals = useCallback((time) => {
    stateRef.current.presented = time;
    const startList = stateRef.current.starts;

    // Determine current active chapter index
    const index = Math.max(
      0,
      startList.findLastIndex((start) => time >= start)
    );

    if (index !== stateRef.current.activeChapter) {
      stateRef.current.activeChapter = index;
      setActiveChapterIndex(index);
    }

    const copyNodes = document.querySelectorAll('.chapter-copy');
    if (!copyNodes.length) return;

    copyNodes.forEach((node, i) => {
      let opacity = 0;
      let translateY = 0;
      let scale = 1;

      if (i === 0) {
        // Chapter 01: The Beginning (Shreya & Prakhar)
        // Stays fully opaque until temple canopy has fully covered Slide 01, then hides before Chapter 02 (7.0s)
        if (time < 6.4) {
          opacity = 1;
        } else if (time >= 6.85) {
          opacity = 0;
        } else {
          opacity = 1 - smoothstep(6.4, 6.85, time);
        }
        translateY = 0;
        scale = 1;
      } else if (i === 1) {
        // Chapter 02: Wedding Countdown (starts at 7.0s)
        if (time < 5.2 || time > 15.5) {
          opacity = 0;
        } else if (time >= 5.2 && time < 7.5) {
          const inEase = smoothstep(5.2, 7.5, time);
          opacity = inEase;
          translateY = (1 - inEase) * 20;
        } else if (time >= 7.5 && time <= 12.8) {
          opacity = 1;
          translateY = 0;
        } else {
          const outEase = smoothstep(12.8, 15.5, time);
          opacity = 1 - outEase;
          translateY = -outEase * 24;
        }
      } else if (i === 2) {
        // Chapter 03: A Little About Us / The Light (starts at 15.5s)
        if (time < 14.0 || time > 26.5) {
          opacity = 0;
        } else if (time >= 14.0 && time < 16.5) {
          const inEase = smoothstep(14.0, 16.5, time);
          opacity = inEase;
          translateY = (1 - inEase) * 20;
        } else if (time >= 16.5 && time <= 23.5) {
          opacity = 1;
          translateY = 0;
        } else {
          const outEase = smoothstep(23.5, 26.5, time);
          opacity = 1 - outEase;
          translateY = -outEase * 24;
        }
      } else if (i === 3) {
        // Chapter 04: The Celebrations / The Gathering (starts at 26.5s)
        if (time < 24.5 || time > 37.0) {
          opacity = 0;
        } else if (time >= 24.5 && time < 27.5) {
          const inEase = smoothstep(24.5, 27.5, time);
          opacity = inEase;
          translateY = (1 - inEase) * 20;
        } else if (time >= 27.5 && time <= 34.0) {
          opacity = 1;
          translateY = 0;
        } else {
          const outEase = smoothstep(34.0, 37.0, time);
          opacity = 1 - outEase;
          translateY = -outEase * 24;
        }
      } else if (i === 4) {
        // Chapter 05: Venue Details (starts at 37.0s)
        if (time < 35.0 || time > 44.0) {
          opacity = 0;
        } else if (time >= 35.0 && time < 38.0) {
          const inEase = smoothstep(35.0, 38.0, time);
          opacity = inEase;
          translateY = (1 - inEase) * 20;
        } else if (time >= 38.0 && time <= 41.5) {
          opacity = 1;
          translateY = 0;
        } else {
          const outEase = smoothstep(41.5, 44.0, time);
          opacity = 1 - outEase;
          translateY = -outEase * 24;
        }
      } else if (i === 5) {
        // Chapter 06: The Promise & Invitation (starts at 44.0s)
        if (time < 42.5) {
          opacity = 0;
        } else if (time >= 42.5 && time < 45.0) {
          const inEase = smoothstep(42.5, 45.0, time);
          opacity = inEase;
          translateY = (1 - inEase) * 20;
        } else {
          opacity = 1;
          translateY = 0;
        }
      }

      // Apply computed styles directly
      node.style.opacity = String(opacity);
      node.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
      const isVisible = opacity > 0.02;
      node.classList.toggle('is-active', isVisible);
      node.setAttribute('aria-hidden', String(!isVisible));
      node.inert = !isVisible;
    });

    // Update real-time temple canopy occlusion
    updateHeroDepth(time);

    // Update bottom hairline scrub progress
    if (progressFillRef.current) {
      const progress = clamp(time / (stateRef.current.duration - stateRef.current.FRAME), 0, 1);
      progressFillRef.current.style.transform = `scaleX(${progress})`;
    }
  }, [updateHeroDepth]);

  // Synchronize window scroll offset with current frame
  const syncWindowScroll = useCallback(() => {
    const journey = journeyRef.current;
    if (!journey) return;
    const scrollStart = journey.offsetTop;
    const scrollDistance = Math.max(1, journey.offsetHeight - window.innerHeight);
    const expectedScrollY = Math.round(
      scrollStart + (stateRef.current.presented / (stateRef.current.duration - stateRef.current.FRAME)) * scrollDistance
    );
    const drift = window.scrollY - expectedScrollY;
    if (Math.abs(drift) > 36) {
      window.scrollTo({ top: expectedScrollY, behavior: 'instant' });
    }
  }, []);

  // Measure stage dimensions for responsive layout
  const measure = useCallback(() => {
    if (!journeyRef.current || !stageRef.current) return;
    stateRef.current.stageWidth = stageRef.current.clientWidth;
    stateRef.current.stageHeight = stageRef.current.clientHeight;
    stateRef.current.player?.resize();
    updateHeroDepth(stateRef.current.presented);
  }, [updateHeroDepth]);

  stateRef.current.measure = measure;
  stateRef.current.updateHeroDepth = updateHeroDepth;
  stateRef.current.updateChapterVisuals = updateChapterVisuals;
  stateRef.current.syncWindowScroll = syncWindowScroll;

  // Load vector skyline contour for temple canopy occlusion
  useEffect(() => {
    let isSubscribed = true;
    fetch(skylineUrl || '/frames/hero-skyline.json')
      .then((res) => {
        if (!res.ok) throw new Error('Skyline file unavailable');
        return res.json();
      })
      .then((data) => {
        if (!isSubscribed) return;
        skylineRef.current = data;
        stateRef.current.updateHeroDepth?.(stateRef.current.presented);
      })
      .catch((err) => {
        console.warn('Hero skyline contour unavailable:', err);
      });
    return () => {
      isSubscribed = false;
    };
  }, [skylineUrl]);

  // Initialize FramePlayer — runs strictly once on mount
  useEffect(() => {
    let isSubscribed = true;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const framePlayerInstance = new FramePlayer({
      canvas,
      framesBase,
      poster,
      onProgress(ratio, label) {
        stateRef.current.onProgressUpdate?.(ratio, label);
      },
      onFrame(time) {
        stateRef.current.updateChapterVisuals?.(time);
        stateRef.current.syncWindowScroll?.();
      },
      onReady() {
        if (!isSubscribed) return;
        stateRef.current.filmReady = true;
        stateRef.current.onFilmReady?.();
      },
      onError(err) {
        console.error('Frame player error:', err);
        if (!isSubscribed) return;
        stateRef.current.onFilmReady?.();
      },
    });

    stateRef.current.player = framePlayerInstance;
    stateRef.current.measure?.();

    framePlayerInstance.load();

    const handleResize = () => stateRef.current.measure?.();
    window.addEventListener('resize', handleResize);

    return () => {
      isSubscribed = false;
      window.removeEventListener('resize', handleResize);
      framePlayerInstance.dispose();
      stateRef.current.player = null;
    };
  }, [framesBase, poster]);

  // Check if user gestures should scrub the animation
  const inputAllowed = useCallback((e) => {
    if (!stateRef.current.filmReady || document.hidden) return false;
    // When Celebrations modal is open, let its internal content scroll natively
    if (stateRef.current.isCelebrationsOpen) return false;
    if (e?.target instanceof Element) {
      if (e.target.closest('.celebrations-modal, input, textarea, select')) {
        return false;
      }
    }
    return true;
  }, []);

  // Gesture handling: Desktop Wheel
  useEffect(() => {
    const handleWheel = (e) => {
      if (!inputAllowed(e) || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const dir = Math.sign(e.deltaY);
      stateRef.current.player?.intent(dir, 700);
      if (Math.abs(e.deltaY) > 75) {
        stateRef.current.player?.intent(dir, 700);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [inputAllowed]);

  // Gesture handling: Mobile Touch Swipe
  useEffect(() => {
    let touchStart = null;
    let pinch = false;
    let currentGestureDir = 0;

    const touchSample = (touches) => {
      const points = [...touches];
      const x = points.reduce((s, p) => s + p.clientX, 0) / points.length;
      const y = points.reduce((s, p) => s + p.clientY, 0) / points.length;
      const span =
        points.length === 2
          ? Math.hypot(points[0].clientX - points[1].clientX, points[0].clientY - points[1].clientY)
          : 0;
      return { x, y, span, count: points.length };
    };

    const handleTouchStart = (e) => {
      if (!inputAllowed(e) || e.touches.length > 2) return;
      touchStart = touchSample(e.touches);
      pinch = false;
      currentGestureDir = 0;
    };

    const handleTouchMove = (e) => {
      if (!touchStart || !inputAllowed(e) || !e.touches.length || e.touches.length > 2) return;
      const next = touchSample(e.touches);
      if (next.count !== touchStart.count) {
        touchStart = next;
        return;
      }

      if (next.count === 2 && Math.abs(next.span - touchStart.span) > 6) {
        pinch = true;
        stateRef.current.player?.stop();
      }
      if (pinch) {
        touchStart = next;
        return;
      }

      const dy = touchStart.y - next.y;
      const dx = touchStart.x - next.x;

      if (Math.abs(dy) >= Math.abs(dx) && Math.abs(dy) >= 1.5) {
        if (e.cancelable) e.preventDefault();
        currentGestureDir = Math.sign(dy);
        stateRef.current.player?.intent(currentGestureDir, 1100);
        if (Math.abs(dy) > 10) {
          stateRef.current.player?.intent(currentGestureDir, 1100);
        }
      }
      touchStart = next;
    };

    const handleTouchEnd = (e) => {
      if (e.touches.length) {
        touchStart = touchSample(e.touches);
        return;
      }
      if (!pinch && currentGestureDir) {
        stateRef.current.player?.intent(currentGestureDir, 900);
      }
      touchStart = null;
      pinch = false;
      currentGestureDir = 0;
    };

    const stage = stageRef.current;
    if (!stage) return;

    stage.addEventListener('touchstart', handleTouchStart, { passive: true });
    stage.addEventListener('touchmove', handleTouchMove, { passive: false });
    stage.addEventListener('touchend', handleTouchEnd, { passive: true });
    stage.addEventListener('touchcancel', () => {
      touchStart = null;
      pinch = false;
      stateRef.current.player?.stop();
    }, { passive: true });

    return () => {
      stage.removeEventListener('touchstart', handleTouchStart);
      stage.removeEventListener('touchmove', handleTouchMove);
      stage.removeEventListener('touchend', handleTouchEnd);
    };
  }, [inputAllowed]);

  // Gesture handling: Keyboard Navigation
  useEffect(() => {
    let keyTimer;
    const heldKeys = new Set();

    const handleKeyDown = (e) => {
      if (!inputAllowed(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, select')) return;

      let dir = ['ArrowDown', 'PageDown', 'End'].includes(e.key)
        ? 1
        : ['ArrowUp', 'PageUp', 'Home'].includes(e.key)
        ? -1
        : 0;

      if (e.code === 'Space') dir = e.shiftKey ? -1 : 1;
      if (!dir) return;

      e.preventDefault();
      heldKeys.add(e.code);
      stateRef.current.player?.intent(dir, 700);
      clearInterval(keyTimer);
      keyTimer = setInterval(() => stateRef.current.player?.intent(dir, 700), 160);
    };

    const handleKeyUp = (e) => {
      if (!heldKeys.delete(e.code)) return;
      if (!heldKeys.size) {
        clearInterval(keyTimer);
        stateRef.current.player?.stop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      clearInterval(keyTimer);
    };
  }, [inputAllowed]);

  // Jump to specific chapter via navigation
  const seekToChapter = (chapterIdx) => {
    const target = chapters[chapterIdx];
    if (!target) return;
    stateRef.current.player?.seek(target.startTime);
    stateRef.current.updateChapterVisuals?.(target.startTime);
    stateRef.current.syncWindowScroll?.();
  };

  const currentChapter = chapters[activeChapterIndex] || chapters[0];
  const venues = wedding.venues || [
    {
      eventLabel: 'Wedding Ceremony',
      name: wedding.venue.name,
      address: wedding.venue.address,
      mapUrl: wedding.venue.mapUrl,
    },
  ];

  return (
    <>
      <section className="journey" id="journey" ref={journeyRef}>
        <div className="journey-stage" ref={stageRef}>
          {/* ──────────────── TOP HEADER ──────────────── */}
          <header className="site-header">
            <div className="header-left">
              <a
                href="#top"
                className="monogram"
                aria-label={`${couple.bride.firstName} and ${couple.groom.firstName}`}
                onClick={(e) => {
                  e.preventDefault();
                  seekToChapter(0);
                }}
              >
                <span className="monogram__letter">{couple.bride.firstName[0]}</span>
                <span className="monogram__amp">&amp;</span>
                <span className="monogram__letter">{couple.groom.firstName[0]}</span>
              </a>
              <span className="header-place">
                A Wedding in {wedding.venue.city}
              </span>
            </div>

            <nav className="header-nav" aria-label="Main Navigation">
              <button
                type="button"
                className="nav-link-btn nav-link-desktop"
                onClick={() => seekToChapter(1)}
              >
                Countdown
              </button>
              <button
                type="button"
                className="nav-link-btn nav-link-desktop"
                onClick={() => seekToChapter(4)}
              >
                Venue
              </button>
              <button
                type="button"
                className="nav-link-btn highlight"
                onClick={() => setIsCelebrationsOpen(true)}
              >
                The Celebrations ↗
              </button>
            </nav>
          </header>

          {/* ──────────────── BACKGROUND FULL-SCREEN CANVAS ──────────────── */}
          <div className="film-region">
            <div className="film-border">
              <canvas
                id="journey-video"
                ref={canvasRef}
                role="img"
                aria-label="Continuous cinematic temple journey towards the ocean"
              />
            </div>
          </div>

          {/* ──────────────── FOREGROUND STORYTELLING OVERLAY ──────────────── */}
          <div className="copy-region" id="copy-region">
            {/* Stage 1: The Opening (Chapter 01) - Sky-positioned with Temple Skyline Occlusion */}
            <article
              className="chapter-copy hero-depth"
              data-start="0"
              data-name={chapters[0].name}
            >
              <div className="hero-content" ref={heroContentRef}>
                <p className="eyebrow">{chapters[0].eyebrow}</p>
                <h1>
                  <span>{couple.bride.firstName}</span>{' '}
                  <em className="hero-amp">&amp;</em>{' '}
                  <span>{couple.groom.firstName}</span>
                </h1>
                <p className="copy-tagline">
                  {chapters[0].tagline}
                </p>
                <div className="hero-meta-badge">
                  <p className="hero-date">{wedding.displayDate}</p>
                  <span className="hero-dot">·</span>
                  <p className="hero-venue">{wedding.venue.name}, {wedding.venue.city}</p>
                </div>
              </div>
            </article>

            {/* Stage 2: Wedding Countdown (Chapter 02) */}
            <article
              className="chapter-copy"
              data-start={chapters[1].startTime}
              data-name={chapters[1].name}
            >
              <div className="countdown-content-panel">
                <p className="eyebrow">{chapters[1].eyebrow}</p>
                <h2>
                  {chapters[1].title}
                  <br />
                  <em>{chapters[1].subtitle}</em>
                </h2>
                <CountdownTimer
                  targetDate={wedding.countdownTarget}
                  weddingDayMessage={wedding.weddingDayMessage}
                />
                <p className="countdown-note">{chapters[1].copyNote}</p>
              </div>
            </article>

            {/* Stage 3: Pre-Wedding Photo Showcase (Chapter 03) */}
            <article
              className="chapter-copy"
              data-start={chapters[2].startTime}
              data-name={chapters[2].name}
            >
              <div className="moments-content-panel">
                <p className="eyebrow">{chapters[2].eyebrow}</p>
                <h2>
                  {chapters[2].title}{' '}
                  <em>{chapters[2].subtitle}</em>
                </h2>
                <div className="moments-grid">
                  {weddingConfig.about.moments.map((m, idx) => (
                    <div key={idx} className="moment-card">
                      <div className="moment-card__media">
                        <img src={m.image} alt={m.alt} loading="eager" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {/* Stage 4: Wedding Celebrations (Chapter 04) */}
            <article
              className="chapter-copy"
              data-start={chapters[3].startTime}
              data-name={chapters[3].name}
            >
              <div className="celebrations-content-panel">
                <p className="eyebrow">{chapters[3].eyebrow}</p>
                <h2>
                  {chapters[3].title}
                  <br />
                  <em>{chapters[3].subtitle}</em>
                </h2>
                <div className="film-events-timeline">
                  {events.map((item, idx) => (
                    <div key={idx} className="film-event-row">
                      <span className="film-event-time">{item.date.split(',')[0]} · {item.time}</span>
                      <span className="film-event-name">{item.name}</span>
                      <span className="film-event-loc">{item.venue}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="film-action-btn gold"
                  onClick={() => setIsCelebrationsOpen(true)}
                >
                  View Complete Schedule &amp; Save Dates (.ics) ↗
                </button>
              </div>
            </article>

            {/* Stage 5: Venue Details (Chapter 05) */}
            <article
              className="chapter-copy"
              data-start={chapters[4].startTime}
              data-name={chapters[4].name}
            >
              <div className="venue-content-panel">
                <p className="eyebrow">{chapters[4].eyebrow}</p>
                <h2>
                  {chapters[4].title}
                  <br />
                  <em>{chapters[4].subtitle}</em>
                </h2>
                <p className="venue-desc">{chapters[4].copyNote || wedding.venue.description}</p>
                <div className={`venues-list ${venues.length > 1 ? 'is-multi' : ''}`}>
                  {venues.map((v, idx) => (
                    <div key={idx} className="venue-badge">
                      <span className="venue-event-tag">{v.eventLabel}</span>
                      <span className="venue-name">{v.name}</span>
                      <span className="venue-address">{v.address}</span>
                      <a
                        href={v.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="film-action-btn outline venue-map-link"
                      >
                        Directions in Google Maps ↗
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {/* Stage 6: Bride & Groom Family Details (Chapter 06) */}
            <article
              className="chapter-copy"
              data-start={chapters[5].startTime}
              data-name={chapters[5].name}
            >
              <div className="promise-content-panel">
                <p className="eyebrow">{chapters[5].eyebrow || invitation.heading}</p>
                <div className="families-showcase">
                  <section className="family-section family-section--bride" aria-label="Bride's Family">
                    <span className="family-role">{families.bride.role}</span>
                    <h2 className="family-person-name">{families.bride.name}</h2>
                    <span className="family-ornament" aria-hidden="true">✳</span>
                    <p className="family-relation">{families.bride.parentRelation}</p>
                    <p className="family-names">{families.bride.parents}</p>
                    <p className="family-relation">{families.bride.grandparentRelation}</p>
                    <p className="family-names">{families.bride.grandparents}</p>
                    {families.bride.compliments && (
                      <p className="family-compliments">
                        <span className="family-compliments__label">{families.bride.complimentsLabel}</span>{' '}
                        <span className="family-compliments__name">{families.bride.compliments}</span>
                      </p>
                    )}
                  </section>

                  <div className="families-divider" aria-hidden="true" />

                  <section className="family-section family-section--groom" aria-label="Groom's Family">
                    <span className="family-role">{families.groom.role}</span>
                    <h2 className="family-person-name">{families.groom.name}</h2>
                    <span className="family-ornament" aria-hidden="true">✳</span>
                    <p className="family-relation">{families.groom.parentRelation}</p>
                    <p className="family-names">{families.groom.parents}</p>
                    <p className="family-relation">{families.groom.grandparentRelation}</p>
                    <p className="family-names">{families.groom.grandparents}</p>
                  </section>
                </div>

                <div className="promise-footer">
                  <p className="wedding-hashtag">{couple.hashtag}</p>
                  <button
                    type="button"
                    className="film-action-btn text-only"
                    onClick={() => setIsCelebrationsOpen(true)}
                  >
                    {chapters[5].detailsLinkText || 'View Wedding Details & Timings ↓'}
                  </button>
                </div>
              </div>
            </article>
          </div>

          {/* ──────────────── VERTICAL CHAPTER NAV (RIGHT RAIL) ──────────────── */}
          <nav className="chapter-nav" aria-label="Film chapters">
            {chapters.map((chap, idx) => (
              <button
                key={chap.id}
                type="button"
                className={`chapter-nav-btn ${idx === activeChapterIndex ? 'is-active' : ''}`}
                onClick={() => seekToChapter(idx)}
                aria-label={`Jump to chapter ${chap.number}: ${chap.name}`}
              >
                <span className="chapter-step-num">{chap.number}</span>
                <span className="chapter-step-name">{chap.name}</span>
              </button>
            ))}
          </nav>

          {/* ──────────────── BOTTOM STATUS BAR ──────────────── */}
          <footer className="journey-status">
            <div className="status-progress-track">
              <div
                className="status-progress-fill"
                id="progress-fill"
                ref={progressFillRef}
              />
            </div>

            <div className="status-info">
              <div className="status-chapter-meta">
                <span className="status-chapter-num">
                  {currentChapter.number}
                </span>
                <span className="status-divider">/</span>
                <span className="status-chapter-name">
                  {currentChapter.name.toUpperCase()}
                </span>
              </div>

              <button
                type="button"
                className="status-scroll-cue"
                onClick={() => {
                  if (activeChapterIndex === chapters.length - 1) {
                    seekToChapter(0);
                  } else {
                    seekToChapter(activeChapterIndex + 1);
                  }
                }}
              >
                <span>
                  {activeChapterIndex === chapters.length - 1
                    ? 'Back to the beginning '
                    : 'Scroll to unfold '}
                </span>
                <span className="arrow-indicator">
                  {activeChapterIndex === chapters.length - 1 ? '↑' : '↓'}
                </span>
              </button>
            </div>
          </footer>
        </div>
      </section>

      {/* Celebrations schedule modal */}
      <CelebrationsModal
        isOpen={isCelebrationsOpen}
        onClose={() => setIsCelebrationsOpen(false)}
      />
    </>
  );
};

export default CinematicJourney;
