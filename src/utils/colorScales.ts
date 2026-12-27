import type { MetricKey } from '../types/climate';

export interface LegendBin {
  label: string;
  color: string;
}

export interface MetricMeta {
  key: MetricKey;
  titleTr: string;
  shortTitleTr: string;
  unitTr: string;
  sourceBadgeTr: string;
  descriptionTr: string;
  bins: LegendBin[];
}

export const METRIC_META: Record<MetricKey, MetricMeta> = {
  soilMoisture: {
    key: 'soilMoisture',
    titleTr: 'Toprak Nemi Anomalisi (Tarımsal Kuraklık)',
    shortTitleTr: 'Toprak Nemi',
    unitTr: '% değişim',
    sourceBadgeTr: 'IPCC AR6 WGI · CMIP6 Kök Bölgesi Medyanı',
    descriptionTr:
      '1850–1900 sanayi öncesi döneme kıyasla kök bölgesindeki yıllık toprak nemi yüzdesel değişimi. Negatif değerler (toprak/kehribar tonları) tarımsal ve ekolojik kuraklığın şiddetlenmesini gösterir.',
    bins: [
      { label: '≤ -20%', color: '#5c1f0c' },
      { label: '-15%', color: '#8f3916' },
      { label: '-10%', color: '#bf6526' },
      { label: '-5%', color: '#dca15d' },
      { label: '0%', color: '#d7d1c3' },
      { label: '+2%', color: '#7fa8a1' },
      { label: '≥ +4%', color: '#39736d' },
    ],
  },
  cdd: {
    key: 'cdd',
    titleTr: 'Ardışık Kurak Günler (CDD Anomalisi)',
    shortTitleTr: 'Ardışık Kurak Gün',
    unitTr: 'gün/yıl fark',
    sourceBadgeTr: 'IPCC AR6 Interactive Atlas · CDD (<1 mm)',
    descriptionTr:
      'Günlük yağışın 1 mm altında kaldığı en uzun kesintisiz dönemin sanayi öncesine göre kaç gün uzadığını gösterir. Uzayan yağışsız seriler yangın ve baraj buharlaşma riskini katlar.',
    bins: [
      { label: '≤ 0 gün', color: '#8ea49e' },
      { label: '+5 gün', color: '#d8c596' },
      { label: '+10 gün', color: '#dfa458' },
      { label: '+18 gün', color: '#cc702b' },
      { label: '+26 gün', color: '#a83c1b' },
      { label: '≥ +35 gün', color: '#64130f' },
    ],
  },
  waterStress: {
    key: 'waterStress',
    titleTr: 'Su Stresi Endeksi (Çekim / Yenilenebilir Arz)',
    shortTitleTr: 'Su Stresi',
    unitTr: '% çekim oranı',
    sourceBadgeTr: 'WRI Aqueduct 4.0 + İklim Akış Projeksiyonu',
    descriptionTr:
      'Tarım, sanayi ve kentlerin yıllık toplam su çekiminin yenilenebilir yüzey ve yeraltı suyu arzına oranı. %40 üzeri "Yüksek", %80 üzeri "Son Derece Yüksek" su stresidir; %100 üzeri fosil akifer tükenmesini ifade eder.',
    bins: [
      { label: '< %15 Düşük', color: '#cfc8b0' },
      { label: '%15–30 Orta-Düşük', color: '#dec07c' },
      { label: '%30–50 Orta-Yüksek', color: '#da9244' },
      { label: '%50–80 Yüksek', color: '#ba4e22' },
      { label: '%80–100 Çok Yüksek', color: '#872215' },
      { label: '> %100 Akifer Aşımı', color: '#4f0c0c' },
    ],
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpColor(c1: string, c2: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = hexToRgb(c1);
  const [r2, g2, b2] = hexToRgb(c2);
  const r = Math.round(r1 + (r2 - r1) * clamped);
  const g = Math.round(g1 + (g2 - g1) * clamped);
  const b = Math.round(b1 + (b2 - b1) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

function interpolateStops(value: number, stops: [number, string][]): string {
  if (value <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [v0, c0] = stops[i];
    const [v1, c1] = stops[i + 1];
    if (value <= v1) {
      const t = (value - v0) / (v1 - v0);
      return lerpColor(c0, c1, t);
    }
  }
  return stops[stops.length - 1][1];
}

const SOIL_STOPS: [number, string][] = [
  [-26, '#4b1607'],
  [-20, '#68230e'],
  [-14, '#9a3e17'],
  [-9, '#c66c28'],
  [-4, '#dfa863'],
  [0, '#d7d1c3'],
  [2.5, '#7ca69f'],
  [5, '#366f69'],
];

const CDD_STOPS: [number, string][] = [
  [-2, '#7d9b95'],
  [0, '#bfc4b4'],
  [5, '#dbc693'],
  [12, '#dfa152'],
  [20, '#c86a28'],
  [28, '#a43719'],
  [40, '#5d110e'],
];

const STRESS_STOPS: [number, string][] = [
  [5, '#cfc9b4'],
  [18, '#dfd097'],
  [35, '#df9f50'],
  [55, '#c66127'],
  [80, '#932917'],
  [105, '#520d0c'],
];

export function getMetricColor(metric: MetricKey, value: number): string {
  switch (metric) {
    case 'soilMoisture':
      return interpolateStops(value, SOIL_STOPS);
    case 'cdd':
      return interpolateStops(value, CDD_STOPS);
    case 'waterStress':
      return interpolateStops(value, STRESS_STOPS);
  }
}

export function formatMetricValue(metric: MetricKey, value: number): string {
  switch (metric) {
    case 'soilMoisture':
      return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
    case 'cdd':
      return `${value > 0 ? '+' : ''}${Math.round(value)} gün`;
    case 'waterStress':
      return `%${Math.round(value)}`;
  }
}

export function getStressCategoryTr(stressPercent: number): string {
  if (stressPercent < 15) return 'Düşük Stres';
  if (stressPercent < 30) return 'Düşük-Orta Stres';
  if (stressPercent < 50) return 'Orta-Yüksek Stres';
  if (stressPercent < 80) return 'Yüksek Su Stresi';
  if (stressPercent <= 100) return 'Son Derece Yüksek';
  return 'Kritik Akifer Tükenmesi';
}
