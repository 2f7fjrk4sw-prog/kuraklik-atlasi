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
  regionTitle: string;
  metricKey: MetricKey;
  horizon: ForecastHorizon;
  question: string;
  anchorText: string;
  min: number;
  max: number;
  step: number;
  defaultGuess: number;
  actualValue: number;
  unit: string;
  explanation: string;
}

const ROUNDS: DetectiveRound[] = [
  {
    regionCode: 'UN2050',
    countryIso: '792',
    regionTitle: 'BM UNCCD 2050 Küresel Kuraklık Tahmini',
    metricKey: 'waterStress',
    horizon: '2050',
    question:
      'Birleşmiş Milletler (UNCCD "Drought in Numbers") raporuna göre 2050 yılında dünya nüfusunun yüzde kaçı kuraklıktan doğrudan etkilenecek?',
    anchorText: 'İpucu: Bugün yaklaşık 2.3 milyar insan (~%29) su stresi altında yaşıyor.',
    min: 20,
    max: 95,
    step: 1,
    defaultGuess: 50,
    actualValue: 75,
    unit: '%',
    explanation:
      'BM UNCCD raporuna göre önlem alınmazsa 2050 yılına gelindiğinde dünya nüfusunun %75’inden fazlası (her 4 kişiden 3’ü) kuraklıktan etkilenecek ve 4.8–5.7 milyar insan yılda en az bir ay şiddetli su kıtlığı yaşayacak.',
  },
  {
    regionCode: 'MED',
    countryIso: '792',
    regionTitle: 'Türkiye ve Akdeniz Havzası (CMIP5 · RCP 8.5)',
    metricKey: 'precipChange',
    horizon: '2085',
    question:
      'IPCC-WG1/Atlas CMIP5 (20 model medyanı) verisine göre yüksek emisyon senaryosunda yüzyıl sonunda (2085) Akdeniz ve Anadolu’da yıllık toplam yağış yüzde kaç azalır?',
    anchorText: 'İpucu: 1986–2005 baz yağışı 475 mm/yıl; 2050 ortasında kayıp -%6.6 seviyesindedir.',
    min: -30,
    max: 5,
    step: 0.5,
    defaultGuess: -9,
    actualValue: -16.9,
    unit: '%',
    explanation:
      'IPCC-WG1/Atlas CMIP5_pr_land veri setindeki 20 modelin medyanına göre Akdeniz yağışı -%16.9 düşer; bu, dünya üzerindeki en keskin bölgesel yağış kaybıdır.',
  },
  {
    regionCode: 'MED',
    countryIso: '792',
    regionTitle: 'Akdeniz Buharlaşma ve Su Dengesi Kaybı (CMIP5)',
    metricKey: 'droughtBalance',
    horizon: '2085',
    question:
      'Aynı dönemde Akdeniz’de +4.0°C sıcaklık artışı buharlaşmayı da büyütünce net su dengesi (yağış eksi buharlaşma) yüzde kaç düşer?',
    anchorText: 'İpucu: Sadece yağış kaybı -%16.9’du; üzerine +4.02°C ısınmanın buharlaşma etkisini ekle.',
    min: -40,
    max: 0,
    step: 0.5,
    defaultGuess: -18,
    actualValue: -29.9,
    unit: '%',
    explanation:
      '20 CMIP5 modelinin tamamı (20/20) kuraklaşmada hemfikirdir: -%16.9 yağış düşüşü ile +4.02°C ısınmanın yarattığı buharlaşma birleştiğinde havza su dengesi -%29.9 daralır.',
  },
  {
    regionCode: 'SWS',
    countryIso: '152',
    regionTitle: 'Orta Şili ve Batı Andlar (CMIP5 · RCP 8.5)',
    metricKey: 'precipChange',
    horizon: '2085',
    question:
      'Güney Yarımküre’nin mega-kuraklık merkezi Şili’de (SWS) CMIP5 modellerine göre yüzyıl sonunda yıllık yağış yüzde kaç azalır?',
    anchorText: 'İpucu: 2050 yılında orta senaryoda bile yağış kaybı -%6.0 düzeyindedir.',
    min: -25,
    max: 5,
    step: 0.5,
    defaultGuess: -8,
    actualValue: -12.1,
    unit: '%',
    explanation:
      'CMIP5_pr_land medyanına göre Şili kuşağında yağışlar -%12.1 azalırken +3.74°C ısınmayla birlikte net kuraklık su açığı -%23’e ulaşır.',
  },
  {
    regionCode: 'SAF',
    countryIso: '710',
    regionTitle: 'Güney Afrika Kuşağı (CMIP5 · RCP 8.5)',
    metricKey: 'droughtBalance',
    horizon: '2085',
    question:
      'Cape Town "Sıfır Günü" su krizinin yaşandığı Güneybatı Afrika’da (WSAF) +4.28°C ısınma ve yağış kaybıyla net su dengesi yüzde kaç geriler?',
    anchorText: 'İpucu: 2050 yılında mevcut eğilimle su dengesi kaybı -%8.3’tür.',
    min: -35,
    max: 0,
    step: 0.5,
    defaultGuess: -14,
    actualValue: -22.8,
    unit: '%',
    explanation:
      'CMIP5 modellerinin 20’sinin tamamında Güney Afrika kuraklaşır: -%9.1 yağış düşüşü ve +4.28°C karasal ısınma net su bütçesini -%22.8 eritir.',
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

  const formatVal = (val: number) => {
    if (round.regionCode === 'UN2050') return `%${Math.round(val)}`;
    const sign = val > 0 ? '+' : '';
    return `${sign}${val.toFixed(1)}%`;
  };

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
      playerAlias: alias || 'Gözlemci',
      score: totalScore,
      roundsCompleted: ROUNDS.length,
      summaryNote: `CMIP5 & BM gelecek tahmini skoru: ${totalScore}/500`,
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
    const maxMag = Math.max(Math.abs(round.min), Math.abs(round.max));
    return Math.max(4, Math.min(100, (Math.abs(val) / maxMag) * 100));
  };

  return (
    <div className="swiss-game-panel">
      <div className="game-intro-row">
        <div>
          <h2>İklim Dedektifi (BM &amp; CMIP5 Gelecek Sınavı)</h2>
          <p>
            2050 ve yüzyıl sonu kuraklık tahminlerini kaydırıcıyla işaretle; gerçek{' '}
            <strong>BM UNCCD</strong> ve <strong>IPCC CMIP5</strong> verileriyle karşılaştır.
          </p>
        </div>
        <div className="round-counter">
          {finished ? `Toplam: ${totalScore} / 500` : `Soru ${roundIdx + 1} / ${ROUNDS.length} · Puan: ${totalScore}`}
        </div>
      </div>

      {!finished ? (
        <div className="decision-card">
          <div className="card-year-tag">{round.regionTitle}</div>
          <h3>{round.question}</h3>
          <p className="hint-line">{round.anchorText}</p>

          <div className="slider-zone">
            <div className="slider-live-value">{formatVal(guess)}</div>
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
              <span>{formatVal(round.min)}</span>
              <span>{formatVal(round.max)}</span>
            </div>
          </div>

          {!revealed ? (
            <button type="button" className="swiss-btn swiss-btn-solid" onClick={handleLockGuess}>
              Tahmini Kilitle ve Raporu Aç
            </button>
          ) : (
            <div className="reveal-comparison-box">
              <div className="reveal-score-head">
                <strong>Bu Turdan +{roundScore} Puan</strong>
                <span>Sapma: {Math.abs(guess - round.actualValue).toFixed(1)} {round.unit}</span>
              </div>

              <div className="comp-bars">
                <div className="comp-row">
                  <span className="comp-name">Senin Tahminin</span>
                  <div className="comp-track">
                    <div className="comp-fill fill-dark" style={{ width: `${barWidthPct(guess)}%` }} />
                  </div>
                  <strong className="comp-num">{formatVal(guess)}</strong>
                </div>

                {communityStat && (
                  <div className="comp-row">
                    <span className="comp-name">Oyuncu Ortalaması ({communityStat.sampleCount} kişi)</span>
                    <div className="comp-track">
                      <div
                        className="comp-fill fill-gray"
                        style={{ width: `${barWidthPct(communityStat.avgPredicted)}%` }}
                      />
                    </div>
                    <strong className="comp-num">{formatVal(communityStat.avgPredicted)}</strong>
                  </div>
                )}

                <div className="comp-row">
                  <span className="comp-name">Resmî Rapor Verisi</span>
                  <div className="comp-track">
                    <div
                      className="comp-fill fill-red"
                      style={{ width: `${barWidthPct(round.actualValue)}%` }}
                    />
                  </div>
                  <strong className="comp-num text-red">{formatVal(round.actualValue)}</strong>
                </div>
              </div>

              <p className="reveal-explanation">{round.explanation}</p>

              <button type="button" className="swiss-btn swiss-btn-solid" onClick={handleNext}>
                {roundIdx + 1 >= ROUNDS.length ? 'Sonucu Gör →' : 'Sıradaki Soru →'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="decision-card result-card">
          <div className="card-year-tag">5 SORU TAMAMLANDI</div>
          <h3>Toplam Doğruluk Skorun: {totalScore} / 500</h3>
          <p>
            BM kuraklık raporları ve CMIP5 projeksiyonları aynı noktaya işaret ediyor: Yağış kaybı tek başına küçük
            görünse bile sıcaklık artışıyla birleşen buharlaşma su bütçesini hızla eritiyor.
          </p>

          <div className="score-submit-row">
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
