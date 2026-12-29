import { useEffect, useRef, useState } from 'react';
import weddingConfig from '../data/weddingConfig';
import '../styles/ScrollProgress.css';

export default function ScrollProgress() {
  const [scrollPercent, setScrollPercent] = useState(0);
  const rafRef = useRef(null);
  const { design } = weddingConfig;

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        setScrollPercent(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
        rafRef.current = null;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div
        className="scroll-progress__bar"
        style={{
          height: `${scrollPercent}%`,
          backgroundColor: design.colors.accent,
        }}
      />
    </div>
  );
}
