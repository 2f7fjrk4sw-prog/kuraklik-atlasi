import { useEffect, useMemo, useState } from 'react';
import { CountryInspector } from './components/CountryInspector';
import { GamesHub } from './components/GamesHub';
import { Globe3D } from './components/Globe3D';
import { HuaweiArchitectureView } from './components/HuaweiArchitectureView';
import { HOTSPOT_PRESETS, WARMING_LEVELS, resolveCountryClimate } from './data/ipccRegions';
import type { MetricKey, ResolvedCountryData, WarmingLevel } from './types/climate';
import { METRIC_META } from './utils/colorScales';
import { loadWorldCountries, type CountryFeatureItem } from './utils/worldGeo';

type MainTab = 'atlas' | 'games' | 'cloud';

const DEFAULT_TURKEY = resolveCountryClimate('792', 'Turkey', [35.0, 39.0]);

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('atlas');
  const [countries, setCountries] = useState<CountryFeatureItem[]>([]);
  const [loadingGeo, setLoadingGeo] = useState(true);

  const [metric, setMetric] = useState<MetricKey>('soilMoisture');
  const [warmingLevel, setWarmingLevel] = useState<WarmingLevel>('3.0');
  const [selectedCountry, setSelectedCountry] = useState<ResolvedCountryData>(DEFAULT_TURKEY);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>([35.0, 39.0]);
  const [autoPlayWarming, setAutoPlayWarming] = useState(false);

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
    if (!autoPlayWarming) return;
    const order: WarmingLevel[] = ['baseline', '1.5', '2.0', '3.0', '4.0'];
    const timer = window.setInterval(() => {
      setWarmingLevel((prev) => {
        const idx = order.indexOf(prev);
        return order[(idx + 1) % order.length];
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [autoPlayWarming]);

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

  const activeMetricMeta = METRIC_META[metric];

  return (
    <div className="app-shell">
      {/* Vignelli Unigrid Kalın Siyah Üst Şerit */}
      <header className="unigrid-topbar">
        <div className="topbar-brand">
          <h1>Kuraklık Atlası</h1>
          <span>IPCC İklim Verileri ve Su Stresi Haritası</span>
        </div>

        <nav className="topbar-nav" aria-label="Ana menü">
          <button
            type="button"
            className={`topbar-link ${activeTab === 'atlas' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('atlas')}
          >
            3B Harita
          </button>
          <button
            type="button"
            className={`topbar-link ${activeTab === 'games' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('games')}
          >
            Mini Oyunlar
          </button>
          <button
            type="button"
            className={`topbar-link ${activeTab === 'cloud' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('cloud')}
          >
            Huawei Cloud Altyapısı
          </button>
        </nav>
      </header>

      {activeTab === 'atlas' && (
        <main className="atlas-workspace">
          <div className="atlas-viewport-col">
            {/* Yalın Kontrol Şeridi */}
            <div className="unigrid-controls-bar">
              <div className="control-group">
                <span className="control-title">Veri:</span>
                <div className="unigrid-btn-strip">
                  {(['soilMoisture', 'cdd', 'waterStress'] as MetricKey[]).map((key) => (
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
                <span className="control-title">Isınma:</span>
                <div className="unigrid-btn-strip">
                  {WARMING_LEVELS.map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      className={`strip-btn ${warmingLevel === lvl.id ? 'is-active-red' : ''}`}
                      onClick={() => {
                        setAutoPlayWarming(false);
                        setWarmingLevel(lvl.id);
                      }}
                      title={lvl.periodNoteTr}
                    >
                      {lvl.id === 'baseline' ? 'Bugün' : lvl.shortLabel}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="strip-action-btn"
                  onClick={() => setAutoPlayWarming((v) => !v)}
                >
                  {autoPlayWarming ? 'Durdur' : 'Oynat'}
                </button>
              </div>

              <div className="control-group">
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

            {/* Saf Beyaz Zemin Üzerinde Koyu Arduvaz 3B Dünya Küresi */}
            {loadingGeo ? (
              <div className="loading-box">Harita verileri yükleniyor...</div>
            ) : (
              <Globe3D
                countries={countries}
                metric={metric}
                warmingLevel={warmingLevel}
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
            warmingLevel={warmingLevel}
            onSelectLevel={(lvl) => {
              setAutoPlayWarming(false);
              setWarmingLevel(lvl);
            }}
            onSelectMetric={setMetric}
            onJumpToGames={() => setActiveTab('games')}
          />
        </main>
      )}

      {activeTab === 'games' && <GamesHub countries={countries} />}

      {activeTab === 'cloud' && <HuaweiArchitectureView />}
    </div>
  );
}

export default App;
