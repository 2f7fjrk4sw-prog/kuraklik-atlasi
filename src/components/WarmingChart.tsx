import type { MetricKey, WarmingLevel, WarmingValues } from '../types/climate';
import { WARMING_LEVELS } from '../data/ipccRegions';
import { formatMetricValue, getMetricColor } from '../utils/colorScales';

interface WarmingChartProps {
  metric: MetricKey;
  values: WarmingValues;
  activeLevel: WarmingLevel;
  onSelectLevel: (level: WarmingLevel) => void;
}

export function WarmingChart({ metric, values, activeLevel, onSelectLevel }: WarmingChartProps) {
  const levels = WARMING_LEVELS;
  const rawPoints = levels.map((lvl) => ({
    id: lvl.id,
    short: lvl.id === 'baseline' ? 'Baz' : `+${lvl.id}°`,
    val: values[lvl.id],
  }));

  const nums = rawPoints.map((p) => p.val);
  // Toprak neminde değerler çoğunlukla negatif olduğu için görsel olarak kuraklaşma şiddetini net göstermek üzere gerçek ölçek kuruyoruz
  const minVal = Math.min(...nums, metric === 'soilMoisture' ? -25 : 0);
  const maxVal = Math.max(...nums, metric === 'soilMoisture' ? 5 : metric === 'cdd' ? 35 : 100);
  const span = Math.max(maxVal - minVal, 1);

  const width = 320;
  const height = 132;
  const padX = 28;
  const padTop = 24;
  const padBottom = 28;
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
    <div className="warming-chart-box">
      <div className="warming-chart-header">
        <span>Isınma Eşiğine Göre Seyir (CMIP6)</span>
        <span className="mono-hint">Noktaya tıklayarak senaryo değiştir</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="warming-chart-svg"
        role="img"
        aria-label="Küresel ısınma seviyelerine göre değişim grafiği"
      >
        {zeroY !== null && (
          <line
            x1={padX - 6}
            x2={width - padX + 6}
            y1={zeroY}
            y2={zeroY}
            stroke="rgba(232, 225, 211, 0.2)"
            strokeDasharray="3 3"
            strokeWidth={1}
          />
        )}

        <polyline
          fill="none"
          stroke="rgba(232, 225, 211, 0.45)"
          strokeWidth={2}
          points={polyline}
        />

        {coords.map((pt) => {
          const isActive = pt.id === activeLevel;
          const color = getMetricColor(metric, pt.val);
          return (
            <g
              key={pt.id}
              className="chart-node"
              onClick={() => onSelectLevel(pt.id)}
              style={{ cursor: 'pointer' }}
            >
              {isActive && (
                <line
                  x1={pt.x}
                  x2={pt.x}
                  y1={padTop - 4}
                  y2={height - padBottom + 4}
                  stroke="rgba(242, 237, 226, 0.28)"
                  strokeWidth={1}
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 6.5 : 4.5}
                fill={color}
                stroke={isActive ? '#F5F0E6' : '#121C24'}
                strokeWidth={isActive ? 2 : 1.4}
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
                y={height - 8}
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
