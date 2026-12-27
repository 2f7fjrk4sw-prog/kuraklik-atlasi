import type {
  CountryClimateRecord,
  HotspotPreset,
  IpccRegionProfile,
  ResolvedCountryData,
  WarmingLevel,
  WarmingValues,
} from '../types/climate';

export const WARMING_LEVELS: {
  id: WarmingLevel;
  labelTr: string;
  shortLabel: string;
  periodNoteTr: string;
}[] = [
  {
    id: 'baseline',
    labelTr: 'Yakın Geçmiş (1995–2014)',
    shortLabel: 'Baz (~1.1°C)',
    periodNoteTr: 'Gözlenen referans dönem · Sanayi öncesine göre ~+1.1°C',
  },
  {
    id: '1.5',
    labelTr: '+1.5°C Küresel Isınma',
    shortLabel: '+1.5°C',
    periodNoteTr: 'Paris Anlaşması alt eşiği · 2030’ların başı (orta senaryo)',
  },
  {
    id: '2.0',
    labelTr: '+2.0°C Küresel Isınma',
    shortLabel: '+2.0°C',
    periodNoteTr: 'Paris üst sınırı · Tarımsal kuraklık kırılma eşiği',
  },
  {
    id: '3.0',
    labelTr: '+3.0°C Küresel Isınma',
    shortLabel: '+3.0°C',
    periodNoteTr: 'Mevcut küresel politikaların yüzyıl sonu yönelimi',
  },
  {
    id: '4.0',
    labelTr: '+4.0°C Küresel Isınma',
    shortLabel: '+4.0°C',
    periodNoteTr: 'Yüksek emisyon yörüngesi (SSP5-8.5) · Kalıcı kuraklaşma',
  },
];

export const IPCC_REGIONS: Record<string, IpccRegionProfile> = {
  MED: {
    code: 'MED',
    nameTr: 'Akdeniz ve Anadolu Havzası',
    subtitleTr: 'Güney Avrupa, Türkiye, Levant ve Mağrip kıyıları',
    center: [32.5, 38.5],
    confidence: 'Yüksek',
    soilMoisture: { baseline: -4.6, '1.5': -7.4, '2.0': -11.2, '3.0': -18.1, '4.0': -25.6 },
    cddDelta: { baseline: 5, '1.5': 9, '2.0': 15, '3.0': 27, '4.0': 40 },
    cddBaseDays: 64,
    waterStress: { baseline: 54, '1.5': 62, '2.0': 72, '3.0': 87, '4.0': 102 },
    mechanismTr:
      'Hadley hücresinin kutuplara doğru genişlemesi kış fırtına rotalarını kuzeye iterken, artan sıcaklık atmosferin buhar basıncı açığını (susuzluğunu) her 1°C’de ~%7 büyütür.',
    impactNoteTr:
      'IPCC AR6 raporunda gezegenin en kesin kuraklaşma odaklarından biri. Kış kar örtüsü kaybı barajların ilkbahar beslenmesini keskin biçimde düşürüyor.',
  },
  WCE: {
    code: 'WCE',
    nameTr: 'Batı ve Orta Avrupa',
    subtitleTr: 'Fransa, Almanya, Alpler ve Tuna Havzası',
    center: [10.0, 48.5],
    confidence: 'Orta-Yüksek',
    soilMoisture: { baseline: -1.9, '1.5': -3.5, '2.0': -6.0, '3.0': -10.8, '4.0': -16.1 },
    cddDelta: { baseline: 2, '1.5': 4, '2.0': 7, '3.0': 13, '4.0': 20 },
    cddBaseDays: 24,
    waterStress: { baseline: 26, '1.5': 31, '2.0': 37, '3.0': 48, '4.0': 61 },
    mechanismTr:
      'Kış yağışları hafif artsa da yaz sıcak hava dalgaları ve Alp buzullarının erimesi Temmuz–Ağustos toprak nemini hızla tüketiyor.',
    impactNoteTr:
      'Ren, Loire ve Tuna nehirlerinde yaz sonu düşük debi; nehir taşımacılığı, nükleer santral soğutma suyu ve yağmura dayalı tahıl tarımını zorluyor.',
  },
  NEU: {
    code: 'NEU',
    nameTr: 'Kuzey Avrupa ve İskandinavya',
    subtitleTr: 'İskandinav Yarımadası, Baltık ve Britanya Kuzeyi',
    center: [15.0, 61.0],
    confidence: 'Orta-Yüksek',
    soilMoisture: { baseline: 1.1, '1.5': 1.8, '2.0': 2.4, '3.0': 3.1, '4.0': 3.6 },
    cddDelta: { baseline: -1, '1.5': -1, '2.0': 0, '3.0': 2, '4.0': 4 },
    cddBaseDays: 18,
    waterStress: { baseline: 9, '1.5': 10, '2.0': 12, '3.0': 15, '4.0': 18 },
    mechanismTr:
      'Kutup yönlü nem taşınımı yıllık toplam yağışı artırıyor; ancak erken kar erimesi yaz sonu kısa süreli toprak kuruluğu yaratabiliyor.',
    impactNoteTr:
      'Yıllık ölçekte su fazlası korunsa da 2018 İskandinav sıcak dalgası gibi mevsimsel orman yangını riskleri belirginleşiyor.',
  },
  EEU: {
    code: 'EEU',
    nameTr: 'Doğu Avrupa ve Karadeniz Kuzeyi',
    subtitleTr: 'Ukrayna Bozkırları, Batı Rusya ve Belarus',
    center: [34.0, 51.0],
    confidence: 'Orta',
    soilMoisture: { baseline: -1.4, '1.5': -2.6, '2.0': -4.5, '3.0': -8.2, '4.0': -12.4 },
    cddDelta: { baseline: 2, '1.5': 3, '2.0': 6, '3.0': 10, '4.0': 16 },
    cddBaseDays: 27,
    waterStress: { baseline: 21, '1.5': 25, '2.0': 30, '3.0': 39, '4.0': 49 },
    mechanismTr:
      'İlkbahar kar erimesinin erkene kayması, dünyanın en verimli çernozyom (kara toprak) kuşağında yaz ortası nem açığı oluşturuyor.',
    impactNoteTr:
      'Küresel buğday ve ayçiçeği arzının ana koridorunda kurak yılların sıklığı artıyor.',
  },
  ARP: {
    code: 'ARP',
    nameTr: 'Arap Yarımadası ve Güney Mezopotamya',
    subtitleTr: 'Körfez, Hicaz ve Dicle-Fırat Aşağı Havzası',
    center: [45.0, 25.0],
    confidence: 'Orta-Yüksek',
    soilMoisture: { baseline: -3.8, '1.5': -6.1, '2.0': -9.2, '3.0': -14.5, '4.0': -20.2 },
    cddDelta: { baseline: 4, '1.5': 8, '2.0': 13, '3.0': 21, '4.0': 30 },
    cddBaseDays: 185,
    waterStress: { baseline: 92, '1.5': 98, '2.0': 105, '3.0': 118, '4.0': 132 },
    mechanismTr:
      'Halihazırda hiper-kurak olan kuşakta aşırı yüzey sıcaklıkları potansiyel buharlaşmayı rekor düzeye çıkarıyor.',
    impactNoteTr:
      'Yenilenebilir tatlı su sınırı aşılmış durumda; su arzı büyük ölçüde fosil akifer çekimine ve enerji yoğun deniz suyu arıtımına bağımlı.',
  },
  WCA: {
    code: 'WCA',
    nameTr: 'Batı ve Orta Asya',
    subtitleTr: 'İran Platosu, Yukarı Mezopotamya, Kafkasya ve Aral Havzası',
    center: [56.0, 36.0],
    confidence: 'Yüksek',
    soilMoisture: { baseline: -4.1, '1.5': -6.7, '2.0': -10.1, '3.0': -16.0, '4.0': -22.5 },
    cddDelta: { baseline: 5, '1.5': 9, '2.0': 14, '3.0': 24, '4.0': 35 },
    cddBaseDays: 96,
    waterStress: { baseline: 78, '1.5': 86, '2.0': 94, '3.0': 109, '4.0': 124 },
    mechanismTr:
      'Zagros, Elburz ve Pamir dağlarındaki kar/buzul rezervlerinin küçülmesi kurak yaz aylarındaki nehir baz akışını zayıflatıyor.',
    impactNoteTr:
      'Urmiye ve Aral benzeri kapalı havza göllerinde küçülme, yeraltı suyu çökmesi ve tuzlanma en kritik tehdit.',
  },
  SAS: {
    code: 'SAS',
    nameTr: 'Güney Asya ve İndus-Ganj Ovası',
    subtitleTr: 'Hindistan, Pakistan, Bangladeş ve Nepal',
    center: [78.0, 23.5],
    confidence: 'Orta',
    soilMoisture: { baseline: -0.6, '1.5': -0.2, '2.0': 0.5, '3.0': 1.2, '4.0': 1.6 },
    cddDelta: { baseline: 2, '1.5': 3, '2.0': 5, '3.0': 8, '4.0': 12 },
    cddBaseDays: 92,
    waterStress: { baseline: 74, '1.5': 81, '2.0': 88, '3.0': 99, '4.0': 112 },
    mechanismTr:
      'Muson toplam yağışı CMIP6 modellerinde hafif artış gösterse de yağış kısa ve yıkıcı sağanaklara sıkışıyor; muson öncesi (Nisan–Mayıs) aşırı sıcaklar toprağı kavuruyor.',
    impactNoteTr:
      'Toprak nemi ortalaması nötr görünse bile yoğun nüfus ve pompaj nedeniyle Kuzeybatı Hindistan ve Pakistan dünyanın en ağır yeraltı suyu stresini yaşıyor.',
  },
  EAS: {
    code: 'EAS',
    nameTr: 'Doğu Asya',
    subtitleTr: 'Kuzey Çin Ovası, Kore Yarımadası ve Japonya',
    center: [114.0, 35.5],
    confidence: 'Orta',
    soilMoisture: { baseline: -1.1, '1.5': -1.9, '2.0': -3.2, '3.0': -5.8, '4.0': -8.9 },
    cddDelta: { baseline: 1, '1.5': 2, '2.0': 4, '3.0': 7, '4.0': 11 },
    cddBaseDays: 46,
    waterStress: { baseline: 44, '1.5': 49, '2.0': 55, '3.0': 66, '4.0': 78 },
    mechanismTr:
      'Sarı Nehir ve Kuzey Çin Ovası’nda ısınma kaynaklı buharlaşma artışı, muson yağışlarındaki dalgalanmayla birleşerek ani "flaş kuraklık" olaylarını tetikliyor.',
    impactNoteTr:
      'Çin’in tahıl ambarı Kuzey Ovası’nda yeraltı su tablası derinleşirken Güney-Kuzey su transfer projelerine bağımlılık artıyor.',
  },
  SEA: {
    code: 'SEA',
    nameTr: 'Güneydoğu Asya',
    subtitleTr: 'Hindiçin, Malezya ve Endonezya Takımadaları',
    center: [108.0, 8.0],
    confidence: 'Orta',
    soilMoisture: { baseline: -0.5, '1.5': -1.0, '2.0': -1.8, '3.0': -3.4, '4.0': -5.5 },
    cddDelta: { baseline: 1, '1.5': 3, '2.0': 5, '3.0': 9, '4.0': 14 },
    cddBaseDays: 32,
    waterStress: { baseline: 19, '1.5': 22, '2.0': 26, '3.0': 33, '4.0': 41 },
    mechanismTr:
      'El Niño yıllarında güçlenen kurak dönemler turba bataklıklarını kurutarak yangın riskini büyütüyor; Mekong deltası tuzlu su girişimiyle karşı karşıya.',
    impactNoteTr:
      'Çeltik (pirinç) üretiminde yağış takvimi kaymaları ekim dönemlerini zorlaştırıyor.',
  },
  SAU: {
    code: 'SAU',
    nameTr: 'Güney ve Güneybatı Avustralya',
    subtitleTr: 'Murray-Darling Havzası ve Perth Kuşağı',
    center: [138.0, -31.0],
    confidence: 'Yüksek',
    soilMoisture: { baseline: -3.7, '1.5': -6.2, '2.0': -9.7, '3.0': -15.6, '4.0': -21.8 },
    cddDelta: { baseline: 4, '1.5': 8, '2.0': 13, '3.0': 22, '4.0': 33 },
    cddBaseDays: 78,
    waterStress: { baseline: 36, '1.5': 43, '2.0': 51, '3.0': 65, '4.0': 80 },
    mechanismTr:
      'Güney Okyanusu fırtına kuşağının Antarktika’ya doğru çekilmesi kış yağışlarını kalıcı olarak azaltıyor.',
    impactNoteTr:
      '"Milenyum Kuraklığı" benzeri çok yıllı akış düşüşleri ve okaliptüs ormanı mega-yangınları daha sık görülüyor.',
  },
  SAH: {
    code: 'SAH',
    nameTr: 'Sahra ve Kuzey Afrika İç Kuşağı',
    subtitleTr: 'Sahra Çölü ve Nil Aşağı Vadisi',
    center: [18.0, 23.5],
    confidence: 'Orta',
    soilMoisture: { baseline: -2.4, '1.5': -4.0, '2.0': -6.3, '3.0': -10.2, '4.0': -14.5 },
    cddDelta: { baseline: 3, '1.5': 6, '2.0': 10, '3.0': 17, '4.0': 25 },
    cddBaseDays: 240,
    waterStress: { baseline: 86, '1.5': 92, '2.0': 99, '3.0': 112, '4.0': 125 },
    mechanismTr:
      'Subtropikal yüksek basınç kuşağı altında yağış neredeyse sıfıra yakın; vahalar ve Nil koridoru dışındaki yaşam tamamen yeraltı suyuna bağlı.',
    impactNoteTr:
      'Mısır gibi aşağı havza ülkelerinde yukarı havza yağış değişimleri ve yüksek baraj buharlaşması hayati önem taşıyor.',
  },
  WAF: {
    code: 'WAF',
    nameTr: 'Batı Afrika ve Sahel Kuşağı',
    subtitleTr: 'Senegal’den Çad Gölü’ne ve Gine Körfezi’ne',
    center: [2.0, 12.5],
    confidence: 'Orta',
    soilMoisture: { baseline: -1.6, '1.5': -2.8, '2.0': -4.4, '3.0': -7.5, '4.0': -11.2 },
    cddDelta: { baseline: 2, '1.5': 5, '2.0': 8, '3.0': 14, '4.0': 21 },
    cddBaseDays: 112,
    waterStress: { baseline: 24, '1.5': 29, '2.0': 35, '3.0': 47, '4.0': 60 },
    mechanismTr:
      'Batı Sahel (Senegal, Moritanya) belirgin kuraklaşma yaşarken Orta Sahel’de yağış sezonu geç başlayıp aşırı sağanaklarla kesiliyor.',
    impactNoteTr:
      'Sulama altyapısı sınırlı olduğu için yağmura bağımlı darı ve sorgum tarımı yağış takvimindeki 15 günlük kaymaya bile çok duyarlı.',
  },
  EAF: {
    code: 'EAF',
    nameTr: 'Doğu Afrika ve Afrika Boynuzu',
    subtitleTr: 'Etiyopya Yaylaları, Kenya, Somali ve Büyük Göller',
    center: [39.0, 4.0],
    confidence: 'Orta',
    soilMoisture: { baseline: 0.4, '1.5': 1.1, '2.0': 1.9, '3.0': 3.2, '4.0': 4.5 },
    cddDelta: { baseline: 1, '1.5': 2, '2.0': 3, '3.0': 5, '4.0': 8 },
    cddBaseDays: 74,
    waterStress: { baseline: 28, '1.5': 33, '2.0': 39, '3.0': 50, '4.0': 62 },
    mechanismTr:
      '"Doğu Afrika İklim Paradoksu": Uzun vadeli CMIP6 modelleri yıllık ortalama yağışta artış öngörse de Hint Okyanusu Dipolü art arda başarısız yağış sezonları üretiyor.',
    impactNoteTr:
      '2020–2023 arasında art arda 5 yağış sezonunun gerçekleşmemesi, yıllık ortalama projeksiyonların ardındaki uç kuraklık tehlikesini gösterdi.',
  },
  CAF: {
    code: 'CAF',
    nameTr: 'Orta Afrika ve Kongo Havzası',
    subtitleTr: 'Kongo Yağmur Ormanları ve Ekvatoral Kuşak',
    center: [21.0, -1.5],
    confidence: 'Orta',
    soilMoisture: { baseline: -0.8, '1.5': -1.4, '2.0': -2.3, '3.0': -4.1, '4.0': -6.4 },
    cddDelta: { baseline: 1, '1.5': 3, '2.0': 5, '3.0': 9, '4.0': 14 },
    cddBaseDays: 38,
    waterStress: { baseline: 8, '1.5': 10, '2.0': 12, '3.0': 16, '4.0': 21 },
    mechanismTr:
      'Nemli tropikal havzada kurak mevsim uzunluğu yavaşça artıyor; ormansızlaşma bölgesel yağış geri döngüsünü zayıflatıyor.',
    impactNoteTr:
      'Fiziksel su bolluğu yüksek olsa da temiz su altyapısına erişim ("ekonomik su kıtlığı") ana darboğaz.',
  },
  SAF: {
    code: 'SAF',
    nameTr: 'Güney Afrika Kuşağı',
    subtitleTr: 'Güney Afrika, Namibya, Botsvana ve Zambezi Güneyi',
    center: [23.5, -26.0],
    confidence: 'Yüksek',
    soilMoisture: { baseline: -4.0, '1.5': -6.9, '2.0': -11.0, '3.0': -17.6, '4.0': -24.4 },
    cddDelta: { baseline: 5, '1.5': 9, '2.0': 15, '3.0': 25, '4.0': 36 },
    cddBaseDays: 84,
    waterStress: { baseline: 46, '1.5': 54, '2.0': 63, '3.0': 78, '4.0': 93 },
    mechanismTr:
      'Subtropikal yüksek basıncın güçlenmesi hem Batı Kap (kış yağışı) hem iç plato (yaz yağışı) sistemlerinde belirgin yağış düşüşü ve toprak kuruması yaratıyor.',
    impactNoteTr:
      'Cape Town "Sıfır Günü" (Day Zero) krizinin gösterdiği üzere kentsel baraj sistemleri çok yıllı kuraklıklara karşı sınırda çalışıyor.',
  },
  WNA: {
    code: 'WNA',
    nameTr: 'Batı Kuzey Amerika ve Colorado Havzası',
    subtitleTr: 'Kaliforniya, Güneybatı ABD ve Kuzey Meksika',
    center: [-114.0, 36.5],
    confidence: 'Yüksek',
    soilMoisture: { baseline: -3.9, '1.5': -6.2, '2.0': -9.4, '3.0': -14.9, '4.0': -20.8 },
    cddDelta: { baseline: 4, '1.5': 7, '2.0': 12, '3.0': 20, '4.0': 30 },
    cddBaseDays: 72,
    waterStress: { baseline: 49, '1.5': 56, '2.0': 64, '3.0': 78, '4.0': 92 },
    mechanismTr:
      'Sierra Nevada ve Kayalık Dağlar’da yağışın kardan yağmura dönmesi ("kar kuraklığı") yaz akışlarını besleyen doğal su kulesini eritiyor.',
    impactNoteTr:
      'Son 1.200 yılın en kurak yirmi yılını geçiren Colorado Nehri’nde Mead ve Powell baraj gölleri kritik kotlara geriledi.',
  },
  ENA: {
    code: 'ENA',
    nameTr: 'Kuzey ve Doğu Kuzey Amerika',
    subtitleTr: 'Kanada, Büyük Göller ve ABD Doğu Kıyısı',
    center: [-84.0, 47.0],
    confidence: 'Orta',
    soilMoisture: { baseline: 0.3, '1.5': 0.2, '2.0': -0.4, '3.0': -1.8, '4.0': -3.6 },
    cddDelta: { baseline: 0, '1.5': 1, '2.0': 2, '3.0': 4, '4.0': 7 },
    cddBaseDays: 20,
    waterStress: { baseline: 16, '1.5': 18, '2.0': 21, '3.0': 26, '4.0': 32 },
    mechanismTr:
      'Yıllık yağış miktarı artsa bile yaz sıcakları Kanada boreal ormanlarında buharlaşmayı hızlandırarak yangın sezonunu uzatıyor.',
    impactNoteTr:
      'Ortabatı tarım kuşağında kısa süreli yaz "flaş kuraklıkları" mısır ve soya veriminde ani kayıplar doğurabiliyor.',
  },
  SCA: {
    code: 'SCA',
    nameTr: 'Orta Amerika ve Kuru Koridor',
    subtitleTr: 'Güney Meksika, Guatemala, Honduras ve Karayipler',
    center: [-88.0, 15.5],
    confidence: 'Yüksek',
    soilMoisture: { baseline: -3.5, '1.5': -6.0, '2.0': -9.6, '3.0': -16.1, '4.0': -22.9 },
    cddDelta: { baseline: 4, '1.5': 8, '2.0': 13, '3.0': 23, '4.0': 34 },
    cddBaseDays: 58,
    waterStress: { baseline: 32, '1.5': 38, '2.0': 45, '3.0': 59, '4.0': 73 },
    mechanismTr:
      'Karayip alçak seviye jet akımının güçlenmesi yaz ortası kurak dönemini ("canícula") uzatıyor.',
    impactNoteTr:
      'Orta Amerika Kuru Koridoru’nda mısır, fasulye ve kahve rekoltesindeki kayıplar kırsal göçün birincil itici güçlerinden biri.',
  },
  AMZ: {
    code: 'AMZ',
    nameTr: 'Amazon Havzası ve Tropikal Güney Amerika',
    subtitleTr: 'Brezilya Amazonu, Kolombiya, Venezuela ve Guyana',
    center: [-60.0, -5.0],
    confidence: 'Orta-Yüksek',
    soilMoisture: { baseline: -2.7, '1.5': -5.6, '2.0': -9.4, '3.0': -16.5, '4.0': -24.2 },
    cddDelta: { baseline: 4, '1.5': 8, '2.0': 14, '3.0': 25, '4.0': 38 },
    cddBaseDays: 35,
    waterStress: { baseline: 14, '1.5': 17, '2.0': 21, '3.0': 29, '4.0': 39 },
    mechanismTr:
      'Amazon kendi yağışının ~%40’ını ağaç terlemesiyle geri üretir. Isınma ve ormansızlaşma kurak mevsimi uzatarak savanlaşma eşiğine yaklaştırıyor.',
    impactNoteTr:
      '2023–2024 Amazon kuraklığında Rio Negro rekor düşük seviyeye indi; Brezilya’nın hidroelektrik üretimi ve nehir ulaşımı ağır darbe aldı.',
  },
  SWS: {
    code: 'SWS',
    nameTr: 'Güneybatı Güney Amerika ve Orta Şili',
    subtitleTr: 'Şili, Batı Andlar ve Peru Kıyı Kuşağı',
    center: [-71.0, -32.0],
    confidence: 'Yüksek',
    soilMoisture: { baseline: -5.1, '1.5': -8.2, '2.0': -12.5, '3.0': -19.7, '4.0': -27.1 },
    cddDelta: { baseline: 7, '1.5': 12, '2.0': 19, '3.0': 31, '4.0': 45 },
    cddBaseDays: 94,
    waterStress: { baseline: 62, '1.5': 70, '2.0': 80, '3.0': 95, '4.0': 110 },
    mechanismTr:
      'Pasifik subtropikal antisiklonunun güçlenmesi kış cephelerinin Şili Orta Vadisi’ne ulaşmasını engelliyor ve And buzullarını hızla küçültüyor.',
    impactNoteTr:
      '2010’dan beri kesintisiz süren "Şili Mega Kuraklığı", Santiago su arzını, bakır/lityum madenciliğini ve meyve tarımını karşı karşıya getirdi.',
  },
  SES: {
    code: 'SES',
    nameTr: 'Güneydoğu Güney Amerika ve La Plata',
    subtitleTr: 'Arjantin Pampaları, Uruguay ve Paraguay',
    center: [-61.0, -33.0],
    confidence: 'Orta',
    soilMoisture: { baseline: -0.4, '1.5': -0.8, '2.0': -1.5, '3.0': -3.2, '4.0': -5.4 },
    cddDelta: { baseline: 1, '1.5': 2, '2.0': 4, '3.0': 7, '4.0': 11 },
    cddBaseDays: 31,
    waterStress: { baseline: 22, '1.5': 25, '2.0': 29, '3.0': 36, '4.0': 44 },
    mechanismTr:
      'Ortalama yıllık yağış korunmakla birlikte La Niña evrelerinde Paraná Nehri havzasında çok sert tarımsal kuraklık dalgaları oluşuyor.',
    impactNoteTr:
      '2022–2023 Arjantin kuraklığı ülkenin soya ve buğday ihracatını yarıya indirerek iklim oynaklığının ekonomik boyutunu ortaya koydu.',
  },
  RAR: {
    code: 'RAR',
    nameTr: 'Kuzey Avrasya ve Sibirya',
    subtitleTr: 'Sibirya Taygası ve Arktik Kuşak',
    center: [92.0, 62.0],
    confidence: 'Orta',
    soilMoisture: { baseline: 1.4, '1.5': 2.2, '2.0': 3.0, '3.0': 4.1, '4.0': 4.9 },
    cddDelta: { baseline: -1, '1.5': -2, '2.0': -2, '3.0': -1, '4.0': 1 },
    cddBaseDays: 22,
    waterStress: { baseline: 7, '1.5': 8, '2.0': 9, '3.0': 11, '4.0': 14 },
    mechanismTr:
      'Yüksek enlemlerde kış ve ilkbahar yağışları belirgin artıyor; ancak permafrost (donmuş toprak) çözülmesi drenaj dengesini ve yaz yangınlarını değiştiriyor.',
    impactNoteTr:
      'Su arzı yüksek kalsa da aşırı kutup ısınması ("Arktik amplifikasyon") tayga ormanlarında turba yangınlarını tetikliyor.',
  },
  POL: {
    code: 'POL',
    nameTr: 'Buzul Kuşağı (Grönland ve Antarktika)',
    subtitleTr: 'Karasal Buz Örtüleri',
    center: [-42.0, 72.0],
    confidence: 'Orta',
    soilMoisture: { baseline: 0.0, '1.5': 0.5, '2.0': 1.0, '3.0': 1.8, '4.0': 2.5 },
    cddDelta: { baseline: 0, '1.5': 0, '2.0': -1, '3.0': -2, '4.0': -3 },
    cddBaseDays: 15,
    waterStress: { baseline: 2, '1.5': 2, '2.0': 3, '3.0': 4, '4.0': 5 },
    mechanismTr:
      'Klasik tarımsal toprak nemi yerine yüzey buz erimesi ve tatlı su akışı baskın süreçtir.',
    impactNoteTr:
      'Buz örtüsü kaybı küresel deniz seviyesini yükselterek kıyı deltalarındaki tatlı su akiferlerini tuzlu su tehdidine açar.',
  },
};

export const COUNTRY_RECORDS: Record<string, CountryClimateRecord> = {
  '792': {
    isoNumeric: '792',
    nameTr: 'Türkiye',
    regionCode: 'MED',
    baseWaterStressOverride: 58,
    countryNoteTr:
      'Kişi başı yıllık kullanılabilir su ~1.310 m³ ile "su stresi" eşiğinde; Konya, Akarçay, Gediz ve Büyük Menderes kapalı/yarı-kapalı havzalarında yeraltı su tablası her yıl geriliyor.',
  },
  '724': {
    isoNumeric: '724',
    nameTr: 'İspanya',
    regionCode: 'MED',
    baseWaterStressOverride: 66,
    countryNoteTr:
      'Katalonya ve Endülüs baraj dolulukları son yıllarda %20’nin altına kadar geriledi; zeytin ve narenciye üretiminde sulama kısıtları uygulanıyor.',
  },
  '620': {
    isoNumeric: '620',
    nameTr: 'Portekiz',
    regionCode: 'MED',
    baseWaterStressOverride: 48,
    countryNoteTr: 'Alentejo ve Algarve bölgelerinde kış yağışı kayıpları kronikleşiyor.',
  },
  '380': {
    isoNumeric: '380',
    nameTr: 'İtalya',
    regionCode: 'MED',
    baseWaterStressOverride: 52,
    countryNoteTr:
      'Alp kar örtüsünün azalması İtalya’nın tarım kalbi Po Ovası’nda 70 yılın en sert debi düşüşlerine yol açtı.',
  },
  '300': {
    isoNumeric: '300',
    nameTr: 'Yunanistan',
    regionCode: 'MED',
    baseWaterStressOverride: 61,
    countryNoteTr:
      'Teselya ovası ve Ege adalarında yaz kuraklığı ile aşırı orman yangını sezonu üst üste biniyor.',
  },
  '196': {
    isoNumeric: '196',
    nameTr: 'Kıbrıs',
    regionCode: 'MED',
    baseWaterStressOverride: 84,
    countryNoteTr: 'Avrupa-Akdeniz hattında kişi başı doğal su arzı en düşük ada ekonomilerinden biri.',
  },
  '504': {
    isoNumeric: '504',
    nameTr: 'Fas',
    regionCode: 'MED',
    baseWaterStressOverride: 74,
    countryNoteTr:
      'Altı yılı aşan kesintisiz kuraklık nedeniyle baraj dolulukları kritik eşiğe indi; kıyı şehirlerinde deniz suyu arıtma tesisleri hızlandırıldı.',
  },
  '012': {
    isoNumeric: '012',
    nameTr: 'Cezayir',
    regionCode: 'MED',
    baseWaterStressOverride: 71,
  },
  '788': {
    isoNumeric: '788',
    nameTr: 'Tunus',
    regionCode: 'MED',
    baseWaterStressOverride: 79,
  },
  '434': {
    isoNumeric: '434',
    nameTr: 'Libya',
    regionCode: 'SAH',
    baseWaterStressOverride: 95,
  },
  '818': {
    isoNumeric: '818',
    nameTr: 'Mısır',
    regionCode: 'SAH',
    baseWaterStressOverride: 91,
    countryNoteTr:
      'Tatlı su ihtiyacının %95’inden fazlası Nil Nehri’ne bağlı; Nil Deltası hem buharlaşma hem deniz seviyesi tuzlanması baskısında.',
  },
  '760': {
    isoNumeric: '760',
    nameTr: 'Suriye',
    regionCode: 'MED',
    baseWaterStressOverride: 77,
  },
  '422': {
    isoNumeric: '422',
    nameTr: 'Lübnan',
    regionCode: 'MED',
    baseWaterStressOverride: 69,
  },
  '376': {
    isoNumeric: '376',
    nameTr: 'İsrail',
    regionCode: 'MED',
    baseWaterStressOverride: 85,
  },
  '400': {
    isoNumeric: '400',
    nameTr: 'Ürdün',
    regionCode: 'ARP',
    baseWaterStressOverride: 94,
    countryNoteTr: 'Kişi başı yıllık yenilenebilir su miktarı 100 m³ altında; mutlak su kıtlığı sınırının çok altında.',
  },
  '368': {
    isoNumeric: '368',
    nameTr: 'Irak',
    regionCode: 'ARP',
    baseWaterStressOverride: 86,
    countryNoteTr:
      'Dicle ve Fırat aşağı havzasında azalan akış, güney bataklıklarını kuruturken Basra Körfezi’nden Şattülarap’a tuzlu su girişini hızlandırıyor.',
  },
  '682': {
    isoNumeric: '682',
    nameTr: 'Suudi Arabistan',
    regionCode: 'ARP',
    baseWaterStressOverride: 97,
  },
  '887': {
    isoNumeric: '887',
    nameTr: 'Yemen',
    regionCode: 'ARP',
    baseWaterStressOverride: 93,
  },
  '512': {
    isoNumeric: '512',
    nameTr: 'Umman',
    regionCode: 'ARP',
    baseWaterStressOverride: 91,
  },
  '784': {
    isoNumeric: '784',
    nameTr: 'Birleşik Arap Emirlikleri',
    regionCode: 'ARP',
    baseWaterStressOverride: 98,
  },
  '414': {
    isoNumeric: '414',
    nameTr: 'Kuveyt',
    regionCode: 'ARP',
    baseWaterStressOverride: 99,
  },
  '634': {
    isoNumeric: '634',
    nameTr: 'Katar',
    regionCode: 'ARP',
    baseWaterStressOverride: 99,
  },
  '364': {
    isoNumeric: '364',
    nameTr: 'İran',
    regionCode: 'WCA',
    baseWaterStressOverride: 88,
    countryNoteTr:
      'Aşırı yeraltı suyu çekimi Tahran ve İsfahan ovalarında yılda onlarca santimetrelik zemin çökmelerine (subsidence) yol açıyor.',
  },
  '004': {
    isoNumeric: '004',
    nameTr: 'Afganistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 72,
  },
  '860': {
    isoNumeric: '860',
    nameTr: 'Özbekistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 84,
  },
  '795': {
    isoNumeric: '795',
    nameTr: 'Türkmenistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 89,
  },
  '398': {
    isoNumeric: '398',
    nameTr: 'Kazakistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 51,
  },
  '417': {
    isoNumeric: '417',
    nameTr: 'Kırgızistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 47,
  },
  '762': {
    isoNumeric: '762',
    nameTr: 'Tacikistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 49,
  },
  '031': {
    isoNumeric: '031',
    nameTr: 'Azerbaycan',
    regionCode: 'WCA',
    baseWaterStressOverride: 59,
  },
  '268': {
    isoNumeric: '268',
    nameTr: 'Gürcistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 27,
  },
  '051': {
    isoNumeric: '051',
    nameTr: 'Ermenistan',
    regionCode: 'WCA',
    baseWaterStressOverride: 53,
  },
  '100': {
    isoNumeric: '100',
    nameTr: 'Bulgaristan',
    regionCode: 'MED',
    baseWaterStressOverride: 41,
  },
  '642': {
    isoNumeric: '642',
    nameTr: 'Romanya',
    regionCode: 'WCE',
    baseWaterStressOverride: 31,
  },
  '250': {
    isoNumeric: '250',
    nameTr: 'Fransa',
    regionCode: 'WCE',
    baseWaterStressOverride: 30,
    countryNoteTr: 'Güney Fransa Akdeniz kuraklaşma rejimine hızla yaklaşırken Loire ve Garonne yaz debileri düşüyor.',
  },
  '276': {
    isoNumeric: '276',
    nameTr: 'Almanya',
    regionCode: 'WCE',
    baseWaterStressOverride: 28,
  },
  '826': {
    isoNumeric: '826',
    nameTr: 'Birleşik Krallık',
    regionCode: 'WCE',
    baseWaterStressOverride: 22,
  },
  '372': {
    isoNumeric: '372',
    nameTr: 'İrlanda',
    regionCode: 'NEU',
    baseWaterStressOverride: 11,
  },
  '528': {
    isoNumeric: '528',
    nameTr: 'Hollanda',
    regionCode: 'WCE',
    baseWaterStressOverride: 29,
  },
  '056': {
    isoNumeric: '056',
    nameTr: 'Belçika',
    regionCode: 'WCE',
    baseWaterStressOverride: 42,
  },
  '756': {
    isoNumeric: '756',
    nameTr: 'İsviçre',
    regionCode: 'WCE',
    baseWaterStressOverride: 14,
  },
  '040': {
    isoNumeric: '040',
    nameTr: 'Avusturya',
    regionCode: 'WCE',
    baseWaterStressOverride: 16,
  },
  '616': {
    isoNumeric: '616',
    nameTr: 'Polonya',
    regionCode: 'WCE',
    baseWaterStressOverride: 34,
  },
  '203': {
    isoNumeric: '203',
    nameTr: 'Çekya',
    regionCode: 'WCE',
    baseWaterStressOverride: 27,
  },
  '348': {
    isoNumeric: '348',
    nameTr: 'Macaristan',
    regionCode: 'WCE',
    baseWaterStressOverride: 25,
  },
  '804': {
    isoNumeric: '804',
    nameTr: 'Ukrayna',
    regionCode: 'EEU',
    baseWaterStressOverride: 26,
  },
  '112': {
    isoNumeric: '112',
    nameTr: 'Belarus',
    regionCode: 'EEU',
    baseWaterStressOverride: 14,
  },
  '752': {
    isoNumeric: '752',
    nameTr: 'İsveç',
    regionCode: 'NEU',
    baseWaterStressOverride: 8,
  },
  '578': {
    isoNumeric: '578',
    nameTr: 'Norveç',
    regionCode: 'NEU',
    baseWaterStressOverride: 6,
  },
  '246': {
    isoNumeric: '246',
    nameTr: 'Finlandiya',
    regionCode: 'NEU',
    baseWaterStressOverride: 8,
  },
  '208': {
    isoNumeric: '208',
    nameTr: 'Danimarka',
    regionCode: 'NEU',
    baseWaterStressOverride: 16,
  },
  '352': {
    isoNumeric: '352',
    nameTr: 'İzlanda',
    regionCode: 'NEU',
    baseWaterStressOverride: 4,
  },
  '643': {
    isoNumeric: '643',
    nameTr: 'Rusya',
    regionCode: 'RAR',
    baseWaterStressOverride: 11,
  },
  '586': {
    isoNumeric: '586',
    nameTr: 'Pakistan',
    regionCode: 'SAS',
    baseWaterStressOverride: 87,
    countryNoteTr:
      'İndus Nehri havzası tarımsal sulama için kapasitesinin sınırında; hem aşırı muson selleri hem bahar sıcak dalgaları aynı yıl içinde yaşanıyor.',
  },
  '356': {
    isoNumeric: '356',
    nameTr: 'Hindistan',
    regionCode: 'SAS',
    baseWaterStressOverride: 78,
    countryNoteTr:
      'Pencap, Haryana ve Tamil Nadu’da milyonlarca sulama kuyusu yeraltı akiferlerini yenilenme hızının çok üzerinde çekiyor.',
  },
  '050': {
    isoNumeric: '050',
    nameTr: 'Bangladeş',
    regionCode: 'SAS',
    baseWaterStressOverride: 34,
  },
  '144': {
    isoNumeric: '144',
    nameTr: 'Sri Lanka',
    regionCode: 'SAS',
    baseWaterStressOverride: 42,
  },
  '524': {
    isoNumeric: '524',
    nameTr: 'Nepal',
    regionCode: 'SAS',
    baseWaterStressOverride: 23,
  },
  '156': {
    isoNumeric: '156',
    nameTr: 'Çin',
    regionCode: 'EAS',
    baseWaterStressOverride: 48,
    countryNoteTr:
      'Su kaynaklarının %80’i güneyde, ancak ekilebilir tarım alanlarının %60’ından fazlası su stresli Kuzey Çin Ovası’nda bulunuyor.',
  },
  '496': {
    isoNumeric: '496',
    nameTr: 'Moğolistan',
    regionCode: 'EAS',
    baseWaterStressOverride: 39,
  },
  '392': {
    isoNumeric: '392',
    nameTr: 'Japonya',
    regionCode: 'EAS',
    baseWaterStressOverride: 27,
  },
  '410': {
    isoNumeric: '410',
    nameTr: 'Güney Kore',
    regionCode: 'EAS',
    baseWaterStressOverride: 38,
  },
  '408': {
    isoNumeric: '408',
    nameTr: 'Kuzey Kore',
    regionCode: 'EAS',
    baseWaterStressOverride: 31,
  },
  '764': {
    isoNumeric: '764',
    nameTr: 'Tayland',
    regionCode: 'SEA',
    baseWaterStressOverride: 29,
  },
  '704': {
    isoNumeric: '704',
    nameTr: 'Vietnam',
    regionCode: 'SEA',
    baseWaterStressOverride: 26,
  },
  '104': {
    isoNumeric: '104',
    nameTr: 'Myanmar',
    regionCode: 'SEA',
    baseWaterStressOverride: 16,
  },
  '360': {
    isoNumeric: '360',
    nameTr: 'Endonezya',
    regionCode: 'SEA',
    baseWaterStressOverride: 24,
  },
  '458': {
    isoNumeric: '458',
    nameTr: 'Malezya',
    regionCode: 'SEA',
    baseWaterStressOverride: 15,
  },
  '608': {
    isoNumeric: '608',
    nameTr: 'Filipinler',
    regionCode: 'SEA',
    baseWaterStressOverride: 28,
  },
  '036': {
    isoNumeric: '036',
    nameTr: 'Avustralya',
    regionCode: 'SAU',
    baseWaterStressOverride: 38,
    countryNoteTr:
      'Güneybatı Avustralya ve Murray-Darling Havzası’nda son 40 yılda kış akışlarında belirgin yapısal düşüş kaydedildi.',
  },
  '554': {
    isoNumeric: '554',
    nameTr: 'Yeni Zelanda',
    regionCode: 'SAU',
    baseWaterStressOverride: 12,
  },
  '686': {
    isoNumeric: '686',
    nameTr: 'Senegal',
    regionCode: 'WAF',
    baseWaterStressOverride: 33,
  },
  '478': {
    isoNumeric: '478',
    nameTr: 'Moritanya',
    regionCode: 'SAH',
    baseWaterStressOverride: 54,
  },
  '466': {
    isoNumeric: '466',
    nameTr: 'Mali',
    regionCode: 'WAF',
    baseWaterStressOverride: 28,
  },
  '562': {
    isoNumeric: '562',
    nameTr: 'Nijer',
    regionCode: 'WAF',
    baseWaterStressOverride: 34,
  },
  '148': {
    isoNumeric: '148',
    nameTr: 'Çad',
    regionCode: 'WAF',
    baseWaterStressOverride: 31,
  },
  '566': {
    isoNumeric: '566',
    nameTr: 'Nijerya',
    regionCode: 'WAF',
    baseWaterStressOverride: 26,
  },
  '288': {
    isoNumeric: '288',
    nameTr: 'Gana',
    regionCode: 'WAF',
    baseWaterStressOverride: 18,
  },
  '729': {
    isoNumeric: '729',
    nameTr: 'Sudan',
    regionCode: 'SAH',
    baseWaterStressOverride: 68,
  },
  '231': {
    isoNumeric: '231',
    nameTr: 'Etiyopya',
    regionCode: 'EAF',
    baseWaterStressOverride: 32,
  },
  '404': {
    isoNumeric: '404',
    nameTr: 'Kenya',
    regionCode: 'EAF',
    baseWaterStressOverride: 36,
  },
  '706': {
    isoNumeric: '706',
    nameTr: 'Somali',
    regionCode: 'EAF',
    baseWaterStressOverride: 44,
  },
  '834': {
    isoNumeric: '834',
    nameTr: 'Tanzanya',
    regionCode: 'EAF',
    baseWaterStressOverride: 22,
  },
  '180': {
    isoNumeric: '180',
    nameTr: 'Kongo Demokratik Cumhuriyeti',
    regionCode: 'CAF',
    baseWaterStressOverride: 6,
  },
  '024': {
    isoNumeric: '024',
    nameTr: 'Angola',
    regionCode: 'SAF',
    baseWaterStressOverride: 19,
  },
  '516': {
    isoNumeric: '516',
    nameTr: 'Namibya',
    regionCode: 'SAF',
    baseWaterStressOverride: 52,
  },
  '072': {
    isoNumeric: '072',
    nameTr: 'Botsvana',
    regionCode: 'SAF',
    baseWaterStressOverride: 49,
  },
  '716': {
    isoNumeric: '716',
    nameTr: 'Zimbabve',
    regionCode: 'SAF',
    baseWaterStressOverride: 44,
  },
  '508': {
    isoNumeric: '508',
    nameTr: 'Mozambik',
    regionCode: 'SAF',
    baseWaterStressOverride: 25,
  },
  '710': {
    isoNumeric: '710',
    nameTr: 'Güney Afrika',
    regionCode: 'SAF',
    baseWaterStressOverride: 56,
    countryNoteTr:
      'Batı Kap ve iç platoda yağış düşüşü ile kentsel talep birleşiyor; yerüstü baraj ağları çok yıllı kuraklık şoklarına açık.',
  },
  '450': {
    isoNumeric: '450',
    nameTr: 'Madagaskar',
    regionCode: 'SAF',
    baseWaterStressOverride: 34,
  },
  '840': {
    isoNumeric: '840',
    nameTr: 'Amerika Birleşik Devletleri',
    regionCode: 'WNA',
    baseWaterStressOverride: 43,
    countryNoteTr:
      'Ülke ortalaması orta-yüksek görünse de Kaliforniya, Arizona ve Ogallala Akiferi kuşağında su stresi %80 üzerine çıkıyor.',
  },
  '124': {
    isoNumeric: '124',
    nameTr: 'Kanada',
    regionCode: 'ENA',
    baseWaterStressOverride: 9,
  },
  '484': {
    isoNumeric: '484',
    nameTr: 'Meksika',
    regionCode: 'SCA',
    baseWaterStressOverride: 61,
    countryNoteTr:
      'Meksiko Vadisi ve kuzey eyaletlerinde akifer tükenmesi ile Cutzamala baraj sistemindeki düşüş su kesintilerini gündeme taşıdı.',
  },
  '320': {
    isoNumeric: '320',
    nameTr: 'Guatemala',
    regionCode: 'SCA',
    baseWaterStressOverride: 27,
  },
  '340': {
    isoNumeric: '340',
    nameTr: 'Honduras',
    regionCode: 'SCA',
    baseWaterStressOverride: 25,
  },
  '192': {
    isoNumeric: '192',
    nameTr: 'Küba',
    regionCode: 'SCA',
    baseWaterStressOverride: 33,
  },
  '170': {
    isoNumeric: '170',
    nameTr: 'Kolombiya',
    regionCode: 'AMZ',
    baseWaterStressOverride: 15,
  },
  '862': {
    isoNumeric: '862',
    nameTr: 'Venezuela',
    regionCode: 'AMZ',
    baseWaterStressOverride: 18,
  },
  '218': {
    isoNumeric: '218',
    nameTr: 'Ekvador',
    regionCode: 'AMZ',
    baseWaterStressOverride: 21,
  },
  '604': {
    isoNumeric: '604',
    nameTr: 'Peru',
    regionCode: 'SWS',
    baseWaterStressOverride: 44,
    countryNoteTr: 'Nüfusun büyük kısmı kurak Pasifik kıyısında yaşarken tatlı suyun %97’si Andların Amazon tarafında bulunuyor.',
  },
  '068': {
    isoNumeric: '068',
    nameTr: 'Bolivya',
    regionCode: 'AMZ',
    baseWaterStressOverride: 24,
  },
  '076': {
    isoNumeric: '076',
    nameTr: 'Brezilya',
    regionCode: 'AMZ',
    baseWaterStressOverride: 17,
    countryNoteTr:
      'Amazon ve Cerrado biyomlarında kurak mevsim uzaması hem yağmur ormanı karbon yutağını hem ülkenin hidroelektrik şebekesini tehdit ediyor.',
  },
  '152': {
    isoNumeric: '152',
    nameTr: 'Şili',
    regionCode: 'SWS',
    baseWaterStressOverride: 69,
    countryNoteTr:
      'Güney Yarımküre’nin en belirgin kuraklaşma merkezlerinden biri; +3°C senaryosunda Orta Şili toprak nemi dörtte bir oranında düşüyor.',
  },
  '032': {
    isoNumeric: '032',
    nameTr: 'Arjantin',
    regionCode: 'SES',
    baseWaterStressOverride: 26,
  },
  '858': {
    isoNumeric: '858',
    nameTr: 'Uruguay',
    regionCode: 'SES',
    baseWaterStressOverride: 18,
  },
  '600': {
    isoNumeric: '600',
    nameTr: 'Paraguay',
    regionCode: 'SES',
    baseWaterStressOverride: 14,
  },
  '304': {
    isoNumeric: '304',
    nameTr: 'Grönland',
    regionCode: 'POL',
    baseWaterStressOverride: 2,
  },
  '010': {
    isoNumeric: '010',
    nameTr: 'Antarktika',
    regionCode: 'POL',
    baseWaterStressOverride: 1,
  },
};

const FALLBACK_NAME_TR: Record<string, string> = {
  Albania: 'Arnavutluk',
  'Bosnia and Herz.': 'Bosna-Hersek',
  Croatia: 'Hırvatistan',
  Serbia: 'Sırbistan',
  Montenegro: 'Karadağ',
  Macedonia: 'Kuzey Makedonya',
  'North Macedonia': 'Kuzey Makedonya',
  Kosovo: 'Kosova',
  Slovenia: 'Slovenya',
  Slovakia: 'Slovakya',
  Lithuania: 'Litvanya',
  Latvia: 'Letonya',
  Estonia: 'Estonya',
  Moldova: 'Moldova',
  Luxembourg: 'Lüksemburg',
  'N. Cyprus': 'Kuzey Kıbrıs',
  Palestine: 'Filistin',
  'W. Sahara': 'Batı Sahra',
  'S. Sudan': 'Güney Sudan',
  Eritrea: 'Eritre',
  Djibouti: 'Cibuti',
  Uganda: 'Uganda',
  Rwanda: 'Ruanda',
  Burundi: 'Burundi',
  Cameroon: 'Kamerun',
  'Central African Rep.': 'Orta Afrika Cumhuriyeti',
  Congo: 'Kongo Cumhuriyeti',
  Gabon: 'Gabon',
  'Eq. Guinea': 'Ekvator Ginesi',
  Benin: 'Benin',
  Togo: 'Togo',
  "Côte d'Ivoire": 'Fildişi Sahili',
  'Burkina Faso': 'Burkina Faso',
  Guinea: 'Gine',
  'Guinea-Bissau': 'Gine-Bissau',
  'Sierra Leone': 'Sierra Leone',
  Liberia: 'Liberya',
  Gambia: 'Gambiya',
  Zambia: 'Zambiya',
  Malawi: 'Malavi',
  Lesotho: 'Lesotho',
  eSwatini: 'Esvatini',
  Cambodia: 'Kamboçya',
  Laos: 'Laos',
  Bhutan: 'Butan',
  Taiwan: 'Tayvan',
  'Papua New Guinea': 'Papua Yeni Gine',
  Nicaragua: 'Nikaragua',
  'Costa Rica': 'Kosta Rika',
  Panama: 'Panama',
  'El Salvador': 'El Salvador',
  Belize: 'Belize',
  Haiti: 'Haiti',
  'Dominican Rep.': 'Dominik Cumhuriyeti',
  Jamaica: 'Jamaika',
  Guyana: 'Guyana',
  Suriname: 'Surinam',
};

export function inferRegionCodeFromCoords(lon: number, lat: number): string {
  if (lat < -60 || lat > 73) return 'POL';
  // Americas
  if (lon < -30) {
    if (lat > 43) return 'ENA';
    if (lat > 26) return lon < -98 ? 'WNA' : 'ENA';
    if (lat > 8) return 'SCA';
    if (lat > -17) return lon < -73 ? 'SWS' : 'AMZ';
    return lon < -67 ? 'SWS' : 'SES';
  }
  // Europe & Africa & Middle East
  if (lon < 62) {
    if (lat > 55) return lon > 38 ? 'RAR' : 'NEU';
    if (lat > 44) return lon > 26 ? 'EEU' : 'WCE';
    if (lat > 30) {
      if (lon > 43) return 'WCA';
      return 'MED';
    }
    if (lat > 17) {
      return lon > 34 ? 'ARP' : 'SAH';
    }
    if (lat > 4) {
      return lon > 28 ? 'EAF' : 'WAF';
    }
    if (lat > -12) {
      return lon > 29 ? 'EAF' : 'CAF';
    }
    return 'SAF';
  }
  // Asia & Oceania
  if (lat > 52) return 'RAR';
  if (lat > 34 && lon < 85) return 'WCA';
  if (lat > 20 && lon < 94) return 'SAS';
  if (lat > 21) return 'EAS';
  if (lat > -11) return 'SEA';
  return 'SAU';
}

function scaleWaterStress(regionStress: WarmingValues, overrideBase?: number): WarmingValues {
  if (overrideBase === undefined) return regionStress;
  const ratio = overrideBase / Math.max(regionStress.baseline, 1);
  return {
    baseline: Math.round(overrideBase),
    '1.5': Math.round(overrideBase + (regionStress['1.5'] - regionStress.baseline) * Math.min(Math.max(ratio, 0.7), 1.35)),
    '2.0': Math.round(overrideBase + (regionStress['2.0'] - regionStress.baseline) * Math.min(Math.max(ratio, 0.7), 1.35)),
    '3.0': Math.round(overrideBase + (regionStress['3.0'] - regionStress.baseline) * Math.min(Math.max(ratio, 0.7), 1.35)),
    '4.0': Math.round(overrideBase + (regionStress['4.0'] - regionStress.baseline) * Math.min(Math.max(ratio, 0.7), 1.35)),
  };
}

export function resolveCountryClimate(
  isoNumericRaw: string | number | undefined,
  englishName: string,
  centroid: [number, number]
): ResolvedCountryData {
  const iso = String(isoNumericRaw ?? '').padStart(3, '0');
  const explicit = COUNTRY_RECORDS[iso];
  const regionCode = explicit?.regionCode ?? inferRegionCodeFromCoords(centroid[0], centroid[1]);
  const region = IPCC_REGIONS[regionCode] ?? IPCC_REGIONS.MED;
  const nameTr = explicit?.nameTr ?? FALLBACK_NAME_TR[englishName] ?? englishName;

  return {
    isoNumeric: iso,
    nameTr,
    region,
    soilMoisture: region.soilMoisture,
    cddDelta: region.cddDelta,
    cddBaseDays: region.cddBaseDays,
    waterStress: scaleWaterStress(region.waterStress, explicit?.baseWaterStressOverride),
    countryNoteTr: explicit?.countryNoteTr,
    centroid,
  };
}

export const HOTSPOT_PRESETS: HotspotPreset[] = [
  { id: 'tr', labelTr: 'Türkiye & Anadolu', isoNumeric: '792', coords: [35.0, 39.0], tagTr: 'MED · Kuraklaşma Odağı' },
  { id: 'es', labelTr: 'İber Yarımadası', isoNumeric: '724', coords: [-3.7, 40.2], tagTr: 'MED · Baraj Krizi' },
  { id: 'iq', labelTr: 'Mezopotamya', isoNumeric: '368', coords: [44.0, 33.0], tagTr: 'ARP · Aşağı Havza' },
  { id: 'br', labelTr: 'Amazon Havzası', isoNumeric: '076', coords: [-56.0, -7.0], tagTr: 'AMZ · Eşik Riski' },
  { id: 'cl', labelTr: 'Orta Şili', isoNumeric: '152', coords: [-71.0, -33.5], tagTr: 'SWS · Mega Kuraklık' },
  { id: 'za', labelTr: 'Güney Afrika', isoNumeric: '710', coords: [24.0, -29.0], tagTr: 'SAF · Sıfır Günü' },
  { id: 'us', labelTr: 'Colorado & ABD Batısı', isoNumeric: '840', coords: [-112.0, 36.5], tagTr: 'WNA · Kar Kuraklığı' },
  { id: 'in', labelTr: 'İndus-Ganj Ovası', isoNumeric: '356', coords: [78.5, 25.0], tagTr: 'SAS · Akifer Çekimi' },
  { id: 'au', labelTr: 'Murray-Darling', isoNumeric: '036', coords: [142.0, -33.0], tagTr: 'SAU · Kış Yağışı Kaybı' },
];
