import { useEffect, useState } from 'react';
import { ClimateNewsPopup } from './components/ClimateNewsPopup';
import { Cmip5DroughtTable } from './components/Cmip5DroughtTable';
import { CountryInspector } from './components/CountryInspector';
import { GamesHub } from './components/GamesHub';
import { Globe3D } from './components/Globe3D';
import { HOTSPOT_PRESETS, isPastHorizon, resolveCountryClimate } from './data/ipccRegions';
import {
  HORIZON_ORDER,
  SIMPLE_SCENARIOS,
  UN_FORECAST_TIMELINE,
} from './data/unDroughtReports';
import type { ForecastHorizon, MetricKey, RcpScenario, ResolvedCountryData } from './types/climate';
import { METRIC_META } from './utils/colorScales';
import { loadWorldCountries, type CountryFeatureItem } from './utils/worldGeo';

type MainTab = 'atlas' | 'table' | 'games';

const DEFAULT_TURKEY = resolveCountryClimate('792', 'Turkey', [35.0, 39.0]);

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('atlas');
  const [countries, setCountries] = useState<CountryFeatureItem[]>([]);
  const [loadingGeo, setLoadingGeo] = useState(true);

  const [metric, setMetric] = useState<MetricKey>('droughtBalance');
  const [scenario, setScenario] = useState<RcpScenario>('rcp85');
  const [horizon, setHorizon] = useState<ForecastHorizon>('2050');
  const [selectedCountry, setSelectedCountry] = useState<ResolvedCountryData>(DEFAULT_TURKEY);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>([35.0, 39.0]);
  const [autoPlayTimeline, setAutoPlayTimeline] = useState(false);

  useEffect(() => {
    let active = true;
    loadWorldCountries()
      .then((items) => {
        if (!active) return;
        setCountries(items);
        const tr = items.find((c) => c.isoNumeric === '792');
        if (tr) setSelectedCountry(tr.data);
      })
      .finally(() => {
        if (active) setLoadingGeo(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!autoPlayTimeline) return;
    const timer = window.setInterval(() => {
      setHorizon((prev) => {
        const idx = HORIZON_ORDER.indexOf(prev);
        return HORIZON_ORDER[(idx + 1) % HORIZON_ORDER.length];
      });
    }, 2300);
    return () => window.clearInterval(timer);
  }, [autoPlayTimeline]);

  const handleSelectHotspot = (isoNumeric: string, coords: [number, number]) => {
    const found = countries.find((c) => c.isoNumeric === isoNumeric);
    if (found) setSelectedCountry(found.data);
    setFocusCoords([coords[0], coords[1]]);
  };

  const handleFocusRegionFromTable = (regionCode: string, center: [number, number]) => {
    const matchingCountry = countries.find((c) => c.data.region.code === regionCode);
    if (matchingCountry) setSelectedCountry(matchingCountry.data);
    setFocusCoords([center[0], center[1]]);
    setActiveTab('atlas');
  };

  const isPast = isPastHorizon(horizon);
  // Geçmişe ait su kullanım kaydı yok; o yıllarda kuraklık haritası gösterilir
  const shownMetric: MetricKey = isPast && metric === 'waterStress' ? 'droughtBalance' : metric;
  const activeMetricMeta = METRIC_META[shownMetric];
  const activeMilestone = UN_FORECAST_TIMELINE[horizon];

  return (
    <div className="app-shell">
      {/* Sade Siyah Üst Başlık */}
      <header className="unigrid-topbar">
        <div className="topbar-brand">
          <h1>İklim Atlası</h1>
          <span>Dünyanın Su Geleceği</span>
        </div>

        <nav className="topbar-nav" aria-label="Ana menü">
          <button
            type="button"
            className={`topbar-link ${activeTab === 'atlas' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('atlas')}
          >
            3B Dünya Haritası
          </button>
          <button
            type="button"
            className={`topbar-link ${activeTab === 'table' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('table')}
          >
            Bölgeler Özeti
          </button>
          <button
            type="button"
            className={`topbar-link ${activeTab === 'games' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('games')}
          >
            Mini Oyunlar
          </button>
        </nav>
      </header>

      {activeTab === 'atlas' && (
        <main className="atlas-workspace">
          <div className="atlas-viewport-col">
            {/* Ferah, Anlaşılır Tek Satır Kontrol Çubuğu */}
            <div className="unigrid-controls-bar">
              <div className="control-group">
                <span className="control-title">Yıl:</span>
                <div className="unigrid-btn-strip">
                  {HORIZON_ORDER.map((h) => (
                    <button
                      key={h}
                      type="button"
                      className={`strip-btn ${horizon === h ? 'is-active-red' : ''}`}
                      onClick={() => {
                        setAutoPlayTimeline(false);
                        setHorizon(h);
                      }}
                    >
                      {h === '2025' ? 'Bugün' : h}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="strip-action-btn"
                  onClick={() => setAutoPlayTimeline((v) => !v)}
                >
                  {autoPlayTimeline ? 'Durdur' : 'Yılları Oynat'}
                </button>
              </div>

              <div className="control-group">
                <span className="control-title">Senaryo:</span>
                <div className="unigrid-btn-strip">
                  {SIMPLE_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className={`strip-btn ${!isPast && scenario === sc.id ? 'is-active-black' : ''}`}
                      onClick={() => setScenario(sc.id)}
                      disabled={isPast}
                      title={isPast ? 'Senaryolar yalnızca gelecek yıllar içindir' : sc.descTr}
                    >
                      {sc.labelTr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-group">
                <span className="control-title">Harita:</span>
                <div className="unigrid-btn-strip">
                  {(['droughtBalance', 'precipChange', 'waterStress'] as MetricKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`strip-btn ${shownMetric === key ? 'is-active-black' : ''}`}
                      onClick={() => setMetric(key)}
                      disabled={isPast && key === 'waterStress'}
                    >
                      {METRIC_META[key].shortTitleTr}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tek Cümlelik Yalın BM Gelecek Tahmini Şeridi */}
            <div className="un-map-ticker" aria-live="polite">
              <div className="ticker-left">
                <span className="ticker-year-badge">{activeMilestone.yearLabel}</span>
                <strong>{activeMilestone.headlineTr}</strong>
              </div>
              <div className="ticker-right text-red">{activeMilestone.badgeStatTr}</div>
            </div>

            {/* 3B Dünya Küresi + Sol Üstte Kompakt Harita Ölçeği */}
            <div className="globe-area">
              {loadingGeo ? (
                <div className="loading-box">Dünya haritası hazırlanıyor...</div>
              ) : (
                <Globe3D
                  countries={countries}
                  metric={shownMetric}
                  scenario={scenario}
                  horizon={horizon}
                  selectedIso={selectedCountry.isoNumeric}
                  focusCoords={focusCoords}
                  onSelectCountry={(country) => setSelectedCountry(country)}
                />
              )}

              {/* Dikey, küçük ve okunaklı renk anahtarı */}
              <div className="side-legend" aria-label="Harita renk anahtarı">
                <div className="side-legend-title">{activeMetricMeta.titleTr}</div>
                <ul className="side-legend-list">
                  {activeMetricMeta.bins.map((bin) => (
                    <li key={bin.label}>
                      <span className="side-legend-swatch" style={{ backgroundColor: bin.color }} />
                      <span>{bin.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Alt Kerteriz Odak Butonları */}
            <div className="unigrid-bottom-bar">
              <div className="bottom-bar-row">
                <span className="bottom-row-label">KERTERİZ NOKTALARI</span>
                <div className="kerteriz-btn-list">
                  {HOTSPOT_PRESETS.map((spot) => {
                    const isSelected = selectedCountry.isoNumeric === spot.isoNumeric;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        className={`kerteriz-btn ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => handleSelectHotspot(spot.isoNumeric, spot.coords)}
                      >
                        <svg
                          className="kerteriz-icon"
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          aria-hidden="true"
                        >
                          <circle
                            cx="8"
                            cy="8"
                            r="5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          />
                          <line x1="8" y1="0.5" x2="8" y2="4.5" stroke="currentColor" strokeWidth="1.8" />
                          <line x1="8" y1="11.5" x2="8" y2="15.5" stroke="currentColor" strokeWidth="1.8" />
                          <line x1="0.5" y1="8" x2="4.5" y2="8" stroke="currentColor" strokeWidth="1.8" />
                          <line x1="11.5" y1="8" x2="15.5" y2="8" stroke="currentColor" strokeWidth="1.8" />
                          <circle cx="8" cy="8" r="1.5" fill="currentColor" />
                        </svg>
                        <span>{spot.labelTr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <CountryInspector
            country={selectedCountry}
            metric={shownMetric}
            scenario={scenario}
            horizon={horizon}
            onSelectMetric={setMetric}
            onJumpToGames={() => setActiveTab('games')}
          />
        </main>
      )}

      {activeTab === 'table' && (
        <Cmip5DroughtTable
          scenario={scenario}
          horizon={horizon}
          onChangeScenario={setScenario}
          onChangeHorizon={(h) => {
            setAutoPlayTimeline(false);
            setHorizon(h);
          }}
          onFocusRegionOnGlobe={handleFocusRegionFromTable}
        />
      )}

      {activeTab === 'games' && <GamesHub countries={countries} />}

      {activeTab === 'atlas' && <ClimateNewsPopup />}
    </div>
  );
}

export default App;
