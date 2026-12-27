import type { MetricKey, WarmingLevel, WarmingValues } from '../types/climate';
import { WARMING_LEVELS } from '../data/ipccRegions';
import { formatMetricValue } from '../utils/colorScales';

interface WarmingChartProps {
  metric: MetricKey;
  values: WarmingValues;
  activeLevel: WarmingLevel;
  onSelectLevel: (level: WarmingLevel) => void;
}

export function WarmingChart({ metric, values, activeLevel, onSelectLevel }: WarmingChartProps) {
  const rawPoints = WARMING_LEVELS.map((lvl) => ({
    id: lvl.id,
    short: lvl.id === 'baseline' ? 'Bugün' : `+${lvl.id}°C`,
    val: values[lvl.id],
  }));

  const nums = rawPoints.map((p) => p.val);
  const minVal = Math.min(...nums, metric === 'soilMoisture' ? -25 : 0);
  const maxVal = Math.max(...nums, metric === 'soilMoisture' ? 5 : metric === 'cdd' ? 35 : 100);
  const span = Math.max(maxVal - minVal, 1);

  const width = 320;
  const height = 128;
  const padX = 28;
  const padTop = 24;
  const padBottom = 26;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const coords = rawPoints.map((pt, idx) => {
    const x = padX + (idx / (rawPoints.length - 1)) * innerW;
    const norm = (pt.val - minVal) / span;
    const y = padTop + (1 - norm) * innerH;
    return { ...pt, x, y };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const zeroY =
    minVal <= 0 && maxVal >= 0 ? padTop + (1 - (0 - minVal) / span) * innerH : null;

  return (
    <div className="unigrid-chart-section">
      <div className="unigrid-section-label">Isınma arttıkça nasıl değişiyor?</div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="warming-chart-svg"
        role="img"
        aria-label="Küresel ısınma seviyelerine göre değişim"
      >
        {zeroY !== null && (
          <line
            x1={padX - 6}
            x2={width - padX + 6}
            y1={zeroY}
            y2={zeroY}
            stroke="#CCCCCC"
            strokeDasharray="3 3"
            strokeWidth={1}
          />
        )}

        <polyline fill="none" stroke="#111111" strokeWidth={2} points={polyline} />

        {coords.map((pt) => {
          const isActive = pt.id === activeLevel;
          return (
            <g
              key={pt.id}
              onClick={() => onSelectLevel(pt.id)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 6 : 4}
                fill={isActive ? '#D8291C' : '#FFFFFF'}
                stroke={isActive ? '#D8291C' : '#111111'}
                strokeWidth={2}
              />
              <text
                x={pt.x}
                y={pt.y - 10}
                textAnchor="middle"
                className={`chart-val-label ${isActive ? 'is-active' : ''}`}
              >
                {formatMetricValue(metric, pt.val)}
              </text>
              <text
                x={pt.x}
                y={height - 6}
                textAnchor="middle"
                className={`chart-axis-label ${isActive ? 'is-active' : ''}`}
              >
                {pt.short}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
