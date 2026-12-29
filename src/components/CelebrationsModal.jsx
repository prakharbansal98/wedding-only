import React from 'react';
import weddingConfig from '../data/weddingConfig';
import { X, MapPin, Clock, Download } from 'lucide-react';
import '../styles/CelebrationsModal.css';

const CelebrationsModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const { events, couple, wedding } = weddingConfig;

  // Generate full calendar file (.ics)
  const downloadAllIcs = () => {
    const escapeICS = (s) =>
      (s || '')
        .replaceAll('\\', '\\\\')
        .replaceAll('\n', '\\n')
        .replaceAll(',', '\\,')
        .replaceAll(';', '\\;');

    const utcStamp = (dateStr, timeStr) => {
      const d = new Date(`${dateStr} ${timeStr || '9:00 PM'}`);
      if (isNaN(d.getTime())) return '20270204T153000Z';
      return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    };

    const calendar = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      `PRODID:-//${couple.bride.firstName} and ${couple.groom.firstName}//Wedding Invitation//EN`,
      'CALSCALE:GREGORIAN',
    ];

    events.forEach((ev, i) => {
      calendar.push(
        'BEGIN:VEVENT',
        `UID:wedding-${i}-${Date.now()}@wedding.invitation`,
        'DTSTAMP:20270101T000000Z',
        `DTSTART:${utcStamp(ev.date, ev.time)}`,
        `DTEND:${utcStamp(ev.date, '11:00 PM')}`,
        `SUMMARY:${escapeICS(`${couple.bride.firstName} & ${couple.groom.firstName} - ${ev.name}`)}`,
        `LOCATION:${escapeICS(ev.venue)}`,
        `DESCRIPTION:${escapeICS(ev.description)}`,
        'END:VEVENT'
      );
    });

    calendar.push('END:VCALENDAR');

    const blob = new Blob([calendar.join('\r\n') + '\r\n'], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${couple.bride.firstName}-${couple.groom.firstName}-wedding.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="celebrations-overlay" onClick={onClose}>
      <div
        className="celebrations-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebrations-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="celebrations-header">
          <div className="celebrations-titles">
            <span className="celebrations-eyebrow">The Wedding Festivities</span>
            <h2 id="celebrations-title">The Celebrations</h2>
            <p className="celebrations-subtitle">
              {wedding.displayDate} · {wedding.venue.name}, {wedding.venue.city}
            </p>
          </div>
          <button
            type="button"
            className="celebrations-close"
            onClick={onClose}
            aria-label="Close celebrations"
          >
            <X size={20} />
          </button>
        </header>

        <div className="celebrations-body">
          <div className="celebrations-actions-top">
            <button
              type="button"
              className="calendar-btn-primary"
              onClick={downloadAllIcs}
            >
              <Download size={15} />
              <span>Save all dates to calendar (.ics)</span>
            </button>
          </div>

          <ol className="celebrations-timeline">
            {events.map((event, index) => (
              <li key={index} className="celebration-item">
                <span className="celebration-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="celebration-content">
                  <div className="celebration-meta">
                    <span className="celebration-date">{event.date}</span>
                    <span className="celebration-time">
                      <Clock size={13} /> {event.time}
                    </span>
                  </div>
                  <h3 className="celebration-name">{event.name}</h3>
                  <p className="celebration-venue">
                    <MapPin size={13} /> {event.venue}
                  </p>
                  <p className="celebration-desc">{event.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="celebrations-footer">
            <p className="celebrations-note">
              We look forward to celebrating each special milestone with you.
            </p>
            <p className="celebrations-hashtag">{couple.hashtag}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CelebrationsModal;
