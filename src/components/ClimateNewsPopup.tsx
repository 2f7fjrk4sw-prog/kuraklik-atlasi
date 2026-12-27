import { useEffect, useState } from 'react';
import { CLIMATE_NEWS_FEED } from '../data/climateNews';

const ROTATE_INTERVAL_MS = 16000;

export function ClimateNewsPopup() {
  const [index, setIndex] = useState(0);
  const [minimized, setMinimized] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (minimized || paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % CLIMATE_NEWS_FEED.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [minimized, paused]);

  const item = CLIMATE_NEWS_FEED[index];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + CLIMATE_NEWS_FEED.length) % CLIMATE_NEWS_FEED.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % CLIMATE_NEWS_FEED.length);
  };

  if (minimized) {
    return (
      <button
        type="button"
        className="news-popup-minimized"
        onClick={() => setMinimized(false)}
        aria-label="İklim haberleri kutusunu aç"
      >
        <span className="news-red-square" />
        <strong>İklim Gündemi ({CLIMATE_NEWS_FEED.length})</strong>
        <span>Aç +</span>
      </button>
    );
  }

  return (
    <aside
      className="news-popup-card"
      aria-live="polite"
      aria-label="Anlık iklim krizi haberleri"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="news-popup-top">
        <div className="news-kicker-group">
          <span className="news-live-tag">İKLİM GÜNDEMİ</span>
          <span className="news-loc-tag">{item.locationTag}</span>
        </div>

        <div className="news-top-right">
          <span className="news-counter">
            {index + 1} / {CLIMATE_NEWS_FEED.length}
          </span>
          <button
            type="button"
            className="news-collapse-btn"
            onClick={() => setMinimized(true)}
            title="Haber kutusunu küçült"
            aria-label="Haber kutusunu küçült"
          >
            −
          </button>
        </div>
      </div>

      <h3 className="news-popup-title">{item.titleTr}</h3>
      <p className="news-popup-summary">{item.summaryTr}</p>

      <div className="news-popup-footer">
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="news-source-link"
        >
          Kaynak: {item.sourceName} ↗
        </a>

        <div className="news-step-btns" role="group" aria-label="Haber geçiş butonları">
          <button type="button" onClick={handlePrev} aria-label="Önceki haber">
            ‹
          </button>
          <button type="button" onClick={handleNext} aria-label="Sonraki haber">
            ›
          </button>
        </div>
      </div>
    </aside>
  );
}
