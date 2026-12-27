import { useEffect, useMemo, useState } from 'react';
import { Cmip5DroughtTable } from './components/Cmip5DroughtTable';
import { CountryInspector } from './components/CountryInspector';
import { GamesHub } from './components/GamesHub';
import { Globe3D } from './components/Globe3D';
import { HOTSPOT_PRESETS, resolveCountryClimate } from './data/ipccRegions';
import {
  HORIZON_ORDER,
  RCP_SCENARIOS,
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

  // BM Gelecek Tahmini Zaman Çizelgesi Oynatıcı (2025 -> 2030 -> 2040 -> 2050 -> 2085)
  useEffect(() => {
    if (!autoPlayTimeline) return;
    const timer = window.setInterval(() => {
      setHorizon((prev) => {
        const idx = HORIZON_ORDER.indexOf(prev);
        return HORIZON_ORDER[(idx + 1) % HORIZON_ORDER.length];
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [autoPlayTimeline]);

  const sortedCountriesForSelect = useMemo(() => {
    return [...countries].sort((a, b) => a.data.nameTr.localeCompare(b.data.nameTr, 'tr'));
  }, [countries]);

  const handleSelectHotspot = (isoNumeric: string, coords: [number, number]) => {
    const found = countries.find((c) => c.isoNumeric === isoNumeric);
    if (found) setSelectedCountry(found.data);
    setFocusCoords([coords[0], coords[1]]);
  };

  const handleDropdownCountry = (isoNumeric: string) => {
    const found = countries.find((c) => c.isoNumeric === isoNumeric);
    if (found) {
      setSelectedCountry(found.data);
      setFocusCoords([...found.data.centroid]);
    }
  };

  const handleFocusRegionFromTable = (regionCode: string, center: [number, number]) => {
    const matchingCountry = countries.find((c) => c.data.region.code === regionCode);
    if (matchingCountry) {
      setSelectedCountry(matchingCountry.data);
    }
    setFocusCoords([center[0], center[1]]);
    setActiveTab('atlas');
  };

  const activeMetricMeta = METRIC_META[metric];
  const activeMilestone = UN_FORECAST_TIMELINE[horizon];

  return (
    <div className="app-shell">
      {/* Vignelli Unigrid Siyah Üst Şerit */}
      <header className="unigrid-topbar">
        <div className="topbar-brand">
          <h1>Kuraklık Atlası</h1>
          <span>IPCC CMIP5 Verileri &amp; BM Gelecek Kuraklık Projeksiyonu</span>
        </div>

        <nav className="topbar-nav" aria-label="Ana menü">
          <button
            type="button"
            className={`topbar-link ${activeTab === 'atlas' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('atlas')}
          >
            3B Gelecek Haritası
          </button>
          <button
            type="button"
            className={`topbar-link ${activeTab === 'table' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('table')}
          >
            Kuraklık Tablosu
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
            {/* Üst Kontrol Şeridi: Gösterge + Gelecek Yılı + Emisyon Senaryosu */}
            <div className="unigrid-controls-bar">
              <div className="control-group">
                <span className="control-title">Gösterge:</span>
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

              <div className="control-group">
                <span className="control-title">BM Gelecek Yılı:</span>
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
                  {autoPlayTimeline ? 'Durdur' : 'Geleceği Oynat'}
                </button>
              </div>

              <div className="control-group">
                <select
                  aria-label="Emisyon senaryosu"
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value as RcpScenario)}
                  className="unigrid-select"
                >
                  {RCP_SCENARIOS.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.shortLabel}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Ülke seçin"
                  value={selectedCountry.isoNumeric}
                  onChange={(e) => handleDropdownCountry(e.target.value)}
                  className="unigrid-select"
                >
                  {sortedCountriesForSelect.map((item) => (
                    <option key={item.isoNumeric} value={item.isoNumeric}>
                      {item.data.nameTr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* BM Kuraklık Tahmin Raporu Canlı Gelecek Şeridi */}
            <div className="un-map-ticker" aria-live="polite">
              <div className="ticker-left">
                <span className="ticker-year-badge">{activeMilestone.yearLabel}</span>
                <strong>{activeMilestone.headlineTr}</strong>
              </div>
              <div className="ticker-right">
                <span>{activeMilestone.affectedPopulationStat}</span>
                <span className="ticker-sep">·</span>
                <span className="text-red">
                  <strong>{activeMilestone.displacementOrFoodStat}</strong>
                </span>
              </div>
            </div>

            {/* 3B Dünya Küresi */}
            {loadingGeo ? (
              <div className="loading-box">Harita verileri yükleniyor...</div>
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

            {/* Alt Renk Ölçeği ve Hızlı Bölge Geçişi */}
            <div className="unigrid-bottom-bar">
              <div className="legend-flex">
                <div className="legend-copy">
                  <strong>{activeMetricMeta.titleTr}</strong>
                  <span>{activeMetricMeta.descriptionTr}</span>
                </div>

                <div className="legend-scale">
                  {activeMetricMeta.bins.map((bin) => (
                    <div key={bin.label} className="scale-item">
                      <div className="scale-color" style={{ backgroundColor: bin.color }} />
                      <span>{bin.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="quick-jump-row">
                <span className="control-title">Hızlı Odak:</span>
                {HOTSPOT_PRESETS.map((spot) => (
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

          <CountryInspector
            country={selectedCountry}
            metric={metric}
            scenario={scenario}
            horizon={horizon}
            onSelectHorizon={(h) => {
              setAutoPlayTimeline(false);
              setHorizon(h);
            }}
            onSelectMetric={setMetric}
            onOpenTable={() => setActiveTab('table')}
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
    </div>
  );
}

export default App;
