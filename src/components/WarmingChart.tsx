import { HORIZON_ORDER } from '../data/unDroughtReports';
import type { ForecastHorizon, MetricKey, RcpScenario, ResolvedCountryData } from '../types/climate';
import { formatMetricValue, getCountryMetricValue } from '../utils/colorScales';

interface WarmingChartProps {
  country: ResolvedCountryData;
  metric: MetricKey;
  scenario: RcpScenario;
  activeHorizon: ForecastHorizon;
  onSelectHorizon: (h: ForecastHorizon) => void;
}

export function WarmingChart({
  country,
  metric,
  scenario,
  activeHorizon,
  onSelectHorizon,
}: WarmingChartProps) {
  const activePoints = HORIZON_ORDER.map((h) => ({
    id: h,
    short: h === '2025' ? 'Bugün' : h,
    val: getCountryMetricValue(country, metric, scenario, h),
  }));

  // Karşılaştırma için düşük emisyon (RCP 2.6) referans çizgisi
  const rcp26Points = HORIZON_ORDER.map((h) => ({
    id: h,
    val: getCountryMetricValue(country, metric, 'rcp26', h),
  }));

  const allNums = [...activePoints.map((p) => p.val), ...rcp26Points.map((p) => p.val)];
  const minVal = Math.min(...allNums, metric === 'waterStress' ? 0 : -22);
  const maxVal = Math.max(...allNums, metric === 'waterStress' ? 100 : 8);
  const span = Math.max(maxVal - minVal, 1);

  const width = 320;
  const height = 132;
  const padX = 28;
  const padTop = 24;
  const padBottom = 26;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const toXY = (val: number, idx: number) => {
    const x = padX + (idx / (HORIZON_ORDER.length - 1)) * innerW;
    const norm = (val - minVal) / span;
    const y = padTop + (1 - norm) * innerH;
    return { x, y };
  };

  const coords = activePoints.map((pt, idx) => ({ ...pt, ...toXY(pt.val, idx) }));
  const rcp26Coords = rcp26Points.map((pt, idx) => toXY(pt.val, idx));

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const rcp26Line = rcp26Coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  const zeroY =
    minVal <= 0 && maxVal >= 0 ? padTop + (1 - (0 - minVal) / span) * innerH : null;

  return (
    <div className="unigrid-chart-section">
      <div className="chart-header-split">
        <span className="unigrid-section-label">2025 – 2085 Gelecek Tahmin Eğrisi</span>
        {scenario !== 'rcp26' && <span className="chart-compare-hint">Kesikli çizgi: RCP 2.6</span>}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="warming-chart-svg"
        role="img"
        aria-label="Yıllara göre gelecek kuraklık projeksiyonu"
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

        {scenario !== 'rcp26' && (
          <polyline
            fill="none"
            stroke="#1F8A70"
            strokeDasharray="4 3"
            strokeWidth={1.6}
            points={rcp26Line}
          />
        )}

        <polyline fill="none" stroke="#111111" strokeWidth={2} points={polyline} />

        {coords.map((pt) => {
          const isActive = pt.id === activeHorizon;
          return (
            <g
              key={pt.id}
              onClick={() => onSelectHorizon(pt.id)}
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
