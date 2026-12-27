import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { CLIMATE_NEWS_FEED } from '../data/climateNews';

const ROTATE_INTERVAL_MS = 16000;

interface Pos {
  x: number;
  y: number;
}

// Kartın ekran dışına taşmasını engelleyen sınırlandırma
function clampToViewport(x: number, y: number, w: number, h: number): Pos {
  const maxX = Math.max(0, window.innerWidth - w - 8);
  const maxY = Math.max(0, window.innerHeight - h - 8);
  return {
    x: Math.min(Math.max(8, x), maxX),
    y: Math.min(Math.max(8, y), maxY),
  };
}

export function ClimateNewsPopup() {
  const [index, setIndex] = useState(0);
  const [minimized, setMinimized] = useState(() => window.innerWidth <= 720);
  const [paused, setPaused] = useState(false);
  // null iken CSS'teki varsayılan konum (sol alt) kullanılır
  const [pos, setPos] = useState<Pos | null>(null);
  const [dragging, setDragging] = useState(false);

  const boxRef = useRef<HTMLDivElement | null>(null);
  const dragOffset = useRef<Pos>({ x: 0, y: 0 });

  useEffect(() => {
    if (minimized || paused || dragging) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % CLIMATE_NEWS_FEED.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [minimized, paused, dragging]);

  // Pencere boyutu değişince kartı görünür alanda tut
  useEffect(() => {
    const onResize = () => {
      const el = boxRef.current;
      if (!el || !pos) return;
      setPos(clampToViewport(pos.x, pos.y, el.offsetWidth, el.offsetHeight));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [pos]);

  const handleDragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Butonlara ve bağlantılara tıklamada sürükleme başlatma
    if ((e.target as HTMLElement).closest('button, a')) return;
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setPos({ x: rect.left, y: rect.top });
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const el = boxRef.current;
    if (!el) return;
    setPos(
      clampToViewport(
        e.clientX - dragOffset.current.x,
        e.clientY - dragOffset.current.y,
        el.offsetWidth,
        el.offsetHeight
      )
    );
  };

  const handleDragEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const item = CLIMATE_NEWS_FEED[index];

  const positionStyle = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px`, bottom: 'auto' }
    : undefined;

  const dragHandlers = {
    onPointerDown: handleDragStart,
    onPointerMove: handleDragMove,
    onPointerUp: handleDragEnd,
    onPointerCancel: handleDragEnd,
  };

  if (minimized) {
    return (
      <div
        ref={boxRef}
        className={`news-popup-minimized ${dragging ? 'is-dragging' : ''}`}
        style={positionStyle}
        {...dragHandlers}
      >
        <span className="news-drag-grip" aria-hidden="true">⠿</span>
        <span className="news-red-square" />
        <strong>İklim Gündemi ({CLIMATE_NEWS_FEED.length})</strong>
        <button
          type="button"
          className="news-open-btn"
          onClick={() => setMinimized(false)}
          aria-label="İklim haberleri kutusunu aç"
        >
          Aç +
        </button>
      </div>
    );
  }

  return (
    <aside
      ref={boxRef}
      className={`news-popup-card ${dragging ? 'is-dragging' : ''}`}
      style={positionStyle}
      aria-live="polite"
      aria-label="Anlık iklim krizi haberleri"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Sürükleme tutamağı: kartın üst şeridinden tutup taşınır */}
      <div className="news-popup-top news-drag-handle" title="Taşımak için sürükle" {...dragHandlers}>
        <div className="news-kicker-group">
          <span className="news-drag-grip" aria-hidden="true">⠿</span>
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
        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="news-source-link">
          Kaynak: {item.sourceName} ↗
        </a>

        <div className="news-step-btns" role="group" aria-label="Haber geçiş butonları">
          <button
            type="button"
            onClick={() =>
              setIndex((prev) => (prev - 1 + CLIMATE_NEWS_FEED.length) % CLIMATE_NEWS_FEED.length)
            }
            aria-label="Önceki haber"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % CLIMATE_NEWS_FEED.length)}
            aria-label="Sonraki haber"
          >
            ›
          </button>
        </div>
      </div>
    </aside>
  );
}
