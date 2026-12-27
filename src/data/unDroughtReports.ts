import {
  CMIP5_REGIONS_DATA,
  type ForecastHorizon,
  type PastHorizon,
  type RcpScenario,
} from './cmip5AtlasGenerated';

export interface UnForecastMilestone {
  horizon: ForecastHorizon;
  yearLabel: string;
  headlineTr: string;
  badgeStatTr: string;
}

export const SIMPLE_SCENARIOS: {
  id: RcpScenario;
  labelTr: string;
  descTr: string;
}[] = [
  {
    id: 'rcp26',
    labelTr: 'Önlem Alınırsa',
    descTr: 'Emisyonlar hızla azaltılır ve su kaynakları korunursa',
  },
  {
    id: 'rcp45',
    labelTr: 'Mevcut Gidişat',
    descTr: 'Bugünkü politikalarla devam edilirse',
  },
  {
    id: 'rcp85',
    labelTr: 'Önlem Alınmazsa',
    descTr: 'Isınma hız kesmeden devam ederse',
  },
];

// Geçmiş yılların cümleleri doğrudan veri setinden üretilir
function pastMilestone(horizon: PastHorizon): UnForecastMilestone {
  const cooler = Math.abs(CMIP5_REGIONS_DATA.world.past[horizon].tempDeltaC)
    .toFixed(1)
    .replace('.', ',');
  const medRain = Math.round(CMIP5_REGIONS_DATA.MED.past[horizon].precipChangePct);
  return {
    horizon,
    yearLabel: horizon,
    headlineTr: `${horizon} civarında karalar, 1986–2005 ortalamasından ${cooler}°C daha serindi.`,
    badgeStatTr: `Akdeniz kuşağına %${medRain} daha çok yağmur düşüyordu (iklim modeli hesabı)`,
  };
}

export const UN_FORECAST_TIMELINE: Record<ForecastHorizon, UnForecastMilestone> = {
  '1900': pastMilestone('1900'),
  '1950': pastMilestone('1950'),
  '1975': pastMilestone('1975'),
  '2025': {
    horizon: '2025',
    yearLabel: 'Bugün',
    headlineTr: 'Bugün dünyada 2,3 milyar insan su sıkıntısı çekiyor.',
    badgeStatTr: '2000’den beri kuraklık %29 arttı',
  },
  '2030': {
    horizon: '2030',
    yearLabel: '2030',
    headlineTr: 'Birleşmiş Milletler’e göre 2030’a kadar 700 milyon insan susuzluk yüzünden göç riski yaşayabilir.',
    badgeStatTr: '700 milyon kişi göç riskinde',
  },
  '2040': {
    horizon: '2040',
    yearLabel: '2040',
    headlineTr: '2040 yılında dünyadaki her 4 çocuktan 1’i ağır su kıtlığı olan bölgelerde yaşayacak.',
    badgeStatTr: 'Her 4 çocuktan 1’i etkilenecek',
  },
  '2050': {
    horizon: '2050',
    yearLabel: '2050',
    headlineTr: '2050’de dünyadaki her 4 kişiden 3’ü kuraklıktan doğrudan etkilenecek.',
    badgeStatTr: 'Dünya nüfusunun %75’i risk altında',
  },
  '2085': {
    horizon: '2085',
    yearLabel: '2085',
    headlineTr: 'Yüzyıl sonunda Akdeniz ve Türkiye gibi tarım kuşaklarında yağmurların altıda biri kaybolabilir.',
    badgeStatTr: 'Tarım ürünlerinde %30–50 kayıp riski',
  },
};

export const HORIZON_ORDER: ForecastHorizon[] = ['1900', '1950', '1975', '2025', '2030', '2040', '2050', '2085'];
