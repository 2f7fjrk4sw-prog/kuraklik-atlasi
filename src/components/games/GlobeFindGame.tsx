import { useState } from 'react';
import { Globe3D } from '../Globe3D';
import type { CountryFeatureItem } from '../../utils/worldGeo';
import type { ResolvedCountryData } from '../../types/climate';
import { submitGameScore } from '../../services/huaweiCloudClient';

interface GlobeQuestion {
  targetIso: string;
  targetNameTr: string;
  targetCoords: [number, number];
  clue: string;
  revealNote: string;
}

const QUESTIONS: GlobeQuestion[] = [
  {
    targetIso: '792',
    targetNameTr: 'Türkiye',
    targetCoords: [35.0, 39.0],
    clue:
      'Üç tarafı denizlerle çevrili olmasına rağmen kişi başı yıllık suyu ~1.310 m³ sınırına inen; BM ve CMIP5 projeksiyonlarına göre 2040’a doğru "su fakirliği" (1.000 m³ altı) eşiğine yaklaşan ve iç havzasında obruklar oluşan ülke.',
    revealNote:
      'CMIP5 (20/20 model) Akdeniz kuşağında yağışların -%16.9, net su dengesinin ise -%29.9 daralacağını gösteriyor.',
  },
  {
    targetIso: '152',
    targetNameTr: 'Şili',
    targetCoords: [-71.0, -33.5],
    clue:
      'Güney Amerika’nın Pasifik kıyısı boyunca uzanan; 2010’dan beri süren mega-kuraklık ve And buzullarının erimesiyle başkentinde su kesintisi planları hazırlanan ülke.',
    revealNote:
      'CMIP5 modellerinin tamamında (20/20) Şili yağışları yüzyıl sonuna kadar -%12.1 azalıyor.',
  },
  {
    targetIso: '818',
    targetNameTr: 'Mısır',
    targetCoords: [30.8, 26.8],
    clue:
      'Tatlı suyunun %95’inden fazlasını tek bir nehirden karşılayan; BM 2050 raporlarında hem yüksek baraj buharlaşması hem de deltasının deniz suyuyla tuzlanması açısından en kırılgan gösterilen Kuzey Afrika ülkesi.',
    revealNote:
      'Kişi başı doğal su arzı yılda 500 m³ (mutlak su kıtlığı) sınırının altında seyrediyor.',
  },
  {
    targetIso: '724',
    targetNameTr: 'İspanya',
    targetCoords: [-3.7, 40.2],
    clue:
      'Dünyanın en büyük zeytinyağı üreticisi olan; Katalonya ve Endülüs barajlarının %20’nin altına düşmesiyle tarımsal ve kentsel su kısıtlamaları uygulayan Avrupa ülkesi.',
    revealNote:
      'BM UNCCD raporlarına göre İber Yarımadası Avrupa kıtasında çölleşme riskinin en yüksek olduğu bölgedir.',
  },
  {
    targetIso: '356',
    targetNameTr: 'Hindistan',
    targetCoords: [78.5, 23.0],
    clue:
      'BM 2050 kuraklık raporunda şiddetli su kıtlığı yaşayacak 5 milyara yakın insanın en büyük bölümünü barındıran; milyonlarca sulama kuyusuyla yeraltı akiferleri hızla tükenen Güney Asya ülkesi.',
    revealNote:
      'Muson toplam yağışı artsa bile aşırı sıcaklar ve nüfus baskısı İndus-Ganj kuşağında kritik yeraltı suyu açığı yaratıyor.',
  },
];

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

interface GlobeFindGameProps {
  countries: CountryFeatureItem[];
  onScoreSaved: () => void;
}

export function GlobeFindGame({ countries, onScoreSaved }: GlobeFindGameProps) {
  const [qIdx, setQIdx] = useState(0);
  const [pickedCountry, setPickedCountry] = useState<ResolvedCountryData | null>(null);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>([20, 25]);
  const [roundScore, setRoundScore] = useState(0);
  const [distKm, setDistKm] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [alias, setAlias] = useState('');
  const [saved, setSaved] = useState(false);

  const currentQ = QUESTIONS[qIdx];

  const handleGlobePick = (country: ResolvedCountryData) => {
    if (pickedCountry || finished) return;

    setPickedCountry(country);
    if (country.isoNumeric === currentQ.targetIso) {
      setDistKm(0);
      setRoundScore(100);
      setTotalScore((s) => s + 100);
    } else {
      const km = haversineKm(country.centroid, currentQ.targetCoords);
      const pts = Math.max(0, Math.round(85 - km / 85));
      setDistKm(km);
      setRoundScore(pts);
      setTotalScore((s) => s + pts);
    }
    setFocusCoords([...currentQ.targetCoords]);
  };

  const handleNext = () => {
    if (qIdx + 1 >= QUESTIONS.length) {
      setFinished(true);
      return;
    }
    setQIdx((i) => i + 1);
    setPickedCountry(null);
  };

  const handleSave = async () => {
    if (saved) return;
    await submitGameScore({
      gameId: 'globe-find',
      playerAlias: alias || 'Gözlemci',
      score: totalScore,
      roundsCompleted: QUESTIONS.length,
      summaryNote: `3B Küre Üzerinde Bul skoru: ${totalScore}/500`,
    });
    setSaved(true);
    onScoreSaved();
  };

  const handleRestart = () => {
    setQIdx(0);
    setPickedCountry(null);
    setRoundScore(0);
    setTotalScore(0);
    setFinished(false);
    setSaved(false);
    setFocusCoords([20, 25]);
  };

  return (
    <div className="globe-find-layout">
      <div className="globe-find-map">
        <Globe3D
          countries={countries}
          metric="droughtBalance"
          scenario="rcp85"
          horizon="2050"
          selectedIso={pickedCountry?.isoNumeric ?? ''}
          focusCoords={focusCoords}
          onSelectCountry={handleGlobePick}
          neutralColors={true}
          highlightTargetIso={pickedCountry ? currentQ.targetIso : null}
        />
      </div>

      <div className="globe-find-sidebar">
        <div className="unigrid-heavy-rule" />
        <div className="round-counter">
          {finished ? `Toplam: ${totalScore} / 500` : `İpucu ${qIdx + 1} / ${QUESTIONS.length} · Puan: ${totalScore}`}
        </div>

        {!finished ? (
          <>
            <h2>Küre Üzerinde Bul</h2>
            <p className="clue-box">{currentQ.clue}</p>

            {!pickedCountry ? (
              <div className="waiting-pick-note">
                Soldaki 3B Dünya küresini çevir ve doğru ülkenin üzerine tıkla.
              </div>
            ) : (
              <div className="pick-result-box">
                <div className="pick-status">
                  {pickedCountry.isoNumeric === currentQ.targetIso ? (
                    <strong className="text-green">Tam İsabet! +100 Puan ({currentQ.targetNameTr})</strong>
                  ) : (
                    <strong>
                      Seçimin: {pickedCountry.nameTr} · Doğru Cevap:{' '}
                      <span className="text-red">{currentQ.targetNameTr}</span> ({distKm} km uzak · +{roundScore} Puan)
                    </strong>
                  )}
                </div>
                <p>{currentQ.revealNote}</p>
                <button type="button" className="swiss-btn swiss-btn-solid" onClick={handleNext}>
                  {qIdx + 1 >= QUESTIONS.length ? 'Sonucu Gör →' : 'Sıradaki İpucu →'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="pick-result-box">
            <h2>Harita Avı Tamamlandı: {totalScore} / 500</h2>
            <p>
              BM 2050 projeksiyonlarına göre kuraklık yalnızca çöl kuşaklarının değil, Akdeniz’den Şili’ye ve
              Güney Asya’ya kadar küresel gıda üretim havzalarının ortak geleceğini belirliyor.
            </p>
            <div className="score-submit-stack">
              <input
                type="text"
                placeholder="Adın veya Rumuz (opsiyonel)"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                disabled={saved}
                className="swiss-input"
              />
              <button
                type="button"
                className="swiss-btn swiss-btn-solid"
                onClick={handleSave}
                disabled={saved}
              >
                {saved ? 'Skor Kaydedildi' : 'Skoru Kaydet'}
              </button>
              <button type="button" className="swiss-btn swiss-btn-outline" onClick={handleRestart}>
                Tekrar Oyna
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
