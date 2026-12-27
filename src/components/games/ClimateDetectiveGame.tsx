import { useState } from 'react';
import {
  submitClimatePrediction,
  submitGameScore,
  type CommunityPredictionStat,
} from '../../services/huaweiCloudClient';
import type { MetricKey } from '../../types/climate';

interface DetectiveRound {
  regionCode: string;
  countryIso: string;
  regionTitle: string;
  metricKey: MetricKey;
  question: string;
  todayAnchorText: string;
  min: number;
  max: number;
  step: number;
  defaultGuess: number;
  actualAt3C: number;
  unit: string;
  explanation: string;
}

const ROUNDS: DetectiveRound[] = [
  {
    regionCode: 'MED',
    countryIso: '792',
    regionTitle: 'Türkiye ve Akdeniz Havzası',
    metricKey: 'cdd',
    question:
      'Dünya +3.0°C ısınırsa Türkiye’nin bulunduğu Akdeniz kuşağında yıllık kesintisiz yağışsız dönem kaç gün uzar?',
    todayAnchorText: 'İpucu: Bugün (~+1.1°C) zaten sanayi öncesine göre +5 gün uzamış durumda.',
    min: 0,
    max: 45,
    step: 1,
    defaultGuess: 15,
    actualAt3C: 27,
    unit: 'gün',
    explanation:
      'IPCC AR6 verisine göre +3°C ısınmada Akdeniz’de kış fırtına rotaları kuzeye kayar ve kesintisiz kurak seri yılda ortalama +27 gün uzar.',
  },
  {
    regionCode: 'AMZ',
    countryIso: '076',
    regionTitle: 'Amazon Havzası',
    metricKey: 'soilMoisture',
    question:
      '+3.0°C küresel ısınmada Amazon yağmur ormanlarında kök bölgesi toprak nemi yüzde kaç azalır?',
    todayAnchorText: 'İpucu: Bugün toprak nemi değişimi -2.7% seviyesinde.',
    min: -30,
    max: 0,
    step: 0.5,
    defaultGuess: -10,
    actualAt3C: -16.5,
    unit: '%',
    explanation:
      'Amazon kendi yağmurunun %40’ını ağaç terlemesiyle üretir; +3°C eşiğinde kurak mevsim uzar ve toprak nemi -%16.5 geriler.',
  },
  {
    regionCode: 'SWS',
    countryIso: '152',
    regionTitle: 'Orta Şili ve Batı Andlar',
    metricKey: 'soilMoisture',
    question:
      'Güney Yarımküre’nin en sert kuraklaşma merkezlerinden Şili’de +3.0°C ısınmada toprak nemi yüzde kaç düşer?',
    todayAnchorText: 'İpucu: Bugün bile toprak nemi -5.1% azalmış durumda.',
    min: -30,
    max: 0,
    step: 0.5,
    defaultGuess: -12,
    actualAt3C: -19.7,
    unit: '%',
    explanation:
      'Pasifik yüksek basıncının güçlenmesi cephe yağışlarını engeller; +3°C’de Orta Şili toprak nemi yaklaşık beşte bir (-%19.7) oranında erir.',
  },
  {
    regionCode: 'SAF',
    countryIso: '710',
    regionTitle: 'Güney Afrika Kuşağı',
    metricKey: 'cdd',
    question:
      '+3.0°C ısınmada Güney Afrika’da hiç yağmur yağmayan ardışık kurak gün serisi yılda kaç gün uzar?',
    todayAnchorText: 'İpucu: Bugünkü uzama +5 gün.',
    min: 0,
    max: 45,
    step: 1,
    defaultGuess: 14,
    actualAt3C: 25,
    unit: 'gün',
    explanation:
      'Subtropikal yüksek basıncın genişlemesiyle Güney Afrika’da kurak mevsim +25 gün uzayarak kentsel baraj sistemlerini zorlar.',
  },
  {
    regionCode: 'WNA',
    countryIso: '840',
    regionTitle: 'Colorado ve Batı Kuzey Amerika',
    metricKey: 'soilMoisture',
    question:
      '+3.0°C ısınmada ABD Batısı ve Colorado Havzası’nda toprak nemi yüzde kaç azalır?',
    todayAnchorText: 'İpucu: Dağlardaki "kar kuraklığı" nedeniyle bugün -3.9% seviyesinde.',
    min: -30,
    max: 0,
    step: 0.5,
    defaultGuess: -10,
    actualAt3C: -14.9,
    unit: '%',
    explanation:
      'Kış yağışının kardan yağmura dönmesi yaz aylarında toprağı besleyen kar erimesini bitirir ve nemi -%14.9 düşürür.',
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

  const formatVal = (val: number, unit: string) => {
    const sign = val > 0 ? '+' : '';
    return unit === '%' ? `${sign}${val.toFixed(1)}%` : `${sign}${Math.round(val)} gün`;
  };

  const handleLockGuess = async () => {
    if (revealed) return;
    const span = round.max - round.min;
    const err = Math.abs(guess - round.actualAt3C);
    const pts = Math.max(0, Math.round(100 * (1 - err / (span * 0.55))));

    setRoundScore(pts);
    setTotalScore((prev) => prev + pts);
    setRevealed(true);

    const stat = await submitClimatePrediction({
      regionCode: round.regionCode,
      countryIso: round.countryIso,
      metricKey: round.metricKey,
      warmingLevel: '3.0',
      predictedValue: guess,
      actualValue: round.actualAt3C,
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
      summaryNote: `5 bölgede +3°C IPCC tahmin skoru: ${totalScore}/500`,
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
    return Math.max(4, Math.min(100, (Math.abs(val) / Math.max(Math.abs(round.min), Math.abs(round.max))) * 100));
  };

  return (
    <div className="swiss-game-panel">
      <div className="game-intro-row">
        <div>
          <h2>İklim Dedektifi (+3.0°C Sınavı)</h2>
          <p>
            Kaydırıcıyla kuraklığın ne kadar şiddetleneceğini tahmin et; hem gerçek{' '}
            <strong>IPCC AR6</strong> verisiyle hem de diğer oyuncuların ortalamasıyla karşılaştır.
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
          <p className="hint-line">{round.todayAnchorText}</p>

          <div className="slider-zone">
            <div className="slider-live-value">{formatVal(guess, round.unit)}</div>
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
              <span>{formatVal(round.min, round.unit)}</span>
              <span>{formatVal(round.max, round.unit)}</span>
            </div>
          </div>

          {!revealed ? (
            <button type="button" className="swiss-btn swiss-btn-solid" onClick={handleLockGuess}>
              Tahmini Kilitle ve Veriyi Aç
            </button>
          ) : (
            <div className="reveal-comparison-box">
              <div className="reveal-score-head">
                <strong>Bu Turdan +{roundScore} Puan</strong>
                <span>Fark: {Math.abs(guess - round.actualAt3C).toFixed(1)} {round.unit}</span>
              </div>

              <div className="comp-bars">
                <div className="comp-row">
                  <span className="comp-name">Senin Tahminin</span>
                  <div className="comp-track">
                    <div className="comp-fill fill-dark" style={{ width: `${barWidthPct(guess)}%` }} />
                  </div>
                  <strong className="comp-num">{formatVal(guess, round.unit)}</strong>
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
                    <strong className="comp-num">{formatVal(communityStat.avgPredicted, round.unit)}</strong>
                  </div>
                )}

                <div className="comp-row">
                  <span className="comp-name">Gerçek IPCC AR6 Verisi</span>
                  <div className="comp-track">
                    <div
                      className="comp-fill fill-red"
                      style={{ width: `${barWidthPct(round.actualAt3C)}%` }}
                    />
                  </div>
                  <strong className="comp-num text-red">{formatVal(round.actualAt3C, round.unit)}</strong>
                </div>
              </div>

              <p className="reveal-explanation">{round.explanation}</p>

              <button type="button" className="swiss-btn swiss-btn-solid" onClick={handleNext}>
                {roundIdx + 1 >= ROUNDS.length ? 'Sonucu Gör →' : 'Sıradaki Bölge →'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="decision-card result-card">
          <div className="card-year-tag">5 BÖLGE TAMAMLANDI</div>
          <h3>Toplam Doğruluk Skorun: {totalScore} / 500</h3>
          <p>
            İnsanların büyük çoğunluğu +1.5°C ile +3.0°C arasındaki farkı doğrusal sanır; oysa toprak nemi kaybı ve
            ardışık kurak günler eşik aşıldığında katlanarak büyür.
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
              {saved ? 'Huawei Cloud RDS’e Kaydedildi' : 'Skoru Kaydet'}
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
