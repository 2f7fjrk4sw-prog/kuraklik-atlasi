import {
  CMIP5_REGIONS_DATA,
  type Cmip5HorizonPoint,
  type ForecastHorizon,
  type FutureHorizon,
  type PastHorizon,
  type RcpScenario,
} from './cmip5AtlasGenerated';
import type {
  CountryClimateRecord,
  HotspotPreset,
  IpccRegionProfile,
  ResolvedCountryData,
} from '../types/climate';

function getBasePr(col: string): number {
  return CMIP5_REGIONS_DATA[col]?.basePrecipMmYear ?? 650;
}

function getBaseTas(col: string): number {
  return CMIP5_REGIONS_DATA[col]?.baseTempC ?? 14.0;
}

// BM Dünya Su Gelişim Raporu (UN-Water) nüfus ve talep kaynaklı su stresi büyüme çarpanı
const UN_DEMAND_GROWTH: Record<FutureHorizon, number> = {
  '2025': 1.04,
  '2030': 1.11,
  '2040': 1.19,
  '2050': 1.27,
  '2085': 1.34,
};

export function isPastHorizon(horizon: ForecastHorizon): horizon is PastHorizon {
  return horizon === '1900' || horizon === '1950' || horizon === '1975';
}

/** Geçmiş yıllar için su kullanım kaydı olmadığından null döner. */
export function computeFutureWaterStress(
  baseStress: number,
  cmip5Point: Cmip5HorizonPoint,
  horizon: ForecastHorizon
): number | null {
  if (isPastHorizon(horizon)) return null;
  // Kuraklık su dengesi azaldıkça (negatif droughtBalancePct) yenilenebilir arz daralır
  const supplyFactor = Math.max(0.45, 1 + cmip5Point.droughtBalancePct / 100);
  const demandFactor = UN_DEMAND_GROWTH[horizon];
  return Math.round((baseStress * demandFactor) / supplyFactor);
}

export function getRegionCmip5Point(
  cmip5Col: string,
  scenario: RcpScenario,
  horizon: ForecastHorizon
): Cmip5HorizonPoint {
  const reg = CMIP5_REGIONS_DATA[cmip5Col] ?? CMIP5_REGIONS_DATA.MED;
  return isPastHorizon(horizon) ? reg.past[horizon] : reg.scenarios[scenario][horizon];
}

export const IPCC_REGIONS: Record<string, IpccRegionProfile> = {
  MED: {
    code: 'MED',
    cmip5Column: 'MED',
    nameTr: 'Akdeniz ve Anadolu Havzası',
    subtitleTr: 'Türkiye, Güney Avrupa, Levant ve Kuzey Afrika Kıyıları',
    center: [32.5, 38.5],
    basePrecipMmYear: getBasePr('MED'),
    baseTempC: getBaseTas('MED'),
    baseWaterStress: 55,
    mechanismTr:
      'CMIP5 20 modelinin tamamında (20/20) kış fırtına rotaları kuzeye kayarken sıcaklık artışı buharlaşma kaybını katlıyor.',
    unFutureNoteTr:
      'BM UNCCD projeksiyonuna göre 2050’ye kadar Akdeniz kıyılarında yarı-kurak tarım topraklarının üçte biri çölleşme ve yeraltı suyu tükenmesi riskinde.',
  },
  WCE: {
    code: 'WCE',
    cmip5Column: 'WCE',
    nameTr: 'Batı ve Orta Avrupa',
    subtitleTr: 'Fransa, Almanya, Alpler ve Tuna Havzası',
    center: [10.0, 48.5],
    basePrecipMmYear: getBasePr('WCE'),
    baseTempC: getBaseTas('WCE'),
    baseWaterStress: 26,
    mechanismTr:
      'Yıllık toplam yağış hafif artsa bile yaz sıcaklığı artışı buharlaşmayı büyüttüğü için net su dengesi negatife dönüyor.',
    unFutureNoteTr:
      'BM Avrupa Ekonomik Komisyonu (UNECE) tahminlerine göre 2040 sonrasında Ren ve Tuna’da yaz sonu düşük debi enerji ve nehir taşımacılığını kısıtlayacak.',
  },
  NEU: {
    code: 'NEU',
    cmip5Column: 'NEU',
    nameTr: 'Kuzey Avrupa ve İskandinavya',
    subtitleTr: 'İskandinavya, Baltık ve Kuzey Britanya',
    center: [15.0, 61.0],
    basePrecipMmYear: getBasePr('NEU'),
    baseTempC: getBaseTas('NEU'),
    baseWaterStress: 9,
    mechanismTr:
      'CMIP5 modellerinde yüksek enlemlere taşınan nem yıllık yağışı artırıyor; ancak erken kar erimesi yaz sıcak dalgalarında orman yangını riski doğuruyor.',
    unFutureNoteTr:
      'BM su raporlarında küresel su bolluğunu koruyan nadir kuşaklardan biri; ancak mevsimsel taşkın ve turba yangını yönetimi önem kazanıyor.',
  },
  EEU: {
    code: 'EEU',
    cmip5Column: 'EEU',
    nameTr: 'Doğu Avrupa Bozkırları',
    subtitleTr: 'Ukrayna, Batı Rusya ve Belarus',
    center: [34.0, 51.0],
    basePrecipMmYear: getBasePr('EEU'),
    baseTempC: getBaseTas('EEU'),
    baseWaterStress: 21,
    mechanismTr:
      'Kar örtüsünün bahar yerine kış sonunda erimesi, tahıl ekim kuşağında Temmuz–Ağustos toprak nemi açığı yaratıyor.',
    unFutureNoteTr:
      'BM FAO gıda güvenliği projeksiyonlarında küresel buğday arzı oynaklığının ana odaklarından biri olarak izleniyor.',
  },
  ARP: {
    code: 'ARP',
    cmip5Column: 'ARP',
    nameTr: 'Arap Yarımadası ve Aşağı Mezopotamya',
    subtitleTr: 'Irak Güneyi, Körfez ve Hicaz',
    center: [45.0, 25.0],
    basePrecipMmYear: getBasePr('ARP'),
    baseTempC: getBaseTas('ARP'),
    baseWaterStress: 92,
    mechanismTr:
      'Yıllık baz yağış yalnızca ~80 mm olduğu için yüzdesel yağış oynamaları su açığını kapatmaya yetmiyor; aşırı sıcaklık buharlaşmayı zirveye taşıyor.',
    unFutureNoteTr:
      'BM ESCWA raporuna göre 2030–2050 arasında bölgenin doğal tatlı su yenilenmesi nüfus talebinin çok altında; deniz suyu arıtımı tek ana kaynak haline geliyor.',
  },
  WCA: {
    code: 'WCA',
    cmip5Column: 'WCA',
    nameTr: 'Batı ve Orta Asya',
    subtitleTr: 'İran Platosu, Kafkasya ve Aral Havzası',
    center: [56.0, 36.0],
    basePrecipMmYear: getBasePr('WCA'),
    baseTempC: getBaseTas('WCA'),
    baseWaterStress: 78,
    mechanismTr:
      'Dağ buzullarının küçülmesi ve 4°C’yi aşan karasal ısınma (19/20 model uyumuyla) nehirlerin yaz baz akışını eritiyor.',
    unFutureNoteTr:
      'BM UNCCD raporlarına göre kapalı havza göllerinin kuruması tuz ve toz fırtınalarını 2040’a kadar iki katına çıkarabilir.',
  },
  SAS: {
    code: 'SAS',
    cmip5Column: 'SAS',
    nameTr: 'Güney Asya ve İndus-Ganj Ovası',
    subtitleTr: 'Hindistan, Pakistan, Bangladeş ve Nepal',
    center: [78.0, 23.5],
    basePrecipMmYear: getBasePr('SAS'),
    baseTempC: getBaseTas('SAS'),
    baseWaterStress: 75,
    mechanismTr:
      'CMIP5 modellerinde muson toplam yağışı artsa da yağış kısa süreli yıkıcı sellere sıkışıyor; muson öncesi aşırı sıcaklar kuraklık şoku yaratıyor.',
    unFutureNoteTr:
      'BM 2050 projeksiyonunda şiddetli su kıtlığı yaşayacak 4.8–5.7 milyar insanın yaklaşık %73’ü Asya’da, özellikle İndus ve Ganj havzalarında yoğunlaşıyor.',
  },
  EAS: {
    code: 'EAS',
    cmip5Column: 'EAS',
    nameTr: 'Doğu Asya',
    subtitleTr: 'Kuzey Çin Ovası, Kore ve Japonya',
    center: [114.0, 35.5],
    basePrecipMmYear: getBasePr('EAS'),
    baseTempC: getBaseTas('EAS'),
    baseWaterStress: 45,
    mechanismTr:
      'Isınma kaynaklı buharlaşma artışı, yıllık yağış artışını nötralize ederek Kuzey Çin tahıl kuşağında ani yaz kuraklıklarını tetikliyor.',
    unFutureNoteTr:
      'BM Su Raporu’na göre 2050’ye kadar sanayi ve tarım su rekabeti bölgeler arası su transfer altyapısını zorunlu kılıyor.',
  },
  SEA: {
    code: 'SEA',
    cmip5Column: 'SEA',
    nameTr: 'Güneydoğu Asya',
    subtitleTr: 'Mekong Havzası, Malezya ve Endonezya',
    center: [108.0, 8.0],
    basePrecipMmYear: getBasePr('SEA'),
    baseTempC: getBaseTas('SEA'),
    baseWaterStress: 19,
    mechanismTr:
      'El Niño evrelerinde uzayan kurak dönemler turba ormanlarını kuruturken Mekong Deltası deniz suyu girişimiyle tuzlanıyor.',
    unFutureNoteTr:
      'BM FAO projeksiyonlarına göre 2050’ye kadar Mekong Deltası’ndaki tuzlanma küresel pirinç ihracat koridorunu doğrudan tehdit ediyor.',
  },
  SAU: {
    code: 'SAU',
    cmip5Column: 'SAU',
    nameTr: 'Güney Avustralya ve Murray-Darling',
    subtitleTr: 'Güney ve Güneybatı Avustralya Kuşağı',
    center: [138.0, -31.0],
    basePrecipMmYear: getBasePr('SAU'),
    baseTempC: getBaseTas('SAU'),
    baseWaterStress: 38,
    mechanismTr:
      'Güney Okyanusu fırtına kuşağının kutba çekilmesiyle CMIP5 modellerinde kış yağışları kalıcı olarak azalıyor.',
    unFutureNoteTr:
      '2050 BM kuraklık projeksiyonlarında yangın sezonu uzunluğu ve tarımsal sulama kotası kısıtlarının en keskin artacağı kıta.',
  },
  SAH: {
    code: 'SAH',
    cmip5Column: 'SAH',
    nameTr: 'Sahra ve Kuzey Afrika İç Kuşağı',
    subtitleTr: 'Sahra Çölü ve Aşağı Nil Vadisi',
    center: [18.0, 23.5],
    basePrecipMmYear: getBasePr('SAH'),
    baseTempC: getBaseTas('SAH'),
    baseWaterStress: 88,
    mechanismTr:
      'Subtropikal yüksek basınç altında doğal yağış yok denecek kadar az; ısınma baraj göllerindeki buharlaşma kaybını büyütüyor.',
    unFutureNoteTr:
      'BM 2030–2050 tahminlerinde Nil Deltası ve Kuzey Afrika, kişi başı su arzının yılda 500 m³ (mutlak su kıtlığı) altına indiği en kırılgan bölge.',
  },
  WAF: {
    code: 'WAF',
    cmip5Column: 'WAF',
    nameTr: 'Batı Afrika ve Sahel Kuşağı',
    subtitleTr: 'Senegal’den Çad Gölü’ne Uzanan Kuşak',
    center: [2.0, 12.5],
    basePrecipMmYear: getBasePr('WAF'),
    baseTempC: getBaseTas('WAF'),
    baseWaterStress: 25,
    mechanismTr:
      'Batı Sahel’de yağış sezonu geç başlayıp düzensiz sağanaklara dönüşürken yüksek sıcaklık toprak suyunu hızla uçuruyor.',
    unFutureNoteTr:
      'BM UNCCD "Büyük Yeşil Duvar" raporuna göre 2030’a kadar arazi bozulumu önlenmezse Sahel iklim göçünün en büyük merkezlerinden biri olacak.',
  },
  EAF: {
    code: 'EAF',
    cmip5Column: 'NEAF',
    nameTr: 'Doğu Afrika ve Afrika Boynuzu',
    subtitleTr: 'Etiyopya, Kenya, Somali ve Büyük Göller',
    center: [39.0, 4.0],
    basePrecipMmYear: getBasePr('NEAF'),
    baseTempC: getBaseTas('NEAF'),
    baseWaterStress: 30,
    mechanismTr:
      'Yıllık ortalama yağış projeksiyonu hafif pozitif görünse de Hint Okyanusu salınımları art arda başarısız yağış sezonları üretiyor.',
    unFutureNoteTr:
      'BM İnsani İşler (OCHA) raporlarına göre çok yıllı kuraklık döngüleri bölgede gıda güvensizliğinin birincil tetikleyicisi.',
  },
  CAF: {
    code: 'CAF',
    cmip5Column: 'CAF',
    nameTr: 'Orta Afrika ve Kongo Havzası',
    subtitleTr: 'Kongo Yağmur Ormanları',
    center: [21.0, -1.5],
    basePrecipMmYear: getBasePr('CAF'),
    baseTempC: getBaseTas('CAF'),
    baseWaterStress: 8,
    mechanismTr:
      'Yüksek nemli ekvatoral havzada ısınma potansiyel buharlaşmayı artırarak kurak mevsim stresini yavaşça büyütüyor.',
    unFutureNoteTr:
      'BM Su Raporu’na göre bölgede fiziksel su bolluğu bulunsa da 2030 temiz içme suyu altyapı yatırımı açığı ("ekonomik su kıtlığı") belirleyici.',
  },
  SAF: {
    code: 'SAF',
    cmip5Column: 'WSAF',
    nameTr: 'Güney Afrika Kuşağı',
    subtitleTr: 'Güney Afrika, Namibya, Botsvana ve Zimbabve',
    center: [23.5, -26.0],
    basePrecipMmYear: getBasePr('WSAF'),
    baseTempC: getBaseTas('WSAF'),
    baseWaterStress: 48,
    mechanismTr:
      'CMIP5 20 modelinin tamamında (20/20) hem yağış düşüşü hem 4°C’yi aşan ısınma birleşerek ağır su dengesi kaybı yaratıyor.',
    unFutureNoteTr:
      'BM UNCCD raporlarında Cape Town benzeri kentsel "Sıfır Günü" (muslukların kapanma riski) senaryolarının 2040’a kadar sıklaşacağı vurgulanıyor.',
  },
  WNA: {
    code: 'WNA',
    cmip5Column: 'WNA',
    nameTr: 'Batı Kuzey Amerika ve Colorado',
    subtitleTr: 'ABD Batısı ve Kuzey Meksika',
    center: [-114.0, 36.5],
    basePrecipMmYear: getBasePr('WNA'),
    baseTempC: getBaseTas('WNA'),
    baseWaterStress: 49,
    mechanismTr:
      'Kış yağışının kardan yağmura dönmesi ("kar kuraklığı") ve yüksek yaz sıcaklıkları nehir akışlarını düşürüyor.',
    unFutureNoteTr:
      '2050 projeksiyonlarında Colorado Havzası ve Ogallala Akiferi’nde tarımsal su tahsisatlarının kalıcı olarak daraltılması bekleniyor.',
  },
  ENA: {
    code: 'ENA',
    cmip5Column: 'ENA',
    nameTr: 'Kuzey ve Doğu Kuzey Amerika',
    subtitleTr: 'Kanada, Büyük Göller ve ABD Doğusu',
    center: [-84.0, 47.0],
    basePrecipMmYear: getBasePr('ENA'),
    baseTempC: getBaseTas('ENA'),
    baseWaterStress: 16,
    mechanismTr:
      'Yıllık yağış artsa da yaz sıcak hava dalgaları boreal ormanlarda buharlaşmayı hızlandırarak yangın riskini büyütüyor.',
    unFutureNoteTr:
      'Yıllık tatlı su rezervi güçlü kalmakla birlikte Ortabatı tarım kuşağında ani yaz "flaş kuraklıkları" görülüyor.',
  },
  SCA: {
    code: 'SCA',
    cmip5Column: 'SCA',
    nameTr: 'Orta Amerika Kuru Koridoru',
    subtitleTr: 'Güney Meksika, Guatemala, Honduras ve Karayipler',
    center: [-88.0, 15.5],
    basePrecipMmYear: getBasePr('SCA'),
    baseTempC: getBaseTas('SCA'),
    baseWaterStress: 34,
    mechanismTr:
      'CMIP5 modellerinde Karayip jet akımının güçlenmesiyle yıllık yağış %13’e varan oranda düşüyor (20/20 model kuraklaşmada hemfikir).',
    unFutureNoteTr:
      'BM Dünya Gıda Programı (WFP) ve Dünya Bankası raporlarına göre 2050’ye kadar küçük ölçekli mısır/fasulye çiftçilerinin göç riski çok yüksek.',
  },
  AMZ: {
    code: 'AMZ',
    cmip5Column: 'NES',
    nameTr: 'Amazon ve Kuzeydoğu Brezilya',
    subtitleTr: 'Amazon Havzası, Cerrado ve Caatinga Kuşağı',
    center: [-54.0, -7.0],
    basePrecipMmYear: getBasePr('NES'),
    baseTempC: getBaseTas('NES'),
    baseWaterStress: 16,
    mechanismTr:
      'Ormansızlaşma ve ısınma kurak mevsimi uzatarak yağmur ormanının kendi yağışını üretme döngüsünü zayıflatıyor.',
    unFutureNoteTr:
      'BM UNEP raporlarına göre Amazon’un savanlaşma eşiğine yaklaşması tüm Güney Amerika’nın su ve hidroelektrik rejimini sarsabilir.',
  },
  SWS: {
    code: 'SWS',
    cmip5Column: 'SWS',
    nameTr: 'Orta Şili ve Batı Andlar',
    subtitleTr: 'Şili ve Peru Pasifik Kıyısı',
    center: [-71.0, -32.0],
    basePrecipMmYear: getBasePr('SWS'),
    baseTempC: getBaseTas('SWS'),
    baseWaterStress: 63,
    mechanismTr:
      '20 CMIP5 modelinin tamamında (20/20) Pasifik yüksek basıncı güçlenerek kış yağışlarını kesiyor ve And buzullarını eritiyor.',
    unFutureNoteTr:
      'BM Latin Amerika (ECLAC) raporlarına göre 2040–2050’de kentsel içme suyu, tarım ve lityum/bakır madenciliği arasında sert su rekabeti yaşanacak.',
  },
  SES: {
    code: 'SES',
    cmip5Column: 'SES',
    nameTr: 'La Plata ve Arjantin Pampaları',
    subtitleTr: 'Arjantin, Uruguay ve Paraguay',
    center: [-61.0, -33.0],
    basePrecipMmYear: getBasePr('SES'),
    baseTempC: getBaseTas('SES'),
    baseWaterStress: 22,
    mechanismTr:
      'Yıllık ortalama yağış korunsa da La Niña yıllarında artan sıcaklık Paraná Havzası’nda keskin tarımsal kuraklık yaratıyor.',
    unFutureNoteTr:
      'Küresel tahıl ve soya tedarik zincirinde iklim kaynaklı rekolte dalgalanmalarının 2050’ye dek artması bekleniyor.',
  },
  RAR: {
    code: 'RAR',
    cmip5Column: 'RAR',
    nameTr: 'Kuzey Avrasya ve Sibirya',
    subtitleTr: 'Sibirya Taygası ve Arktik Kuşak',
    center: [92.0, 62.0],
    basePrecipMmYear: getBasePr('RAR'),
    baseTempC: getBaseTas('RAR'),
    baseWaterStress: 7,
    mechanismTr:
      'Kutup ısınması yıllık yağışı artırsa da donmuş toprağın (permafrost) çözülmesi yüzey drenajını ve yaz yangınlarını değiştiriyor.',
    unFutureNoteTr:
      'Tatlı su hacmi yüksek kalmakla birlikte permafrost çözülmesi altyapı ve turba karbon salımı açısından kritik.',
  },
  POL: {
    code: 'POL',
    cmip5Column: 'GIC',
    nameTr: 'Grönland ve Kutup Buz Örtüleri',
    subtitleTr: 'Karasal Buzul Kuşağı',
    center: [-42.0, 72.0],
    basePrecipMmYear: getBasePr('GIC'),
    baseTempC: getBaseTas('GIC'),
    baseWaterStress: 2,
    mechanismTr:
      'Hızlı kutup ısınması yüzey buz erimesini hızlandırarak küresel deniz seviyesini yükseltiyor.',
    unFutureNoteTr:
      'Deniz seviyesi yükselmesi Nil, Mekong ve Dicle-Fırat gibi kıyı deltalarındaki tatlı su kaynaklarını tuzlandırıyor.',
  },
};

export const COUNTRY_RECORDS: Record<string, CountryClimateRecord> = {
  '792': {
    isoNumeric: '792',
    nameTr: 'Türkiye',
    regionCode: 'MED',
    baseWaterStressOverride: 58,
    countryNoteTr:
      'Kişi başı yıllık su ~1.310 m³; BM nüfus ve CMIP5 kuraklaşma eğrisiyle 2030–2040 arasında kişi başı 1.000 m³ ("su fakirliği") eşiğinin altına inme riski taşıyor.',
  },
  '724': {
    isoNumeric: '724',
    nameTr: 'İspanya',
    regionCode: 'MED',
    baseWaterStressOverride: 66,
    countryNoteTr: 'Katalonya ve Endülüs baraj havzaları Avrupa’da çölleşme riskinin en yüksek olduğu tarım kuşağı.',
  },
  '620': { isoNumeric: '620', nameTr: 'Portekiz', regionCode: 'MED', baseWaterStressOverride: 48 },
  '380': {
    isoNumeric: '380',
    nameTr: 'İtalya',
    regionCode: 'MED',
    baseWaterStressOverride: 52,
    countryNoteTr: 'Alp kar örtüsü kaybı Po Ovası’nda yaz aylarında kritik sulama açığı doğuruyor.',
  },
  '300': { isoNumeric: '300', nameTr: 'Yunanistan', regionCode: 'MED', baseWaterStressOverride: 61 },
  '196': { isoNumeric: '196', nameTr: 'Kıbrıs', regionCode: 'MED', baseWaterStressOverride: 84 },
  '504': {
    isoNumeric: '504',
    nameTr: 'Fas',
    regionCode: 'MED',
    baseWaterStressOverride: 74,
    countryNoteTr: 'Arka arkaya gelen kurak yıllar nedeniyle baraj dolulukları kritik eşiğe geriledi.',
  },
  '012': { isoNumeric: '012', nameTr: 'Cezayir', regionCode: 'MED', baseWaterStressOverride: 71 },
  '788': { isoNumeric: '788', nameTr: 'Tunus', regionCode: 'MED', baseWaterStressOverride: 79 },
  '434': { isoNumeric: '434', nameTr: 'Libya', regionCode: 'SAH', baseWaterStressOverride: 95 },
  '818': {
    isoNumeric: '818',
    nameTr: 'Mısır',
    regionCode: 'SAH',
    baseWaterStressOverride: 91,
    countryNoteTr: 'BM raporlarında 2050’ye kadar Nil Deltası tuzlanması ve buharlaşma baskısının en ağır hissedileceği ülkelerden biri.',
  },
  '760': { isoNumeric: '760', nameTr: 'Suriye', regionCode: 'MED', baseWaterStressOverride: 77 },
  '422': { isoNumeric: '422', nameTr: 'Lübnan', regionCode: 'MED', baseWaterStressOverride: 69 },
  '376': { isoNumeric: '376', nameTr: 'İsrail', regionCode: 'MED', baseWaterStressOverride: 85 },
  '400': { isoNumeric: '400', nameTr: 'Ürdün', regionCode: 'ARP', baseWaterStressOverride: 94 },
  '368': {
    isoNumeric: '368',
    nameTr: 'Irak',
    regionCode: 'ARP',
    baseWaterStressOverride: 86,
    countryNoteTr: 'BM tahminlerine göre 2040’a kadar Dicle ve Fırat aşağı havzasında su akışı ciddi oranda daralacak.',
  },
  '682': { isoNumeric: '682', nameTr: 'Suudi Arabistan', regionCode: 'ARP', baseWaterStressOverride: 97 },
  '887': { isoNumeric: '887', nameTr: 'Yemen', regionCode: 'ARP', baseWaterStressOverride: 93 },
  '512': { isoNumeric: '512', nameTr: 'Umman', regionCode: 'ARP', baseWaterStressOverride: 91 },
  '784': { isoNumeric: '784', nameTr: 'Birleşik Arap Emirlikleri', regionCode: 'ARP', baseWaterStressOverride: 98 },
  '414': { isoNumeric: '414', nameTr: 'Kuveyt', regionCode: 'ARP', baseWaterStressOverride: 99 },
  '634': { isoNumeric: '634', nameTr: 'Katar', regionCode: 'ARP', baseWaterStressOverride: 99 },
  '364': {
    isoNumeric: '364',
    nameTr: 'İran',
    regionCode: 'WCA',
    baseWaterStressOverride: 88,
    countryNoteTr: 'Yeraltı akiferlerinin aşırı çekimi birçok ovada zemin çökmesine ve göllerin kurumasına yol açıyor.',
  },
  '004': { isoNumeric: '004', nameTr: 'Afganistan', regionCode: 'WCA', baseWaterStressOverride: 72 },
  '860': { isoNumeric: '860', nameTr: 'Özbekistan', regionCode: 'WCA', baseWaterStressOverride: 84 },
  '795': { isoNumeric: '795', nameTr: 'Türkmenistan', regionCode: 'WCA', baseWaterStressOverride: 89 },
  '398': { isoNumeric: '398', nameTr: 'Kazakistan', regionCode: 'WCA', baseWaterStressOverride: 51 },
  '417': { isoNumeric: '417', nameTr: 'Kırgızistan', regionCode: 'WCA', baseWaterStressOverride: 47 },
  '762': { isoNumeric: '762', nameTr: 'Tacikistan', regionCode: 'WCA', baseWaterStressOverride: 49 },
  '031': { isoNumeric: '031', nameTr: 'Azerbaycan', regionCode: 'WCA', baseWaterStressOverride: 59 },
  '268': { isoNumeric: '268', nameTr: 'Gürcistan', regionCode: 'WCA', baseWaterStressOverride: 27 },
  '051': { isoNumeric: '051', nameTr: 'Ermenistan', regionCode: 'WCA', baseWaterStressOverride: 53 },
  '100': { isoNumeric: '100', nameTr: 'Bulgaristan', regionCode: 'MED', baseWaterStressOverride: 41 },
  '642': { isoNumeric: '642', nameTr: 'Romanya', regionCode: 'WCE', baseWaterStressOverride: 31 },
  '250': { isoNumeric: '250', nameTr: 'Fransa', regionCode: 'WCE', baseWaterStressOverride: 30 },
  '276': { isoNumeric: '276', nameTr: 'Almanya', regionCode: 'WCE', baseWaterStressOverride: 28 },
  '826': { isoNumeric: '826', nameTr: 'Birleşik Krallık', regionCode: 'WCE', baseWaterStressOverride: 22 },
  '372': { isoNumeric: '372', nameTr: 'İrlanda', regionCode: 'NEU', baseWaterStressOverride: 11 },
  '528': { isoNumeric: '528', nameTr: 'Hollanda', regionCode: 'WCE', baseWaterStressOverride: 29 },
  '056': { isoNumeric: '056', nameTr: 'Belçika', regionCode: 'WCE', baseWaterStressOverride: 42 },
  '756': { isoNumeric: '756', nameTr: 'İsviçre', regionCode: 'WCE', baseWaterStressOverride: 14 },
  '040': { isoNumeric: '040', nameTr: 'Avusturya', regionCode: 'WCE', baseWaterStressOverride: 16 },
  '616': { isoNumeric: '616', nameTr: 'Polonya', regionCode: 'WCE', baseWaterStressOverride: 34 },
  '203': { isoNumeric: '203', nameTr: 'Çekya', regionCode: 'WCE', baseWaterStressOverride: 27 },
  '348': { isoNumeric: '348', nameTr: 'Macaristan', regionCode: 'WCE', baseWaterStressOverride: 25 },
  '804': { isoNumeric: '804', nameTr: 'Ukrayna', regionCode: 'EEU', baseWaterStressOverride: 26 },
  '112': { isoNumeric: '112', nameTr: 'Belarus', regionCode: 'EEU', baseWaterStressOverride: 14 },
  '752': { isoNumeric: '752', nameTr: 'İsveç', regionCode: 'NEU', baseWaterStressOverride: 8 },
  '578': { isoNumeric: '578', nameTr: 'Norveç', regionCode: 'NEU', baseWaterStressOverride: 6 },
  '246': { isoNumeric: '246', nameTr: 'Finlandiya', regionCode: 'NEU', baseWaterStressOverride: 8 },
  '208': { isoNumeric: '208', nameTr: 'Danimarka', regionCode: 'NEU', baseWaterStressOverride: 16 },
  '352': { isoNumeric: '352', nameTr: 'İzlanda', regionCode: 'NEU', baseWaterStressOverride: 4 },
  '643': { isoNumeric: '643', nameTr: 'Rusya', regionCode: 'RAR', baseWaterStressOverride: 11 },
  '586': { isoNumeric: '586', nameTr: 'Pakistan', regionCode: 'SAS', baseWaterStressOverride: 87 },
  '356': {
    isoNumeric: '356',
    nameTr: 'Hindistan',
    regionCode: 'SAS',
    baseWaterStressOverride: 78,
    countryNoteTr: 'BM 2050 raporuna göre yeraltı suyu çekimi ve mevsimsel su kıtlığından en fazla insanın etkileneceği ülke.',
  },
  '050': { isoNumeric: '050', nameTr: 'Bangladeş', regionCode: 'SAS', baseWaterStressOverride: 34 },
  '144': { isoNumeric: '144', nameTr: 'Sri Lanka', regionCode: 'SAS', baseWaterStressOverride: 42 },
  '524': { isoNumeric: '524', nameTr: 'Nepal', regionCode: 'SAS', baseWaterStressOverride: 23 },
  '156': { isoNumeric: '156', nameTr: 'Çin', regionCode: 'EAS', baseWaterStressOverride: 48 },
  '496': { isoNumeric: '496', nameTr: 'Moğolistan', regionCode: 'EAS', baseWaterStressOverride: 39 },
  '392': { isoNumeric: '392', nameTr: 'Japonya', regionCode: 'EAS', baseWaterStressOverride: 27 },
  '410': { isoNumeric: '410', nameTr: 'Güney Kore', regionCode: 'EAS', baseWaterStressOverride: 38 },
  '408': { isoNumeric: '408', nameTr: 'Kuzey Kore', regionCode: 'EAS', baseWaterStressOverride: 31 },
  '764': { isoNumeric: '764', nameTr: 'Tayland', regionCode: 'SEA', baseWaterStressOverride: 29 },
  '704': { isoNumeric: '704', nameTr: 'Vietnam', regionCode: 'SEA', baseWaterStressOverride: 26 },
  '104': { isoNumeric: '104', nameTr: 'Myanmar', regionCode: 'SEA', baseWaterStressOverride: 16 },
  '360': { isoNumeric: '360', nameTr: 'Endonezya', regionCode: 'SEA', baseWaterStressOverride: 24 },
  '458': { isoNumeric: '458', nameTr: 'Malezya', regionCode: 'SEA', baseWaterStressOverride: 15 },
  '608': { isoNumeric: '608', nameTr: 'Filipinler', regionCode: 'SEA', baseWaterStressOverride: 28 },
  '036': {
    isoNumeric: '036',
    nameTr: 'Avustralya',
    regionCode: 'SAU',
    baseWaterStressOverride: 38,
    countryNoteTr: 'Murray-Darling havzasında kış yağışları CMIP5 modellerine göre yüzyıl boyunca gerilemeye devam ediyor.',
  },
  '554': { isoNumeric: '554', nameTr: 'Yeni Zelanda', regionCode: 'SAU', baseWaterStressOverride: 12 },
  '686': { isoNumeric: '686', nameTr: 'Senegal', regionCode: 'WAF', baseWaterStressOverride: 33 },
  '478': { isoNumeric: '478', nameTr: 'Moritanya', regionCode: 'SAH', baseWaterStressOverride: 54 },
  '466': { isoNumeric: '466', nameTr: 'Mali', regionCode: 'WAF', baseWaterStressOverride: 28 },
  '562': { isoNumeric: '562', nameTr: 'Nijer', regionCode: 'WAF', baseWaterStressOverride: 34 },
  '148': { isoNumeric: '148', nameTr: 'Çad', regionCode: 'WAF', baseWaterStressOverride: 31 },
  '566': { isoNumeric: '566', nameTr: 'Nijerya', regionCode: 'WAF', baseWaterStressOverride: 26 },
  '288': { isoNumeric: '288', nameTr: 'Gana', regionCode: 'WAF', baseWaterStressOverride: 18 },
  '729': { isoNumeric: '729', nameTr: 'Sudan', regionCode: 'SAH', baseWaterStressOverride: 68 },
  '231': { isoNumeric: '231', nameTr: 'Etiyopya', regionCode: 'EAF', baseWaterStressOverride: 32 },
  '404': { isoNumeric: '404', nameTr: 'Kenya', regionCode: 'EAF', baseWaterStressOverride: 36 },
  '706': { isoNumeric: '706', nameTr: 'Somali', regionCode: 'EAF', baseWaterStressOverride: 44 },
  '834': { isoNumeric: '834', nameTr: 'Tanzanya', regionCode: 'EAF', baseWaterStressOverride: 22 },
  '180': { isoNumeric: '180', nameTr: 'Kongo Demokratik Cumhuriyeti', regionCode: 'CAF', baseWaterStressOverride: 6 },
  '024': { isoNumeric: '024', nameTr: 'Angola', regionCode: 'SAF', baseWaterStressOverride: 19 },
  '516': { isoNumeric: '516', nameTr: 'Namibya', regionCode: 'SAF', baseWaterStressOverride: 52 },
  '072': { isoNumeric: '072', nameTr: 'Botsvana', regionCode: 'SAF', baseWaterStressOverride: 49 },
  '716': { isoNumeric: '716', nameTr: 'Zimbabve', regionCode: 'SAF', baseWaterStressOverride: 44 },
  '508': { isoNumeric: '508', nameTr: 'Mozambik', regionCode: 'SAF', baseWaterStressOverride: 25 },
  '710': {
    isoNumeric: '710',
    nameTr: 'Güney Afrika',
    regionCode: 'SAF',
    baseWaterStressOverride: 56,
    countryNoteTr: '20 CMIP5 modelinin tamamı bölgede yağış düşüşü ve şiddetlenen kuraklık öngörüyor.',
  },
  '450': { isoNumeric: '450', nameTr: 'Madagaskar', regionCode: 'SAF', baseWaterStressOverride: 34 },
  '840': {
    isoNumeric: '840',
    nameTr: 'Amerika Birleşik Devletleri',
    regionCode: 'WNA',
    baseWaterStressOverride: 43,
    countryNoteTr: 'Kaliforniya ve Colorado Havzası’nda yükselen sıcaklık kar örtüsünü eriterek su bütçesini daraltıyor.',
  },
  '124': { isoNumeric: '124', nameTr: 'Kanada', regionCode: 'ENA', baseWaterStressOverride: 9 },
  '484': { isoNumeric: '484', nameTr: 'Meksika', regionCode: 'SCA', baseWaterStressOverride: 61 },
  '320': { isoNumeric: '320', nameTr: 'Guatemala', regionCode: 'SCA', baseWaterStressOverride: 27 },
  '340': { isoNumeric: '340', nameTr: 'Honduras', regionCode: 'SCA', baseWaterStressOverride: 25 },
  '192': { isoNumeric: '192', nameTr: 'Küba', regionCode: 'SCA', baseWaterStressOverride: 33 },
  '170': { isoNumeric: '170', nameTr: 'Kolombiya', regionCode: 'AMZ', baseWaterStressOverride: 15 },
  '862': { isoNumeric: '862', nameTr: 'Venezuela', regionCode: 'AMZ', baseWaterStressOverride: 18 },
  '218': { isoNumeric: '218', nameTr: 'Ekvador', regionCode: 'AMZ', baseWaterStressOverride: 21 },
  '604': { isoNumeric: '604', nameTr: 'Peru', regionCode: 'SWS', baseWaterStressOverride: 44 },
  '068': { isoNumeric: '068', nameTr: 'Bolivya', regionCode: 'AMZ', baseWaterStressOverride: 24 },
  '076': {
    isoNumeric: '076',
    nameTr: 'Brezilya',
    regionCode: 'AMZ',
    baseWaterStressOverride: 17,
    countryNoteTr: 'Amazon ve Kuzeydoğu Brezilya’da (NES/SAM) ısınma kaynaklı buharlaşma artışı kurak mevsimi uzatıyor.',
  },
  '152': {
    isoNumeric: '152',
    nameTr: 'Şili',
    regionCode: 'SWS',
    baseWaterStressOverride: 69,
    countryNoteTr: 'CMIP5 modellerine göre Akdeniz ile birlikte yağışını en hızlı kaybeden tarım kuşağı.',
  },
  '032': { isoNumeric: '032', nameTr: 'Arjantin', regionCode: 'SES', baseWaterStressOverride: 26 },
  '858': { isoNumeric: '858', nameTr: 'Uruguay', regionCode: 'SES', baseWaterStressOverride: 18 },
  '600': { isoNumeric: '600', nameTr: 'Paraguay', regionCode: 'SES', baseWaterStressOverride: 14 },
  '304': { isoNumeric: '304', nameTr: 'Grönland', regionCode: 'POL', baseWaterStressOverride: 2 },
  '010': { isoNumeric: '010', nameTr: 'Antarktika', regionCode: 'POL', baseWaterStressOverride: 1 },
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
  if (lon < -30) {
    if (lat > 43) return 'ENA';
    if (lat > 26) return lon < -98 ? 'WNA' : 'ENA';
    if (lat > 8) return 'SCA';
    if (lat > -17) return lon < -73 ? 'SWS' : 'AMZ';
    return lon < -67 ? 'SWS' : 'SES';
  }
  if (lon < 62) {
    if (lat > 55) return lon > 38 ? 'RAR' : 'NEU';
    if (lat > 44) return lon > 26 ? 'EEU' : 'WCE';
    if (lat > 30) return lon > 43 ? 'WCA' : 'MED';
    if (lat > 17) return lon > 34 ? 'ARP' : 'SAH';
    if (lat > 4) return lon > 28 ? 'EAF' : 'WAF';
    if (lat > -12) return lon > 29 ? 'EAF' : 'CAF';
    return 'SAF';
  }
  if (lat > 52) return 'RAR';
  if (lat > 34 && lon < 85) return 'WCA';
  if (lat > 20 && lon < 94) return 'SAS';
  if (lat > 21) return 'EAS';
  if (lat > -11) return 'SEA';
  return 'SAU';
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
  const baseWaterStress = explicit?.baseWaterStressOverride ?? region.baseWaterStress;

  return {
    isoNumeric: iso,
    nameTr,
    region,
    baseWaterStress,
    countryNoteTr: explicit?.countryNoteTr,
    centroid,
    getPoint: (scenario: RcpScenario, horizon: ForecastHorizon) => {
      const cmip5 = getRegionCmip5Point(region.cmip5Column, scenario, horizon);
      const waterStressPct = computeFutureWaterStress(baseWaterStress, cmip5, horizon);
      return { cmip5, waterStressPct };
    },
  };
}

export const HOTSPOT_PRESETS: HotspotPreset[] = [
  { id: 'tr', labelTr: 'Türkiye', isoNumeric: '792', coords: [35.0, 39.0] },
  { id: 'es', labelTr: 'İspanya', isoNumeric: '724', coords: [-3.7, 40.2] },
  { id: 'iq', labelTr: 'Irak & Mezopotamya', isoNumeric: '368', coords: [44.0, 33.0] },
  { id: 'eg', labelTr: 'Mısır & Nil', isoNumeric: '818', coords: [30.8, 26.8] },
  { id: 'br', labelTr: 'Amazon & Brezilya', isoNumeric: '076', coords: [-52.0, -8.0] },
  { id: 'cl', labelTr: 'Şili', isoNumeric: '152', coords: [-71.0, -33.5] },
  { id: 'za', labelTr: 'Güney Afrika', isoNumeric: '710', coords: [24.0, -29.0] },
  { id: 'us', labelTr: 'ABD Batısı', isoNumeric: '840', coords: [-112.0, 36.5] },
  { id: 'in', labelTr: 'Hindistan', isoNumeric: '356', coords: [78.5, 23.0] },
  { id: 'au', labelTr: 'Avustralya', isoNumeric: '036', coords: [138.0, -30.0] },
];
