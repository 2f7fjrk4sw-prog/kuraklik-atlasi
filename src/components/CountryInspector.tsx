import { RCP_SCENARIOS, UN_FORECAST_TIMELINE } from '../data/unDroughtReports';
import type { ForecastHorizon, MetricKey, RcpScenario, ResolvedCountryData } from '../types/climate';
import { formatMetricValue, getStressCategoryTr } from '../utils/colorScales';
import { WarmingChart } from './WarmingChart';

interface CountryInspectorProps {
  country: ResolvedCountryData;
  metric: MetricKey;
  scenario: RcpScenario;
  horizon: ForecastHorizon;
  onSelectHorizon: (h: ForecastHorizon) => void;
  onSelectMetric: (m: MetricKey) => void;
  onOpenTable: () => void;
}

export function CountryInspector({
  country,
  metric,
  scenario,
  horizon,
  onSelectHorizon,
  onSelectMetric,
  onOpenTable,
}: CountryInspectorProps) {
  const { cmip5, waterStressPct } = country.getPoint(scenario, horizon);
  const scenMeta = RCP_SCENARIOS.find((s) => s.id === scenario)!;
  const milestone = UN_FORECAST_TIMELINE[horizon];

  return (
    <aside className="inspector-panel" aria-label="Seçili ülke gelecek kuraklık analizi">
      <div className="unigrid-heavy-rule" />

      <div className="inspector-header">
        <div className="inspector-meta-line">
          {milestone.yearLabel} ({milestone.windowLabel}) · {scenMeta.shortLabel}
        </div>
        <h2 className="country-title">{country.nameTr}</h2>
        <p className="region-subtitle">
          {country.region.nameTr} ({country.region.cmip5Column}) · Baz Yağış:{' '}
          <strong>{country.region.basePrecipMmYear} mm/yıl</strong>
        </p>
      </div>

      {/* 3 Ana Gösterge */}
      <div className="unigrid-metrics-row">
        <button
          type="button"
          className={`unigrid-metric-cell ${metric === 'droughtBalance' ? 'is-active' : ''}`}
          onClick={() => onSelectMetric('droughtBalance')}
        >
          <span className="cell-label">Kuraklık Dengesi</span>
          <strong className="cell-number">
            {formatMetricValue('droughtBalance', cmip5.droughtBalancePct)}
          </strong>
          <span className="cell-note">
            +{cmip5.tempDeltaC.toFixed(1)}°C ısınma etkisi
          </span>
        </button>

        <button
          type="button"
          className={`unigrid-metric-cell ${metric === 'precipChange' ? 'is-active' : ''}`}
          onClick={() => onSelectMetric('precipChange')}
        >
          <span className="cell-label">CMIP5 Yağış</span>
          <strong className="cell-number">
            {formatMetricValue('precipChange', cmip5.precipChangePct)}
          </strong>
          <span className="cell-note">
            {cmip5.dryingAgreementCount}/{cmip5.modelCount} model kurak
          </span>
        </button>

        <button
          type="button"
          className={`unigrid-metric-cell ${metric === 'waterStress' ? 'is-active' : ''}`}
          onClick={() => onSelectMetric('waterStress')}
        >
          <span className="cell-label">BM Su Stresi</span>
          <strong className="cell-number">
            {formatMetricValue('waterStress', waterStressPct)}
          </strong>
          <span className="cell-note">{getStressCategoryTr(waterStressPct)}</span>
        </button>
      </div>

      <WarmingChart
        country={country}
        metric={metric}
        scenario={scenario}
        activeHorizon={horizon}
        onSelectHorizon={onSelectHorizon}
      />

      <div className="unigrid-text-section">
        <div className="plain-note">
          <h3>BM 2030–2050 Gelecek Projeksiyonu</h3>
          <p>{country.region.unFutureNoteTr}</p>
        </div>

        {country.countryNoteTr && (
          <div className="plain-note">
            <h3>Ülke Risk Özeti</h3>
            <p>{country.countryNoteTr}</p>
          </div>
        )}

        <div className="plain-note">
          <h3>CMIP5 İklim Mekanizması</h3>
          <p>{country.region.mechanismTr}</p>
        </div>
      </div>

      <button type="button" className="swiss-cta-btn" onClick={onOpenTable}>
        Tüm CMIP5 Bölgesel Kuraklık Tablosunu Gör →
      </button>
    </aside>
  );
}
