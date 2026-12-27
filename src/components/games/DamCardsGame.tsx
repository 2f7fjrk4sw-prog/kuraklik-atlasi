import { useState } from 'react';
import { submitGameScore } from '../../services/huaweiCloudClient';

interface DecisionCard {
  yearLabel: string;
  title: string;
  question: string;
  approveDelta: { dam: number; publicSupport: number };
  rejectDelta: { dam: number; publicSupport: number };
  factNote: string;
}

const CARDS: DecisionCard[] = [
  {
    yearLabel: '1. Yıl',
    title: 'Çürük Şehir Borularını Yenile',
    question:
      'Barajdan şehre gönderilen suyun %32’si eski borulardan toprağa sızıp kayboluyor. Ana caddeleri kazıp boruları değiştirmek trafiği aksatacak ama büyük su kurtaracak. Onaylıyor musun?',
    approveDelta: { dam: 12, publicSupport: -6 },
    rejectDelta: { dam: -11, publicSupport: 2 },
    factNote:
      'Türkiye’de belediye içme suyu şebekelerinde ortalama kayıp-kaçak oranı %32 civarındadır; yeni baraj yapmaktan daha çok su kazandırır.',
  },
  {
    yearLabel: '2. Yıl',
    title: 'Kaçak Yeraltı Kuyularına Göz Yum',
    question:
      'Kurak geçen kıştan sonra çiftçiler ruhsatsız derin su kuyuları açmak için izin istiyor. Bu yaz mahsul artar ama yeraltı su tablası çöker ve obruk riski büyür. İzin veriyor musun?',
    approveDelta: { dam: -15, publicSupport: 9 },
    rejectDelta: { dam: 5, publicSupport: -8 },
    factNote:
      'Fosil yeraltı suları binlerce yılda dolar; kontrolsüz kuyu pompajı Konya Havzası’nda yüzlerce obruğun oluşmasının ana nedenidir.',
  },
  {
    yearLabel: '3. Yıl',
    title: 'Vahşi Sulamadan Damla Sulamaya Geçiş',
    question:
      'Tarlaları hortumla göllendirmek yerine tüm havzada damla sulamayı zorunlu tutup ekipman desteği verelim. İlk yıl maliyet tepki çekecek ama su tüketimi düşecek.',
    approveDelta: { dam: 14, publicSupport: -5 },
    rejectDelta: { dam: -13, publicSupport: 3 },
    factNote:
      'Tatlı su tüketiminin yaklaşık %75’i tarımda kullanılır; açık kanal yerine damla sulama su kaybını yarıya indirir.',
  },
  {
    yearLabel: '4. Yıl',
    title: 'Belediye Parklarında Çim Sulamayı Kaldır',
    question:
      'Kavurucu yaz ortasında kavşak ve parklardaki çimleri şebeke suyuyla sulamayı bırakıp kurakçıl peyzaja geçelim. Bazı semt sakinleri sarı görüntüden şikâyetçi.',
    approveDelta: { dam: 9, publicSupport: -5 },
    rejectDelta: { dam: -9, publicSupport: 4 },
    factNote:
      'Yaz öğle saatlerinde çim sulamada kullanılan suyun yarısından fazlası daha toprağa işlemeden buharlaşır.',
  },
  {
    yearLabel: '5. Yıl',
    title: 'Çok Su İsteyen Ürünlere Kota Koy',
    question:
      'Su sıkıntısı çeken kapalı havzada mısır ve şekerpancarı ekimini sınırlayıp mercimek, nohut ve arpa ekimine teşvik verelim.',
    approveDelta: { dam: 13, publicSupport: -7 },
    rejectDelta: { dam: -14, publicSupport: 5 },
    factNote:
      'Havza su bütçesine uygun ürün deseni seçmek, kuraklaşan Akdeniz kuşağında tarımın ayakta kalmasının tek kalıcı yoludur.',
  },
  {
    yearLabel: '6. Yıl',
    title: 'Aşırı Tüketime Kademeli Su Tarifesi',
    question:
      'Sıcak hava dalgası baraj buharlaşmasını artırdı. Temel ev ihtiyacını ucuz tutup özel havuz dolduran ve aşırı su harcayanlara yüksek tarife uygulayalım mı?',
    approveDelta: { dam: 10, publicSupport: -6 },
    rejectDelta: { dam: -12, publicSupport: 3 },
    factNote:
      'Kademeli su fiyatlandırması, Cape Town "Sıfır Günü" krizinde günlük kentsel su tüketimini yarıya indiren en etkili araçlardan biri oldu.',
  },
  {
    yearLabel: '7. Yıl',
    title: 'Yeni Binalarda Yağmur Suyu Deposu Şartı',
    question:
      'Yeni yapılacak apartman ve fabrikalarda çatı yağmur suyu toplama deposunu zorunlu tutalım. Müteahhitler maliyet artışına itiraz ediyor.',
    approveDelta: { dam: 10, publicSupport: -4 },
    rejectDelta: { dam: -8, publicSupport: 2 },
    factNote:
      'Çatı yağmur hasadı ve gri su geri kazanımı hem kentsel sel baskınlarını azaltır hem şebeke suyu yükünü %20’ye kadar hafifletir.',
  },
  {
    yearLabel: '8. Yıl',
    title: 'Gece Şebeke Basıncını Düşür',
    question:
      'Sonbahar yağmurları gecikti. Gece 01:00–05:00 arasında şehir su basıncını hafifçe düşürerek boru sızıntılarını azaltalım mı?',
    approveDelta: { dam: 9, publicSupport: -6 },
    rejectDelta: { dam: -11, publicSupport: 2 },
    factNote:
      'Gece tüketim azaldığında borulardaki yüksek basınç sızıntıları büyütür; akıllı basınç yönetimi kesinti yapmadan ciddi su korur.',
  },
];

interface DamCardsGameProps {
  onScoreSaved: () => void;
}

export function DamCardsGame({ onScoreSaved }: DamCardsGameProps) {
  const [step, setStep] = useState(0);
  const [dam, setDam] = useState(55);
  const [support, setSupport] = useState(65);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [lastDeltaText, setLastDeltaText] = useState<string | null>(null);
  const [alias, setAlias] = useState('');
  const [saved, setSaved] = useState(false);

  const clamp = (v: number) => Math.max(0, Math.min(100, v));

  const collapsed = dam <= 0 || support <= 0;
  const finished = collapsed || step >= CARDS.length;

  const handleChoice = (approve: boolean) => {
    const card = CARDS[step];
    const delta = approve ? card.approveDelta : card.rejectDelta;
    const nextDam = clamp(dam + delta.dam);
    const nextSupport = clamp(support + delta.publicSupport);

    setDam(nextDam);
    setSupport(nextSupport);
    const dStr = `${delta.dam >= 0 ? '+' : ''}${delta.dam}% Baraj, ${delta.publicSupport >= 0 ? '+' : ''}${delta.publicSupport}% Halk Desteği`;
    setLastDeltaText(dStr);
    setLastFeedback(card.factNote);
    setStep((s) => s + 1);
  };

  const finalScore = collapsed
    ? Math.round(step * 25)
    : Math.round(dam * 2.6 + support * 2.2);

  const handleSaveScore = async () => {
    if (saved) return;
    await submitGameScore({
      gameId: 'dam-cards',
      playerAlias: alias || 'Gözlemci',
      score: finalScore,
      roundsCompleted: step,
      summaryNote: collapsed
        ? `${step}. yılda kriz (${dam <= 0 ? 'Baraj kurudu' : 'Destek bitti'})`
        : `8 yıl tamamlandı · Baraj %${dam}, Halk %${support}`,
    });
    setSaved(true);
    onScoreSaved();
  };

  const handleRestart = () => {
    setStep(0);
    setDam(55);
    setSupport(65);
    setLastFeedback(null);
    setLastDeltaText(null);
    setSaved(false);
  };

  return (
    <div className="swiss-game-panel">
      <div className="game-intro-row">
        <div>
          <h2>Barajı Kurtar</h2>
          <p>
            8 kurak yıl boyunca her yıl tek bir karara <strong>Onayla</strong> veya <strong>Reddet</strong> de.
            Ne baraj suyunu ne de halk desteğini sıfırlamadan 8 yılı tamamla.
          </p>
        </div>
        <div className="round-counter">
          {finished ? 'Tamamlandı' : `${step + 1} / ${CARDS.length}. Yıl`}
        </div>
      </div>

      {/* İki Ana Gösterge Çubuğu */}
      <div className="meters-grid">
        <div className="meter-box">
          <div className="meter-label-row">
            <span>Baraj Doluluğu</span>
            <strong>%{dam}</strong>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${dam}%`,
                backgroundColor: dam <= 25 ? '#D8291C' : '#111111',
              }}
            />
          </div>
        </div>

        <div className="meter-box">
          <div className="meter-label-row">
            <span>Halk Memnuniyeti</span>
            <strong>%{support}</strong>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${support}%`,
                backgroundColor: support <= 25 ? '#D8291C' : '#555555',
              }}
            />
          </div>
        </div>
      </div>

      {lastFeedback && (
        <div className="swiss-feedback-strip">
          <strong>Son Karar Etkisi ({lastDeltaText}):</strong> {lastFeedback}
        </div>
      )}

      {!finished ? (
        <div className="decision-card">
          <div className="card-year-tag">{CARDS[step].yearLabel}</div>
          <h3>{CARDS[step].title}</h3>
          <p>{CARDS[step].question}</p>

          <div className="decision-actions">
            <button
              type="button"
              className="swiss-btn swiss-btn-outline"
              onClick={() => handleChoice(false)}
            >
              Reddet
            </button>
            <button
              type="button"
              className="swiss-btn swiss-btn-solid"
              onClick={() => handleChoice(true)}
            >
              Onayla
            </button>
          </div>
        </div>
      ) : (
        <div className="decision-card result-card">
          <div className="card-year-tag">
            {collapsed ? 'KRİZ — SİSTEM ÇÖKTÜ' : '8 KURAK YIL ATLATILDI'}
          </div>
          <h3>
            {collapsed
              ? dam <= 0
                ? 'Baraj Sıfırlandı: Musluklar Kurudu'
                : 'Toplumsal Destek Sıfırlandı'
              : `Toplam Skor: ${finalScore} Puan`}
          </h3>
          <p>
            {collapsed
              ? 'Tek yönlü kararlar su bütçesini veya toplumsal uyumu tüketti. Kuraklık yönetimi teknik altyapı ile adil paylaşım arasında denge gerektirir.'
              : `8 yıl sonunda baraj doluluğunu %${dam}, halk desteğini %${support} seviyesinde tutmayı başardın.`}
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
              onClick={handleSaveScore}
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
