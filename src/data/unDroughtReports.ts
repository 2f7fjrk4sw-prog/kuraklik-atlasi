import type { ForecastHorizon, RcpScenario } from './cmip5AtlasGenerated';

export interface UnForecastMilestone {
  horizon: ForecastHorizon;
  yearLabel: string;
  windowLabel: string;
  reportSourceTr: string;
  headlineTr: string;
  affectedPopulationStat: string;
  displacementOrFoodStat: string;
  summaryByScenario: Record<RcpScenario, string>;
}

export const RCP_SCENARIOS: {
  id: RcpScenario;
  shortLabel: string;
  titleTr: string;
  noteTr: string;
}[] = [
  {
    id: 'rcp26',
    shortLabel: 'RCP 2.6 (Sıkı Önlem)',
    titleTr: 'Düşük Emisyon — Paris Hedefi Uyumlu',
    noteTr: 'Emisyonların hızla sıfırlanmasıyla kuraklaşma 2050 sonrasında durdurulup dengelenir.',
  },
  {
    id: 'rcp45',
    shortLabel: 'RCP 4.5 (Mevcut Eğilim)',
    titleTr: 'Orta Emisyon — Mevcut Politikalar Yörüngesi',
    noteTr: 'Emisyonlar yüzyıl ortasında zirve yapar; Akdeniz ve subtropikal kuşakta kuraklık kalıcılaşır.',
  },
  {
    id: 'rcp85',
    shortLabel: 'RCP 8.5 (Yüksek Emisyon)',
    titleTr: 'Yüksek Emisyon — Önlemsiz Fosil Yakıt Senaryosu',
    noteTr: 'Buharlaşma ve yağış kaybı katlanarak büyür; yarı-kurak havzalarda ağır su açığı oluşur.',
  },
];

export const UN_FORECAST_TIMELINE: Record<ForecastHorizon, UnForecastMilestone> = {
  '2025': {
    horizon: '2025',
    yearLabel: 'Bugün',
    windowLabel: '2018–2029',
    reportSourceTr: 'BM UNCCD — Küresel Kuraklık Özeti & Sayılarla Kuraklık Raporu',
    headlineTr: '2000 yılından bu yana kuraklıkların sıklığı ve süresi %29 arttı.',
    affectedPopulationStat: '2.3 Milyar İnsan',
    displacementOrFoodStat: '+%29 Kuraklık Artışı',
    summaryByScenario: {
      rcp26: 'Halihazırda 2.3 milyar insan su stresi altında; erken uyarı ve şebeke onarımı kritik eşik.',
      rcp45: 'Halihazırda 2.3 milyar insan su stresi altında; yeraltı su tablaları hızla geriliyor.',
      rcp85: 'Halihazırda 2.3 milyar insan su stresi altında; sıcak dalgaları toprak nemini hızla tüketiyor.',
    },
  },
  '2030': {
    horizon: '2030',
    yearLabel: '2030 Tahmini',
    windowLabel: '2025–2035',
    reportSourceTr: 'BM Çölleşmeyle Mücadele Sözleşmesi (UNCCD) & BM Su Raporu 2030 Projeksiyonu',
    headlineTr: 'BM’ye göre 2030’a kadar 700 milyon insan kuraklık nedeniyle göç riskiyle karşı karşıya.',
    affectedPopulationStat: '%40 Küresel Su Açığı',
    displacementOrFoodStat: '700 Milyon Göç Riski',
    summaryByScenario: {
      rcp26: 'Damla sulama ve su geri kazanımı hızlanırsa 2030 talep açığı kontrol altına alınabilir.',
      rcp45: 'Mevcut tüketim hızıyla küresel tatlı su talebi, yenilenebilir arzı %40 aşma eğiliminde.',
      rcp85: 'Art arda başarısız yağış sezonları yarı-kurak tarım bölgelerinde kırsal göçü hızlandırıyor.',
    },
  },
  '2040': {
    horizon: '2040',
    yearLabel: '2040 Tahmini',
    windowLabel: '2035–2045',
    reportSourceTr: 'BM / UNICEF Küresel Çocuk ve Su Güvenliği Projeksiyonu',
    headlineTr: '2040 yılında dünyadaki her 4 çocuktan 1’i aşırı su kıtlığı çeken bölgelerde yaşayacak.',
    affectedPopulationStat: 'Her 4 Çocuktan 1’i',
    displacementOrFoodStat: '~600 Milyon Çocuk Riskte',
    summaryByScenario: {
      rcp26: 'Emisyon azaltımı sayesinde ısınma hızı yavaşlar; havza bazlı su koruma politikaları nefes aldırır.',
      rcp45: 'Subtropikal fırtına rotalarının kuzeye kayması Akdeniz ve Orta Doğu baraj beslenmesini zayıflatır.',
      rcp85: 'Yüksek buharlaşma ve kar örtüsü kaybı nehirlerin yaz debilerinde sert düşüşler başlatır.',
    },
  },
  '2050': {
    horizon: '2050',
    yearLabel: '2050 Tahmini',
    windowLabel: '2045–2055',
    reportSourceTr: 'BM UNCCD "Drought in Numbers" & Dünya Bankası Groundswell 2050 Raporu',
    headlineTr: '2050’de dünya nüfusunun %75’inden fazlası kuraklıktan doğrudan etkilenecek.',
    affectedPopulationStat: '4.8 – 5.7 Milyar İnsan',
    displacementOrFoodStat: '216 Milyon İklim Göçmeni',
    summaryByScenario: {
      rcp26: 'Düşük emisyon patikasında kuraklık şiddeti zirve yapıp dengelenir; uyum yatırımları gıda arzını korur.',
      rcp45: 'Yılda en az 1 ay şiddetli su kıtlığı çeken nüfus 3.6 milyardan 5 milyar sınırına yükselir.',
      rcp85: ' Dünya nüfusunun dörtte üçü kuraklık baskısına girerken su ve tarım kaynaklı göç 216 milyona ulaşabilir.',
    },
  },
  '2085': {
    horizon: '2085',
    yearLabel: '2085 (Yüzyıl Sonu)',
    windowLabel: '2071–2100',
    reportSourceTr: 'BM Gıda ve Tarım Örgütü (FAO) & IPCC Uzun Vadeli Havza Projeksiyonu',
    headlineTr: 'Emisyon seçimi, yüzyıl sonunda yarı-kurak tarım kuşaklarının kaderini belirliyor.',
    affectedPopulationStat: 'RCP 2.6 vs RCP 8.5 Yol Ayrımı',
    displacementOrFoodStat: '%30–50 Kuru Tarım Kaybı Riski',
    summaryByScenario: {
      rcp26: 'Sıkı iklim politikası meyvesini verir: Akdeniz, Şili ve Güney Afrika’da kuraklaşma 2050 seviyesinde frenlenir.',
      rcp45: 'Akdeniz ve Batı Kuzey Amerika’da kalıcı olarak daha kuru bir yeni iklim rejimi yerleşir.',
      rcp85: 'Önlemsiz senaryoda yağış kaybı ve aşırı sıcaklık birleşerek yağmura dayalı tarımda %30–50 rekolte çöküşü yaratır.',
    },
  },
};

export const HORIZON_ORDER: ForecastHorizon[] = ['2025', '2030', '2040', '2050', '2085'];
