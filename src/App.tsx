import { useEffect, useState } from 'react';
import { ClimateNewsPopup } from './components/ClimateNewsPopup';
import { Cmip5DroughtTable } from './components/Cmip5DroughtTable';
import { CountryInspector } from './components/CountryInspector';
import { GamesHub } from './components/GamesHub';
import { Globe3D } from './components/Globe3D';
import { HOTSPOT_PRESETS, resolveCountryClimate } from './data/ipccRegions';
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

const SIMPLE_SHORTCUTS = HOTSPOT_PRESETS.slice(0, 7);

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

  const activeMetricMeta = METRIC_META[metric];
  const activeMilestone = UN_FORECAST_TIMELINE[horizon];

  return (
    <div className="app-shell">
      {/* Sade Siyah Üst Başlık */}
      <header className="unigrid-topbar">
        <div className="topbar-brand">
          <h1>Kuraklık Atlası</h1>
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
                      className={`strip-btn ${scenario === sc.id ? 'is-active-black' : ''}`}
                      onClick={() => setScenario(sc.id)}
                      title={sc.descTr}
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
                      className={`strip-btn ${metric === key ? 'is-active-black' : ''}`}
                      onClick={() => setMetric(key)}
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

            {/* 3B Dünya Küresi */}
            {loadingGeo ? (
              <div className="loading-box">Dünya haritası hazırlanıyor...</div>
            ) : (
              <Globe3D
                countries={countries}
                metric={metric}
                scenario={scenario}
                horizon={horizon}
                selectedIso={selectedCountry.isoNumeric}
                focusCoords={focusCoords}
                onSelectCountry={(country) => setSelectedCountry(country)}
              />
            )}

            {/* Sade Alt Renk Anahtarı ve 7 Ülke Kısayolu */}
            <div className="unigrid-bottom-bar">
              <div className="legend-flex">
                <div className="legend-scale">
                  {activeMetricMeta.bins.map((bin) => (
                    <div key={bin.label} className="scale-item">
                      <div className="scale-color" style={{ backgroundColor: bin.color }} />
                      <span>{bin.label}</span>
                    </div>
                  ))}
                </div>

                <div className="quick-jump-inline">
                  {SIMPLE_SHORTCUTS.map((spot) => (
                    <button
                      key={spot.id}
                      type="button"
                      className={`jump-link ${selectedCountry.isoNumeric === spot.isoNumeric ? 'is-selected' : ''}`}
                      onClick={() => handleSelectHotspot(spot.isoNumeric, spot.coords)}
                    >
                      {spot.labelTr}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <CountryInspector
            country={selectedCountry}
            metric={metric}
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

      <ClimateNewsPopup />
    </div>
  );
}

export default App;
