import { useState, useEffect } from 'react';
import weddingConfig from '../data/weddingConfig';
import '../styles/LoadingScreen.css';

export default function LoadingScreen({ progressRatio = 0, statusLabel = 'Preparing your journey…', onComplete, isReady = false }) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const { couple, design } = weddingConfig;

  useEffect(() => {
    const target = isReady ? 100 : Math.min(99, Math.round(progressRatio * 100));
    const step = isReady ? 4 : 1;
    const timer = setInterval(() => {
      setDisplayProgress((prev) => {
        if (prev < target) {
          return Math.min(target, prev + step);
        }
        return prev;
      });
    }, 16);

    return () => clearInterval(timer);
  }, [progressRatio, isReady]);

  useEffect(() => {
    if (isReady && displayProgress >= 100 && !isExiting) {
      const exitTimer = setTimeout(() => {
        setIsExiting(true);
        const doneTimer = setTimeout(() => {
          onComplete?.();
        }, 800);
        return () => clearTimeout(doneTimer);
      }, 300);
      return () => clearTimeout(exitTimer);
    }
  }, [isReady, displayProgress, isExiting, onComplete]);

  return (
    <div
      className={`loading-screen ${isExiting ? 'loading-screen--exit' : ''}`}
      style={{
        '--color-accent': design.colors.accent,
        '--color-dark': design.colors.dark,
        '--color-white': design.colors.white,
        '--font-heading': design.fonts.heading,
        '--font-body': design.fonts.body,
        '--font-script': design.fonts.script,
      }}
    >
      <div className="loading-screen__content">
        <div className="loading-screen__ornament">✳</div>
        <p className="loading-screen__label" style={{ fontFamily: design.fonts.body }}>
          The wedding of
        </p>
        <h1 className="loading-screen__names" style={{ fontFamily: design.fonts.heading }}>
          {couple.bride.firstName}
          <span className="loading-screen__ampersand" style={{ fontFamily: design.fonts.script }}>
            &amp;
          </span>
          {couple.groom.firstName}
        </h1>

        <div className="loading-screen__progress-container">
          <div
            className="loading-screen__progress-bar"
            style={{ width: `${displayProgress}%`, backgroundColor: design.colors.accent }}
          />
        </div>

        <div className="loading-screen__footer-meta">
          <p className="loading-screen__status-msg">
            {statusLabel || 'Preparing your journey…'}
          </p>
          <p className="loading-screen__percent" style={{ fontFamily: design.fonts.body }}>
            {displayProgress}%
          </p>
        </div>
      </div>
    </div>
  );
}
