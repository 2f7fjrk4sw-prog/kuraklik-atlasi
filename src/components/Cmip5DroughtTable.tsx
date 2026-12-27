import { useMemo, useState } from 'react';
import { CMIP5_MODEL_COUNT, CMIP5_REGIONS_DATA } from '../data/cmip5AtlasGenerated';
import {
  computeFutureWaterStress,
  getRegionCmip5Point,
  IPCC_REGIONS,
} from '../data/ipccRegions';
import {
  HORIZON_ORDER,
  RCP_SCENARIOS,
  UN_FORECAST_TIMELINE,
} from '../data/unDroughtReports';
import type { ForecastHorizon, RcpScenario } from '../types/climate';
import { getStressCategoryTr } from '../utils/colorScales';

type SortField = 'droughtBalance' | 'precipChange' | 'tempDelta' | 'waterStress';

interface Cmip5DroughtTableProps {
  scenario: RcpScenario;
  horizon: ForecastHorizon;
  onChangeScenario: (s: RcpScenario) => void;
  onChangeHorizon: (h: ForecastHorizon) => void;
  onFocusRegionOnGlobe: (regionCode: string, center: [number, number]) => void;
}

export function Cmip5DroughtTable({
  scenario,
  horizon,
  onChangeScenario,
  onChangeHorizon,
  onFocusRegionOnGlobe,
}: Cmip5DroughtTableProps) {
  const [sortBy, setSortBy] = useState<SortField>('droughtBalance');

  const milestone = UN_FORECAST_TIMELINE[horizon];
  const worldSeries = CMIP5_REGIONS_DATA.world;
  const worldPoint = worldSeries.scenarios[scenario][horizon];

  const rows = useMemo(() => {
    const list = Object.values(IPCC_REGIONS)
      .filter((r) => r.code !== 'POL')
      .map((reg) => {
        const pt = getRegionCmip5Point(reg.cmip5Column, scenario, horizon);
        const futureStress = computeFutureWaterStress(reg.baseWaterStress, pt, horizon);
        return {
          region: reg,
          pt,
          futureStress,
        };
      });

    return list.sort((a, b) => {
      switch (sortBy) {
        case 'droughtBalance':
          return a.pt.droughtBalancePct - b.pt.droughtBalancePct; // En sert kuraklaşan en üstte
        case 'precipChange':
          return a.pt.precipChangePct - b.pt.precipChangePct;
        case 'tempDelta':
          return b.pt.tempDeltaC - a.pt.tempDeltaC;
        case 'waterStress':
          return b.futureStress - a.futureStress;
      }
    });
  }, [scenario, horizon, sortBy]);

  const fmtSigned = (n: number, suffix = '%') => `${n > 0 ? '+' : ''}${n.toFixed(1)}${suffix}`;

  return (
    <main className="unigrid-table-page" aria-label="CMIP5 Bölgesel Kuraklık ve BM Gelecek Tablosu">
      {/* Üst Kontrol ve Başlık Bloğu */}
      <div className="table-page-header">
        <div>
          <div className="unigrid-heavy-rule" />
          <h1>CMIP5 Bölgesel Kuraklık Tablosu &amp; BM Gelecek Projeksiyonu</h1>
          <p>
            Veriler doğrudan <code>IPCC-WG1/Atlas</code> deposundaki <strong>{CMIP5_MODEL_COUNT} CMIP5</strong> iklim
            modelinin (1986–2005 referans dönemine göre) bölgesel medyanlarından ve <strong>BM (UNCCD / UN-Water)</strong>{' '}
            gelecek kuraklık raporlarından hesaplanmıştır.
          </p>
        </div>

        <div className="table-controls-stack">
          <div className="control-group">
            <span className="control-title">Hedef Yıl:</span>
            <div className="unigrid-btn-strip">
              {HORIZON_ORDER.map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`strip-btn ${horizon === h ? 'is-active-red' : ''}`}
                  onClick={() => onChangeHorizon(h)}
                >
                  {h === '2025' ? 'Bugün' : h}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <span className="control-title">Senaryo:</span>
            <div className="unigrid-btn-strip">
              {RCP_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`strip-btn ${scenario === sc.id ? 'is-active-black' : ''}`}
                  onClick={() => onChangeScenario(sc.id)}
                >
                  {sc.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Seçili Yıl İçin BM Kuraklık Raporu ve Dünya Ortalaması Özeti */}
      <section className="un-milestone-banner" aria-label="BM Gelecek Tahmini Özeti">
        <div className="un-banner-main">
          <span className="un-source-kicker">{milestone.reportSourceTr}</span>
          <h2>
            {milestone.yearLabel}: {milestone.headlineTr}
          </h2>
          <p>{milestone.summaryByScenario[scenario]}</p>
        </div>

        <div className="un-banner-stats">
          <div className="un-stat-cell">
            <span>BM Nüfus Etkisi</span>
            <strong>{milestone.affectedPopulationStat}</strong>
          </div>
          <div className="un-stat-cell">
            <span>BM Göç / Gıda Riski</span>
            <strong>{milestone.displacementOrFoodStat}</strong>
          </div>
          <div className="un-stat-cell">
            <span>Dünya Karaları (CMIP5)</span>
            <strong>
              +{worldPoint.tempDeltaC.toFixed(1)}°C · {fmtSigned(worldPoint.droughtBalancePct)} su dengesi
            </strong>
          </div>
        </div>
      </section>

      {/* Sıralama Seçici */}
      <div className="table-sort-bar">
        <span className="control-title">Sıralama Ölçütü:</span>
        <button
          type="button"
          className={`jump-link ${sortBy === 'droughtBalance' ? 'is-selected' : ''}`}
          onClick={() => setSortBy('droughtBalance')}
        >
          En Sert Kuraklaşan Bölgeler
        </button>
        <button
          type="button"
          className={`jump-link ${sortBy === 'precipChange' ? 'is-selected' : ''}`}
          onClick={() => setSortBy('precipChange')}
        >
          En Çok Yağış Kaybedenler
        </button>
        <button
          type="button"
          className={`jump-link ${sortBy === 'tempDelta' ? 'is-selected' : ''}`}
          onClick={() => setSortBy('tempDelta')}
        >
          En Hızlı Isınanlar
        </button>
        <button
          type="button"
          className={`jump-link ${sortBy === 'waterStress' ? 'is-selected' : ''}`}
          onClick={() => setSortBy('waterStress')}
        >
          En Yüksek BM Su Stresi
        </button>
      </div>

      {/* Ana CMIP5 Bölgesel Kuraklık Tablosu */}
      <div className="table-scroll-wrap">
        <table className="unigrid-data-table">
          <thead>
            <tr>
              <th>IPCC Bölgesi</th>
              <th className="num-col">1986–2005 Baz Yağış</th>
              <th className="num-col">CMIP5 Sıcaklık (tas)</th>
              <th className="num-col">CMIP5 Yağış (pr)</th>
              <th>Net Kuraklık Su Dengesi</th>
              <th className="num-col">Model Uyumu</th>
              <th>BM Su Stresi</th>
              <th>Harita</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ region, pt, futureStress }) => {
              const barPct = Math.min(100, Math.round((Math.abs(pt.droughtBalancePct) / 30) * 100));
              const isDrying = pt.droughtBalancePct < 0;
              return (
                <tr key={region.code}>
                  <td>
                    <div className="reg-cell-title">
                      <strong>{region.nameTr}</strong>
                      <span>
                        Kod: {region.cmip5Column} — {region.subtitleTr}
                      </span>
                    </div>
                  </td>
                  <td className="num-col">{region.basePrecipMmYear} mm/yıl</td>
                  <td className="num-col">+{pt.tempDeltaC.toFixed(2)}°C</td>
                  <td className={`num-col ${pt.precipChangePct < -3 ? 'text-red' : ''}`}>
                    {fmtSigned(pt.precipChangePct)}
                  </td>
                  <td>
                    <div className="inline-bar-cell">
                      <strong className={isDrying ? 'text-red' : 'text-green'}>
                        {fmtSigned(pt.droughtBalancePct)}
                      </strong>
                      <div className="mini-bar-track">
                        <div
                          className="mini-bar-fill"
                          style={{
                            width: `${Math.max(4, barPct)}%`,
                            backgroundColor: isDrying ? '#D8291C' : '#1F8A70',
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="num-col">
                    {pt.dryingAgreementCount} / {pt.modelCount}
                  </td>
                  <td>
                    <strong>%{futureStress}</strong>{' '}
                    <span className="muted-tag">({getStressCategoryTr(futureStress)})</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="table-action-link"
                      onClick={() => onFocusRegionOnGlobe(region.code, region.center)}
                    >
                      Küreye Git →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
