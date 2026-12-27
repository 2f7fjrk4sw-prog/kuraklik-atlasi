import { useMemo, useState } from 'react';
import {
  computeFutureWaterStress,
  getRegionCmip5Point,
  IPCC_REGIONS,
  isPastHorizon,
} from '../data/ipccRegions';
import {
  HORIZON_ORDER,
  SIMPLE_SCENARIOS,
  UN_FORECAST_TIMELINE,
} from '../data/unDroughtReports';
import type { ForecastHorizon, RcpScenario } from '../types/climate';
import { formatTempDelta, getPlainDroughtLabel, getStressCategoryTr } from '../utils/colorScales';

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
  const [onlyRisky, setOnlyRisky] = useState(false);
  const isPast = isPastHorizon(horizon);
  const milestone = UN_FORECAST_TIMELINE[horizon];

  const rows = useMemo(() => {
    const list = Object.values(IPCC_REGIONS)
      .filter((r) => r.code !== 'POL')
      .map((reg) => {
        const pt = getRegionCmip5Point(reg.cmip5Column, scenario, horizon);
        const futureStress = computeFutureWaterStress(reg.baseWaterStress, pt, horizon);
        return { region: reg, pt, futureStress };
      })
      .sort((a, b) => a.pt.droughtBalancePct - b.pt.droughtBalancePct);

    if (onlyRisky) {
      return list.filter((r) => r.pt.droughtBalancePct <= -6 || (r.futureStress ?? 0) >= 60);
    }
    return list;
  }, [scenario, horizon, onlyRisky]);

  const formatRainSimple = (pct: number) => {
    if (Math.abs(pct) < 1) return 'Yağmur aynı';
    return pct < 0
      ? `%${Math.abs(Math.round(pct))} daha az yağmur`
      : `%${Math.round(pct)} daha çok yağmur`;
  };

  return (
    <main className="unigrid-table-page" aria-label="Bölgelere Göre Gelecek Kuraklık Özeti">
      <div className="table-page-header">
        <div>
          <div className="unigrid-heavy-rule" />
          <h1>Bölgelere Göre Kuraklık Özeti</h1>
          <p>{milestone.headlineTr}</p>
        </div>

        <div className="table-controls-stack">
          <div className="control-group">
            <span className="control-title">Yıl:</span>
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
            <span className="control-title">Gelecek:</span>
            <div className="unigrid-btn-strip">
              {SIMPLE_SCENARIOS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`strip-btn ${!isPast && scenario === sc.id ? 'is-active-black' : ''}`}
                  onClick={() => onChangeScenario(sc.id)}
                  disabled={isPast}
                >
                  {sc.labelTr}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="table-sort-bar">
        <button
          type="button"
          className={`jump-link ${!onlyRisky ? 'is-selected' : ''}`}
          onClick={() => setOnlyRisky(false)}
        >
          Tüm Bölgeleri Göster ({Object.keys(IPCC_REGIONS).length - 1})
        </button>
        <button
          type="button"
          className={`jump-link ${onlyRisky ? 'is-selected' : ''}`}
          onClick={() => setOnlyRisky(true)}
        >
          Sadece Yüksek Riskli Bölgeler
        </button>
      </div>

      <div className="table-scroll-wrap">
        <table className="unigrid-data-table">
          <thead>
            <tr>
              <th>Bölge ve Ülkeler</th>
              <th>Sıcaklık ve Yağmur</th>
              <th>Kuraklık Durumu</th>
              <th>Su Sıkıntısı</th>
              <th>Harita</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ region, pt, futureStress }) => {
              const status = getPlainDroughtLabel(pt.droughtBalancePct);
              const barPct = Math.min(100, Math.max(8, Math.round(Math.abs(pt.droughtBalancePct) * 3.3)));
              const isDrying = pt.droughtBalancePct < -2;

              return (
                <tr key={region.code}>
                  <td>
                    <div className="reg-cell-title">
                      <strong>{region.nameTr}</strong>
                      <span>{region.subtitleTr}</span>
                    </div>
                  </td>
                  <td>
                    <strong>{formatTempDelta(pt.tempDeltaC)}</strong> ·{' '}
                    <span className={pt.precipChangePct < -3 ? 'text-red' : ''}>
                      {formatRainSimple(pt.precipChangePct)}
                    </span>
                  </td>
                  <td>
                    <div className="inline-bar-cell">
                      <strong className={isDrying ? 'text-red' : ''}>{status.label}</strong>
                      <div className="mini-bar-track">
                        <div
                          className="mini-bar-fill"
                          style={{
                            width: `${barPct}%`,
                            backgroundColor: isDrying ? '#D8291C' : '#1F8A70',
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>{getStressCategoryTr(futureStress)}</strong>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="table-action-link"
                      onClick={() => onFocusRegionOnGlobe(region.code, region.center)}
                    >
                      Göster →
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
