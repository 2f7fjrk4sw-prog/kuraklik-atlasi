import type { MetricKey, ResolvedCountryData, WarmingLevel } from '../types/climate';
import {
  METRIC_META,
  formatMetricValue,
  getMetricColor,
  getStressCategoryTr,
} from '../utils/colorScales';
import { WarmingChart } from './WarmingChart';

interface CountryInspectorProps {
  country: ResolvedCountryData;
  metric: MetricKey;
  warmingLevel: WarmingLevel;
  onSelectLevel: (lvl: WarmingLevel) => void;
  onSelectMetric: (m: MetricKey) => void;
}

export function CountryInspector({
  country,
  metric,
  warmingLevel,
  onSelectLevel,
  onSelectMetric,
}: CountryInspectorProps) {
  const smVal = country.soilMoisture[warmingLevel];
  const cddDelta = country.cddDelta[warmingLevel];
  const cddTotal = country.cddBaseDays + cddDelta;
  const stressVal = country.waterStress[warmingLevel];

  const activeSeries =
    metric === 'soilMoisture'
      ? country.soilMoisture
      : metric === 'cdd'
        ? country.cddDelta
        : country.waterStress;

  const formatCoord = (lon: number, lat: number) => {
    const ns = lat >= 0 ? 'K' : 'G';
    const ew = lon >= 0 ? 'D' : 'B';
    return `${Math.abs(lat).toFixed(1)}°${ns} · ${Math.abs(lon).toFixed(1)}°${ew}`;
  };

  return (
    <aside className="inspector-panel" aria-label="Seçili ülke ve IPCC havza analizi">
      <div className="inspector-top">
        <div className="region-kicker">
          <span className="region-code-tag">IPCC AR6 · {country.region.code}</span>
          <span className="coords-tag">{formatCoord(country.centroid[0], country.centroid[1])}</span>
        </div>
        <h2 className="country-title">{country.nameTr}</h2>
        <p className="region-subtitle">
          {country.region.nameTr} — <span>{country.region.subtitleTr}</span>
        </p>
      </div>

      <div className="metric-triad" role="list">
        <button
          type="button"
          className={`triad-card ${metric === 'soilMoisture' ? 'is-selected' : ''}`}
          onClick={() => onSelectMetric('soilMoisture')}
        >
          <span className="triad-label">Toprak Nemi</span>
          <strong className="triad-value">
            <span
              className="color-pip"
              style={{ backgroundColor: getMetricColor('soilMoisture', smVal) }}
            />
            {formatMetricValue('soilMoisture', smVal)}
          </strong>
          <span className="triad-sub">1850–1900 bazına göre</span>
        </button>

        <button
          type="button"
          className={`triad-card ${metric === 'cdd' ? 'is-selected' : ''}`}
          onClick={() => onSelectMetric('cdd')}
        >
          <span className="triad-label">Ardışık Kurak Gün</span>
          <strong className="triad-value">
            <span
              className="color-pip"
              style={{ backgroundColor: getMetricColor('cdd', cddDelta) }}
            />
            {formatMetricValue('cdd', cddDelta)}
          </strong>
          <span className="triad-sub">Toplam ~{cddTotal} gün/yıl</span>
        </button>

        <button
          type="button"
          className={`triad-card ${metric === 'waterStress' ? 'is-selected' : ''}`}
          onClick={() => onSelectMetric('waterStress')}
        >
          <span className="triad-label">Su Stresi</span>
          <strong className="triad-value">
            <span
              className="color-pip"
              style={{ backgroundColor: getMetricColor('waterStress', stressVal) }}
            />
            {formatMetricValue('waterStress', stressVal)}
          </strong>
          <span className="triad-sub">{getStressCategoryTr(stressVal)}</span>
        </button>
      </div>

      <WarmingChart
        metric={metric}
        values={activeSeries}
        activeLevel={warmingLevel}
        onSelectLevel={onSelectLevel}
      />

      <div className="scientific-notes">
        <div className="confidence-bar">
          <span>CMIP6 Model Uyumu:</span>
          <strong>{country.region.confidence} Güven</strong>
        </div>

        {country.countryNoteTr && (
          <div className="note-block country-specific">
            <h3>Ülke Su Bütçesi Notu</h3>
            <p>{country.countryNoteTr}</p>
          </div>
        )}

        <div className="note-block">
          <h3>Fiziksel İklim Mekanizması ({country.region.code})</h3>
          <p>{country.region.mechanismTr}</p>
        </div>

        <div className="note-block">
          <h3>Saha ve Havza Etkisi</h3>
          <p>{country.region.impactNoteTr}</p>
        </div>
      </div>

      <div className="inspector-footer">
        <span>Katman: {METRIC_META[metric].sourceBadgeTr}</span>
      </div>
    </aside>
  );
}
