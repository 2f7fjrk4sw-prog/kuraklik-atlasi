import { SIMPLE_SCENARIOS, UN_FORECAST_TIMELINE } from '../data/unDroughtReports';
import type { ForecastHorizon, MetricKey, RcpScenario, ResolvedCountryData } from '../types/climate';
import { isPastHorizon } from '../data/ipccRegions';
import { formatTempDelta, getPlainDroughtLabel, getStressCategoryTr } from '../utils/colorScales';

interface CountryInspectorProps {
  country: ResolvedCountryData;
  metric: MetricKey;
  scenario: RcpScenario;
  horizon: ForecastHorizon;
  onSelectMetric: (m: MetricKey) => void;
  onJumpToGames: () => void;
}

export function CountryInspector({
  country,
  metric,
  scenario,
  horizon,
  onSelectMetric,
  onJumpToGames,
}: CountryInspectorProps) {
  const { cmip5, waterStressPct } = country.getPoint(scenario, horizon);
  const scenMeta = SIMPLE_SCENARIOS.find((s) => s.id === scenario)!;
  const milestone = UN_FORECAST_TIMELINE[horizon];
  const droughtStatus = getPlainDroughtLabel(cmip5.droughtBalancePct);

  // 2085 yılı için Önlem Alınırsa vs Önlem Alınmazsa sade kıyaslaması
  const goodFuture = country.getPoint('rcp26', '2085');
  const badFuture = country.getPoint('rcp85', '2085');

  const rainText =
    Math.abs(cmip5.precipChangePct) < 1
      ? 'Değişim yok'
      : cmip5.precipChangePct < 0
        ? `%${Math.abs(Math.round(cmip5.precipChangePct))} daha az`
        : `%${Math.round(cmip5.precipChangePct)} daha fazla`;

  const cleanText = (txt: string) =>
    txt
      .replace(/BM [A-ZÇĞİÖŞÜa-zçğıöşü()"-]+\s*rapor(lar)?ına göre\s*/gi, '')
      .replace(/CMIP5\s*\(?20\/20 model\)?\s*/gi, '')
      .replace(/CMIP5 modellerin(de|in tamamında|e göre)\s*/gi, '');

  const isPast = isPastHorizon(horizon);
  const summarySentence = isPast
    ? `${horizon} civarında bu bölge, 1986–2005 ortalamasına göre ${formatTempDelta(cmip5.tempDeltaC).toLocaleLowerCase('tr').replace('°c', '°C')}di. Yıllık yağmur: ${rainText.toLocaleLowerCase('tr')}. Rakamlar ölçüm değil, ${cmip5.modelCount} iklim modelinin geçmiş hesabıdır.`
    : country.countryNoteTr
    ? cleanText(country.countryNoteTr)
    : cleanText(country.region.unFutureNoteTr);

  return (
    <aside className="inspector-panel" aria-label="Seçili ülke özeti">
      <div className="unigrid-heavy-rule" />

      <div className="inspector-header">
        <div className="inspector-meta-line">
          {milestone.yearLabel} · {isPast ? 'Geçmiş' : scenMeta.labelTr}
        </div>
        <h2 className="country-title">{country.nameTr}</h2>
        <p className="region-subtitle">{droughtStatus.label}</p>
      </div>

      {/* 3 Sade ve Büyük Bilgi Satırı */}
      <div className="simple-facts-list">
        <button
          type="button"
          className={`simple-fact-row ${metric === 'droughtBalance' ? 'is-selected' : ''}`}
          onClick={() => onSelectMetric('droughtBalance')}
        >
          <span className="fact-name">{isPast ? 'Sıcaklık Farkı' : 'Sıcaklık Artışı'}</span>
          <strong className="fact-val">{formatTempDelta(cmip5.tempDeltaC)}</strong>
        </button>

        <button
          type="button"
          className={`simple-fact-row ${metric === 'precipChange' ? 'is-selected' : ''}`}
          onClick={() => onSelectMetric('precipChange')}
        >
          <span className="fact-name">Yıllık Yağmurlar</span>
          <strong className={`fact-val ${cmip5.precipChangePct < -3 ? 'text-red' : ''}`}>
            {rainText}
          </strong>
        </button>

        <button
          type="button"
          className={`simple-fact-row ${metric === 'waterStress' ? 'is-selected' : ''}`}
          onClick={() => onSelectMetric('waterStress')}
          disabled={isPast}
        >
          <span className="fact-name">Su Durumu</span>
          <strong className={`fact-val ${waterStressPct !== null && waterStressPct >= 75 ? 'text-red' : ''}`}>
            {getStressCategoryTr(waterStressPct)}
          </strong>
        </button>
      </div>

      {/* Tek Paragraf Sade Açıklama */}
      <div className="simple-summary-box">
        <h3>Bu Ne Anlama Geliyor?</h3>
        <p>{summarySentence}</p>
      </div>

      {/* İki Gelecek Karşılaştırması: Önlem Alınırsa vs Alınmazsa */}
      <div className="two-futures-box">
        <h3>Yüzyıl Sonunda İki Farklı Gelecek</h3>

        <div className="future-bar-group">
          <div className="future-bar-head">
            <span>Önlem Alınırsa</span>
            <strong className="text-green">
              {getPlainDroughtLabel(goodFuture.cmip5.droughtBalancePct).label}
            </strong>
          </div>
          <div className="future-track">
            <div
              className="future-fill fill-green-bar"
              style={{
                width: `${Math.min(100, Math.max(10, Math.abs(goodFuture.cmip5.droughtBalancePct) * 3))}%`,
              }}
            />
          </div>
        </div>

        <div className="future-bar-group">
          <div className="future-bar-head">
            <span>Önlem Alınmazsa</span>
            <strong className="text-red">
              {getPlainDroughtLabel(badFuture.cmip5.droughtBalancePct).label}
            </strong>
          </div>
          <div className="future-track">
            <div
              className="future-fill fill-red"
              style={{
                width: `${Math.min(100, Math.max(10, Math.abs(badFuture.cmip5.droughtBalancePct) * 3))}%`,
              }}
            />
          </div>
        </div>
      </div>

      <button type="button" className="swiss-cta-btn" onClick={onJumpToGames}>
        Mini Oyunlarla Kendini Dene →
      </button>
    </aside>
  );
}
