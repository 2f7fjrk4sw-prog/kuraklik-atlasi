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
    titleTr: 'Toprak Nemi Değişimi',
    shortTitleTr: 'Toprak Nemi',
    unitTr: '%',
    sourceBadgeTr: 'Kaynak: IPCC AR6 İklim Atlası',
    descriptionTr:
      'Bitki köklerinin bulunduğu topraktaki su kaybını gösterir. Koyu kırmızı ve kahve tonlar tarımsal kuraklığın sertleştiğini ifade eder.',
    bins: [
      { label: '-20% Çok Kurak', color: '#7a160c' },
      { label: '-15%', color: '#b52b18' },
      { label: '-10%', color: '#d96528' },
      { label: '-5%', color: '#e6a95c' },
      { label: '0% Değişim Yok', color: '#e8e5dc' },
      { label: '+3% Daha Nemli', color: '#4d928b' },
    ],
  },
  cdd: {
    key: 'cdd',
    titleTr: 'Kesintisiz Kurak Gün Artışı',
    shortTitleTr: 'Kurak Gün Sayısı',
    unitTr: 'gün',
    sourceBadgeTr: 'Kaynak: IPCC AR6 (Ardışık Kurak Günler)',
    descriptionTr:
      'Yıl içinde hiç yağmur yağmayan en uzun serinin kaç gün uzadığını gösterir. Uzayan kurak seriler barajları kurutur ve yangın riskini büyütür.',
    bins: [
      { label: '0 gün', color: '#cfd8d7' },
      { label: '+5 gün', color: '#ebd29c' },
      { label: '+12 gün', color: '#e59e4c' },
      { label: '+20 gün', color: '#d15a24' },
      { label: '+28 gün', color: '#a82416' },
      { label: '+35 gün üzeri', color: '#5e0e0a' },
    ],
  },
  waterStress: {
    key: 'waterStress',
    titleTr: 'Su Stresi (Tüketim / Mevcut Su)',
    shortTitleTr: 'Su Stresi',
    unitTr: '%',
    sourceBadgeTr: 'Kaynak: WRI Aqueduct & İklim Projeksiyonu',
    descriptionTr:
      'Şehirlerin ve tarımın kullandığı suyun yıllık doğal su kaynağına oranı. %40 üzeri yüksek risk, %100 üzeri yeraltı sularının tükenmesidir.',
    bins: [
      { label: '<%15 Düşük', color: '#e6e3d8' },
      { label: '%15–30 Orta', color: '#ebd08d' },
      { label: '%30–50 Riskli', color: '#e29342' },
      { label: '%50–80 Yüksek', color: '#c8471f' },
      { label: '%80–100 Kritik', color: '#8f1b12' },
      { label: '>%100 Tükenme', color: '#4d0a08' },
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
  [-25, '#631008'],
  [-18, '#a62415'],
  [-12, '#d45a24'],
  [-6, '#e6a455'],
  [0, '#e8e5dc'],
  [2.5, '#7cb3ac'],
  [5, '#428881'],
];

const CDD_STOPS: [number, string][] = [
  [-2, '#9ab8b3'],
  [0, '#cfd8d7'],
  [6, '#ebd29c'],
  [13, '#e59e4c'],
  [21, '#d15a24'],
  [29, '#a82416'],
  [40, '#5e0e0a'],
];

const STRESS_STOPS: [number, string][] = [
  [5, '#e6e3d8'],
  [20, '#ebd08d'],
  [38, '#e29342'],
  [58, '#c8471f'],
  [82, '#8f1b12'],
  [105, '#4d0a08'],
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
  if (stressPercent < 15) return 'Düşük';
  if (stressPercent < 30) return 'Orta';
  if (stressPercent < 50) return 'Riskli';
  if (stressPercent < 80) return 'Yüksek Risk';
  if (stressPercent <= 100) return 'Kritik Seviye';
  return 'Yeraltı Suyu Tükeniyor';
}
