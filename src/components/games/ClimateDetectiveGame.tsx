import { useState } from 'react';
import {
  submitClimatePrediction,
  submitGameScore,
  type CommunityPredictionStat,
} from '../../services/huaweiCloudClient';
import type { ForecastHorizon, MetricKey } from '../../types/climate';

interface DetectiveRound {
  regionCode: string;
  countryIso: string;
  topicTitle: string;
  metricKey: MetricKey;
  horizon: ForecastHorizon;
  question: string;
  hintText: string;
  min: number;
  max: number;
  step: number;
  defaultGuess: number;
  actualValue: number;
  formatLabel: (v: number) => string;
  explanation: string;
}

const ROUNDS: DetectiveRound[] = [
  {
    regionCode: 'UN2050',
    countryIso: '792',
    topicTitle: '2050 Dünya Nüfusu ve Kuraklık',
    metricKey: 'waterStress',
    horizon: '2050',
    question:
      'Birleşmiş Milletler raporuna göre 2050 yılında dünyadaki her 100 kişiden kaçı kuraklıktan etkilenecek?',
    hintText: 'İpucu: Bugün her 100 kişiden yaklaşık 29’u su sıkıntısı çekiyor.',
    min: 20,
    max: 100,
    step: 1,
    defaultGuess: 50,
    actualValue: 75,
    formatLabel: (v) => `100 kişiden ${Math.round(v)}’i`,
    explanation:
      'Birleşmiş Milletler tahminine göre 2050 yılında dünyadaki her 100 kişiden 75’i (yani nüfusun dörtte üçü) kuraklıktan doğrudan etkilenecek.',
  },
  {
    regionCode: 'MED_RAIN',
    countryIso: '792',
    topicTitle: 'Türkiye ve Akdeniz Yağmurları',
    metricKey: 'precipChange',
    horizon: '2085',
    question:
      'Önlem alınmazsa yüzyıl sonunda Türkiye’nin de içinde bulunduğu Akdeniz kuşağında yağmurlar yüzde kaç azalacak?',
    hintText: 'İpucu: 2050 yılında bile yağmurlarda yaklaşık %7 düşüş bekleniyor.',
    min: 0,
    max: 35,
    step: 1,
    defaultGuess: 10,
    actualValue: 17,
    formatLabel: (v) => `%${Math.round(v)} azalır`,
    explanation:
      'İklim modellerine göre Akdeniz ve Anadolu’da yıllık yağmurlar yaklaşık %17 azalacak. Bu oran dünyadaki en sert yağış kaybıdır.',
  },
  {
    regionCode: 'MED_LOSS',
    countryIso: '792',
    topicTitle: 'Sıcaklık ve Buharlaşma Etkisi',
    metricKey: 'droughtBalance',
    horizon: '2085',
    question:
      'Yağmurun azalmasına ek olarak hava +4°C daha ısınıp barajlardaki suyu buharlaştırdığında Akdeniz’in toplam su dengesi yüzde kaç kayıp yaşar?',
    hintText: 'İpucu: Sadece yağmur kaybı %17’ydi; sıcaklığın buharlaştırdığı suyu da üzerine ekle.',
    min: 0,
    max: 45,
    step: 1,
    defaultGuess: 20,
    actualValue: 30,
    formatLabel: (v) => `%${Math.round(v)} su kaybı`,
    explanation:
      'Azalan yağmur ile kavurucu sıcakların yarattığı buharlaşma birleştiğinde bölgedeki kullanılabilir su dengesi yaklaşık %30 daralır.',
  },
  {
    regionCode: 'UN2030_MIG',
    countryIso: '818',
    topicTitle: '2030 Su Göçü Riski',
    metricKey: 'waterStress',
    horizon: '2030',
    question:
      'Birleşmiş Milletler’e göre 2030 yılına kadar kaç milyon insan ağır kuraklık yüzünden yaşadığı yeri terk etme riskiyle karşılaşacak?',
    hintText: 'İpucu: Türkiye nüfusunun (85 milyon) birkaç katını düşün.',
    min: 100,
    max: 1000,
    step: 25,
    defaultGuess: 350,
    actualValue: 700,
    formatLabel: (v) => `${Math.round(v)} milyon kişi`,
    explanation:
      'Birleşmiş Milletler raporlarına göre 2030’a kadar yaklaşık 700 milyon insan şiddetli su kıtlığı nedeniyle göç riskiyle karşı karşıya.',
  },
  {
    regionCode: 'UN2040_CHILD',
    countryIso: '356',
    topicTitle: '2040 Çocuklar ve Su Kıtlığı',
    metricKey: 'waterStress',
    horizon: '2040',
    question:
      '2040 yılında dünyadaki her 100 çocuktan kaçı aşırı su kıtlığı yaşanan bölgelerde büyüyecek?',
    hintText: 'İpucu: UNICEF bu oranı "her 4 çocuktan 1’i" düzeyinde uyarıyor.',
    min: 5,
    max: 60,
    step: 1,
    defaultGuess: 15,
    actualValue: 25,
    formatLabel: (v) => `100 çocuktan ${Math.round(v)}’i`,
    explanation:
      'UNICEF ve BM tahminlerine göre 2040 yılında dünyadaki her 4 çocuktan 1’i (%25) aşırı yüksek su sıkıntısı çeken bölgelerde yaşayacak.',
  },
];

interface ClimateDetectiveGameProps {
  onScoreSaved: () => void;
}

export function ClimateDetectiveGame({ onScoreSaved }: ClimateDetectiveGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [guess, setGuess] = useState<number>(ROUNDS[0].defaultGuess);
  const [revealed, setRevealed] = useState(false);
  const [communityStat, setCommunityStat] = useState<CommunityPredictionStat | null>(null);
  const [roundScore, setRoundScore] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [alias, setAlias] = useState('');
  const [saved, setSaved] = useState(false);

  const round = ROUNDS[roundIdx];

  const handleLockGuess = async () => {
    if (revealed) return;
    const span = round.max - round.min;
    const err = Math.abs(guess - round.actualValue);
    const pts = Math.max(0, Math.round(100 * (1 - err / (span * 0.55))));

    setRoundScore(pts);
    setTotalScore((prev) => prev + pts);
    setRevealed(true);

    const stat = await submitClimatePrediction({
      regionCode: round.regionCode,
      countryIso: round.countryIso,
      metricKey: round.metricKey,
      warmingLevel: round.horizon,
      predictedValue: guess,
      actualValue: round.actualValue,
    });
    setCommunityStat(stat);
  };

  const handleNext = () => {
    if (roundIdx + 1 >= ROUNDS.length) {
      setFinished(true);
      return;
    }
    const nextIdx = roundIdx + 1;
    setRoundIdx(nextIdx);
    setGuess(ROUNDS[nextIdx].defaultGuess);
    setRevealed(false);
    setCommunityStat(null);
  };

  const handleSaveFinal = async () => {
    if (saved) return;
    await submitGameScore({
      gameId: 'detective',
      playerAlias: alias || 'Oyuncu',
      score: totalScore,
      roundsCompleted: ROUNDS.length,
      summaryNote: `Gelecek Tahmini skoru: ${totalScore}/500`,
    });
    setSaved(true);
    onScoreSaved();
  };

  const handleRestart = () => {
    setRoundIdx(0);
    setGuess(ROUNDS[0].defaultGuess);
    setRevealed(false);
    setCommunityStat(null);
    setRoundScore(0);
    setTotalScore(0);
    setFinished(false);
    setSaved(false);
  };

  const barWidthPct = (val: number) => {
    return Math.max(5, Math.min(100, ((val - round.min) / (round.max - round.min)) * 100));
  };

  return (
    <div className="swiss-game-panel">
      <div className="game-intro-row">
        <div>
          <h2>Gelecek Tahmini</h2>
          <p>
            Kaydırıcıyı hareket ettirerek kuraklığın gelecekte nereye varacağını tahmin et, gerçek rapor
            sonucuyla karşılaştır.
          </p>
        </div>
        <div className="round-counter">
          {finished ? `Toplam: ${totalScore} / 500` : `Soru ${roundIdx + 1} / ${ROUNDS.length}`}
        </div>
      </div>

      {!finished ? (
        <div className="decision-card">
          <div className="card-year-tag">{round.topicTitle}</div>
          <h3>{round.question}</h3>
          <p className="hint-line">{round.hintText}</p>

          <div className="slider-zone">
            <div className="slider-live-value">{round.formatLabel(guess)}</div>
            <input
              type="range"
              min={round.min}
              max={round.max}
              step={round.step}
              value={guess}
              disabled={revealed}
              onChange={(e) => setGuess(Number(e.target.value))}
              className="swiss-slider"
            />
            <div className="slider-scale-labels">
              <span>{round.formatLabel(round.min)}</span>
              <span>{round.formatLabel(round.max)}</span>
            </div>
          </div>

          {!revealed ? (
            <button type="button" className="swiss-btn swiss-btn-solid" onClick={handleLockGuess}>
              Tahminimi Kontrol Et
            </button>
          ) : (
            <div className="reveal-comparison-box">
              <div className="reveal-score-head">
                <strong>+{roundScore} Puan Kazandın</strong>
              </div>

              <div className="comp-bars">
                <div className="comp-row">
                  <span className="comp-name">Senin Tahminin</span>
                  <div className="comp-track">
                    <div className="comp-fill fill-dark" style={{ width: `${barWidthPct(guess)}%` }} />
                  </div>
                  <strong className="comp-num">{round.formatLabel(guess)}</strong>
                </div>

                {communityStat && (
                  <div className="comp-row">
                    <span className="comp-name">Diğer Oyuncular</span>
                    <div className="comp-track">
                      <div
                        className="comp-fill fill-gray"
                        style={{ width: `${barWidthPct(communityStat.avgPredicted)}%` }}
                      />
                    </div>
                    <strong className="comp-num">{round.formatLabel(communityStat.avgPredicted)}</strong>
                  </div>
                )}

                <div className="comp-row">
                  <span className="comp-name">Gerçek Rapor Verisi</span>
                  <div className="comp-track">
                    <div
                      className="comp-fill fill-red"
                      style={{ width: `${barWidthPct(round.actualValue)}%` }}
                    />
                  </div>
                  <strong className="comp-num text-red">{round.formatLabel(round.actualValue)}</strong>
                </div>
              </div>

              <p className="reveal-explanation">{round.explanation}</p>

              <button type="button" className="swiss-btn swiss-btn-solid" onClick={handleNext}>
                {roundIdx + 1 >= ROUNDS.length ? 'Sonucu Gör →' : 'Sonraki Soru →'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="decision-card result-card">
          <div className="card-year-tag">OYUN BİTTİ</div>
          <h3>Toplam Skorun: {totalScore} / 500</h3>
          <p>
            Gelecek tahminleri kesin bir kader değil; su israfını önlemek ve emisyonları düşürmek bu tabloyu
            değiştirebilir.
          </p>

          <div className="score-submit-row">
            <input
              type="text"
              placeholder="Adın (isteğe bağlı)"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              disabled={saved}
              className="swiss-input"
            />
            <button
              type="button"
              className="swiss-btn swiss-btn-solid"
              onClick={handleSaveFinal}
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
  );
}
