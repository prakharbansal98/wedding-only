import React, { useState, useEffect } from 'react';

/**
 * Computes non-negative time remaining until target timestamp.
 * Returns { days, hours, minutes, seconds, isComplete }.
 */
function calculateTimeLeft(targetTimestamp) {
  const now = Date.now();
  const diff = targetTimestamp - now;

  if (Number.isNaN(targetTimestamp) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isComplete: false };
}

const pad2 = (num) => String(Math.max(0, num)).padStart(2, '0');

export default function CountdownTimer({ targetDate, weddingDayMessage = 'Today We Begin Forever' }) {
  const targetTimestamp = new Date(targetDate).getTime();
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetTimestamp));

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(targetTimestamp));

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetTimestamp));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetTimestamp]);

  if (timeLeft.isComplete) {
    return (
      <div className="countdown-celebration" role="status" aria-live="polite">
        <span className="countdown-celebration__ornament" aria-hidden="true">✳</span>
        <p className="countdown-celebration__message">{weddingDayMessage}</p>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: pad2(timeLeft.days) },
    { label: 'Hours', value: pad2(timeLeft.hours) },
    { label: 'Minutes', value: pad2(timeLeft.minutes) },
    { label: 'Seconds', value: pad2(timeLeft.seconds) },
  ];

  return (
    <div className="countdown-grid" role="timer" aria-label="Wedding Countdown">
      {units.map((unit) => (
        <div key={unit.label} className="countdown-unit">
          <span className="countdown-value">{unit.value}</span>
          <span className="countdown-label">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
