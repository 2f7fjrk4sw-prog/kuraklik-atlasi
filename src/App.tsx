import { useEffect, useMemo, useState } from 'react';
import { CountryInspector } from './components/CountryInspector';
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
        if (tr) {
          setSelectedCountry(tr.data);
        }
      })
      .finally(() => {
        if (active) setLoadingGeo(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Isınma senaryoları otomatik oynatıcı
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
    if (found) {
      setSelectedCountry(found.data);
    }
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
  const activeWarmingMeta = WARMING_LEVELS.find((w) => w.id === warmingLevel)!;

  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="brand-group">
          <h1 className="brand-title">Kuraklık Atlası</h1>
          <span className="brand-sub">IPCC AR6 · CMIP6 &amp; WRI Su Stresi Gözlemevi</span>
        </div>

        <nav className="top-nav" aria-label="Ana bölümler">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'atlas' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('atlas')}
          >
            <span className="tab-num">01</span> 3B Küre &amp; Harita
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'games' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('games')}
          >
            <span className="tab-num">02</span> Saha Oyunları (3)
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'cloud' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('cloud')}
          >
            <span className="tab-num">03</span> Huawei Cloud Mimari
          </button>
        </nav>

        <div className="cloud-status-badge" title="Huawei Cloud TR-Istanbul (tr-west-1) Servis Katmanı">
          <span className="status-dot" />
          <span>TR-WEST-1 · OBS + FunctionGraph</span>
        </div>
      </header>

      {activeTab === 'atlas' && (
        <main className="atlas-workspace">
          <div className="atlas-viewport-col">
            {/* Üst Kontrol Şeridi: Veri Katmanı + Küresel Isınma Eşiği + Hızlı Ülke Seçici */}
            <div className="atlas-controls-bar">
              <div className="control-cluster">
                <span className="cluster-label">Gösterge</span>
                <div className="segmented-group" role=" radiogroup" aria-label="İklim göstergesi seçimi">
                  {(['soilMoisture', 'cdd', 'waterStress'] as MetricKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`seg-btn ${metric === key ? 'metric-active' : ''}`}
                      onClick={() => setMetric(key)}
                    >
                      {METRIC_META[key].shortTitleTr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-cluster">
                <span className="cluster-label">Küresel Isınma</span>
                <div className="segmented-group" role="group" aria-label="Küresel ısınma seviyesi">
                  {WARMING_LEVELS.map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      className={`seg-btn ${warmingLevel === lvl.id ? 'is-active' : ''}`}
                      onClick={() => {
                        setAutoPlayWarming(false);
                        setWarmingLevel(lvl.id);
                      }}
                      title={lvl.periodNoteTr}
                    >
                      {lvl.shortLabel}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="play-btn"
                  onClick={() => setAutoPlayWarming((v) => !v)}
                >
                  {autoPlayWarming ? 'Durdur' : 'Senaryo Oynat'}
                </button>
              </div>

              <div className="control-cluster">
                <select
                  aria-label="Ülke seçin"
                  value={selectedCountry.isoNumeric}
                  onChange={(e) => handleDropdownCountry(e.target.value)}
                  className="play-btn"
                >
                  {sortedCountriesForSelect.map((item) => (
                    <option key={item.isoNumeric} value={item.isoNumeric}>
                      {item.data.nameTr} ({item.data.region.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3B Dünya Küresi */}
            {loadingGeo ? (
              <div className="games-staging-placeholder">
                <span className="mono">Huawei Cloud OBS üzerinden Dünya TopoJSON yükleniyor...</span>
              </div>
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

            {/* Alt Lejant + 9 Kritik Kuraklık Havzası Uçuş Çubuğu */}
            <div className="atlas-bottom-dock">
              <div className="legend-row">
                <div className="legend-title-group">
                  <span className="legend-title">
                    {activeMetricMeta.titleTr} — <em>{activeWarmingMeta.labelTr}</em>
                  </span>
                  <span className="legend-desc">{activeMetricMeta.descriptionTr}</span>
                </div>
                <div className="legend-bins" aria-label="Renk ölçeği">
                  {activeMetricMeta.bins.map((bin) => (
                    <div key={bin.label} className="legend-bin">
                      <div className="legend-swatch" style={{ backgroundColor: bin.color }} />
                      <span>{bin.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="hotspots-row" aria-label="Kritik kuraklık odakları">
                <span className="cluster-label">Odak Havzalar:</span>
                {HOTSPOT_PRESETS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    className={`hotspot-chip ${selectedCountry.isoNumeric === spot.isoNumeric ? 'is-active' : ''}`}
                    onClick={() => handleSelectHotspot(spot.isoNumeric, spot.coords)}
                    title={spot.tagTr}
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
          />
        </main>
      )}

      {activeTab === 'games' && (
        <main className="games-staging-placeholder">
          <div className="staging-card">
            <span className="section-eyebrow">AŞAMA 2 · ONAY BEKLİYOR</span>
            <h2>Saha Oyunları Modülü Hazırlanıyor</h2>
            <p>
              Seçtiğin 3 oyun (<strong>İklim Dedektifi</strong>, <strong>Barajı Kurtar: Evet/Hayır Kartları</strong> ve{' '}
              <strong>Küre Üzerinde Bul</strong>) bir sonraki adımda Huawei Cloud RDS skor servisine bağlanarak buraya
              eklenecek.
            </p>
          </div>
        </main>
      )}

      {activeTab === 'cloud' && <HuaweiArchitectureView />}
    </div>
  );
}

export default App;
