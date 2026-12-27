import type { MetricKey, ResolvedCountryData, WarmingLevel } from '../types/climate';
import { formatMetricValue, getStressCategoryTr } from '../utils/colorScales';
import { WarmingChart } from './WarmingChart';

interface CountryInspectorProps {
  country: ResolvedCountryData;
  metric: MetricKey;
  warmingLevel: WarmingLevel;
  onSelectLevel: (lvl: WarmingLevel) => void;
  onSelectMetric: (m: MetricKey) => void;
  onJumpToGames: () => void;
}

export function CountryInspector({
  country,
  metric,
  warmingLevel,
  onSelectLevel,
  onSelectMetric,
  onJumpToGames,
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

  const levelText =
    warmingLevel === 'baseline' ? 'Bugün (~+1.1°C)' : `+${warmingLevel}°C Küresel Isınma`;

  return (
    <aside className="inspector-panel" aria-label="Seçili ülke verileri">
      <div className="unigrid-heavy-rule" />

      <div className="inspector-header">
        <div className="inspector-meta-line">{levelText}</div>
        <h2 className="country-title">{country.nameTr}</h2>
        <p className="region-subtitle">{country.region.nameTr}</p>
      </div>

      {/* 3 Ana Sayı: Yalın Vignelli Tablo Hücreleri */}
      <div className="unigrid-metrics-row">
        <button
          type="button"
          className={`unigrid-metric-cell ${metric === 'soilMoisture' ? 'is-active' : ''}`}
          onClick={() => onSelectMetric('soilMoisture')}
        >
          <span className="cell-label">Toprak Nemi</span>
          <strong className="cell-number">{formatMetricValue('soilMoisture', smVal)}</strong>
          <span className="cell-note">Topraktaki su</span>
        </button>

        <button
          type="button"
          className={`unigrid-metric-cell ${metric === 'cdd' ? 'is-active' : ''}`}
          onClick={() => onSelectMetric('cdd')}
        >
          <span className="cell-label">Kurak Gün</span>
          <strong className="cell-number">{formatMetricValue('cdd', cddDelta)}</strong>
          <span className="cell-note">Yılda ~{cddTotal} gün</span>
        </button>

        <button
          type="button"
          className={`unigrid-metric-cell ${metric === 'waterStress' ? 'is-active' : ''}`}
          onClick={() => onSelectMetric('waterStress')}
        >
          <span className="cell-label">Su Stresi</span>
          <strong className="cell-number">{formatMetricValue('waterStress', stressVal)}</strong>
          <span className="cell-note">{getStressCategoryTr(stressVal)}</span>
        </button>
      </div>

      <WarmingChart
        metric={metric}
        values={activeSeries}
        activeLevel={warmingLevel}
        onSelectLevel={onSelectLevel}
      />

      <div className="unigrid-text-section">
        {country.countryNoteTr && (
          <div className="plain-note">
            <h3>Yerel Durum</h3>
            <p>{country.countryNoteTr}</p>
          </div>
        )}

        <div className="plain-note">
          <h3>Neden Kuruyor?</h3>
          <p>{country.region.mechanismTr}</p>
        </div>

        <div className="plain-note">
          <h3>Günlük Hayata Etkisi</h3>
          <p>{country.region.impactNoteTr}</p>
        </div>
      </div>

      <button type="button" className="swiss-cta-btn" onClick={onJumpToGames}>
        Mini Oyunlarla Kendini Dene →
      </button>
    </aside>
  );
}
