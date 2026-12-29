import { useState, useCallback } from 'react';
import LoadingScreen from './components/LoadingScreen';
import CinematicJourney from './components/CinematicJourney';
import MusicPlayer from './components/MusicPlayer';
import './styles/global.css';

export default function App() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadingLabel, setLoadingLabel] = useState('Preparing your journey…');
  const [isFilmReady, setIsFilmReady] = useState(false);
  const [isLoadingComplete, setIsLoadingComplete] = useState(false);

  const handleProgressUpdate = useCallback((ratio, label) => {
    setLoadProgress(ratio);
    if (label) setLoadingLabel(label);
  }, []);

  const handleFilmReady = useCallback(() => {
    setIsFilmReady(true);
  }, []);

  return (
    <div className="wedding-app">
      {!isLoadingComplete && (
        <LoadingScreen
          progressRatio={loadProgress}
          statusLabel={loadingLabel}
          isReady={isFilmReady}
          onComplete={() => setIsLoadingComplete(true)}
        />
      )}

      <main id="top">
        <CinematicJourney
          onProgressUpdate={handleProgressUpdate}
          onFilmReady={handleFilmReady}
        />
      </main>

      <MusicPlayer />
    </div>
  );
}
