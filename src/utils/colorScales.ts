import type { MetricKey, ResolvedCountryData, RcpScenario, ForecastHorizon } from '../types/climate';

export interface LegendBin {
  label: string;
  color: string;
}

export interface MetricMeta {
  key: MetricKey;
  titleTr: string;
  shortTitleTr: string;
  unitTr: string;
  descriptionTr: string;
  bins: LegendBin[];
}

export const METRIC_META: Record<MetricKey, MetricMeta> = {
  droughtBalance: {
    key: 'droughtBalance',
    titleTr: 'CMIP5 Su Dengesi / Kuraklık Değişimi (Yağış − Buharlaşma)',
    shortTitleTr: 'Kuraklık Şiddeti',
    unitTr: '%',
    descriptionTr:
      'IPCC-WG1/Atlas CMIP5 (20 model medyanı) yağış ve sıcaklık verisinden hesaplanan net su dengesi değişimi. Negatif değerler ısınma ve yağış kaybıyla kuraklığın derinleştiğini gösterir.',
    bins: [
      { label: '≤ -25% Ağır Kuraklaşma', color: '#6b1109' },
      { label: '-18%', color: '#ad2616' },
      { label: '-12%', color: '#d65c25' },
      { label: '-6%', color: '#e6a657' },
      { label: '0% Dengeli', color: '#e8e5dc' },
      { label: '+5% Nem Artışı', color: '#478e87' },
    ],
  },
  precipChange: {
    key: 'precipChange',
    titleTr: 'CMIP5 Yıllık Yağış Değişimi (pr_land · 1986–2005 Bazına Göre)',
    shortTitleTr: 'Yağış Değişimi',
    unitTr: '%',
    descriptionTr:
      'IPCC-WG1/Atlas CMIP5_pr_land veri setindeki 20 iklim modelinin bölgesel medyan yağış değişimi (%). Kahve/kırmızı tonlar yağış kaybını, yeşil-mavi tonlar yağış artışını gösterir.',
    bins: [
      { label: '≤ -15% Yağış Kaybı', color: '#7a160c' },
      { label: '-10%', color: '#bf3a1b' },
      { label: '-5%', color: '#e08b44' },
      { label: '0% Değişim Yok', color: '#e8e5dc' },
      { label: '+6%', color: '#84b5ae' },
      { label: '≥ +12% Yağış Artışı', color: '#357a73' },
    ],
  },
  waterStress: {
    key: 'waterStress',
    titleTr: 'BM Gelecek Su Stresi Projeksiyonu (Tüketim / Doğal Arz)',
    shortTitleTr: 'BM Su Stresi',
    unitTr: '%',
    descriptionTr:
      'BM Dünya Su Gelişim Raporu nüfus/talep projeksiyonu ile CMIP5 su arzı daralmasının birleşik sonucu. %40 üzeri yüksek stres, %100 üzeri yeraltı sularının tükenmesidir.',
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

const DROUGHT_BAL_STOPS: [number, string][] = [
  [-28, '#5e0e08'],
  [-20, '#a82315'],
  [-13, '#d45a24'],
  [-6, '#e6a455'],
  [0, '#e8e5dc'],
  [3, '#7db3ac'],
  [8, '#3d857e'],
];

const PRECIP_STOPS: [number, string][] = [
  [-18, '#6e130a'],
  [-11, '#bc3619'],
  [-5, '#e08b44'],
  [0, '#e8e5dc'],
  [6, '#84b5ae'],
  [14, '#357a73'],
];

const STRESS_STOPS: [number, string][] = [
  [5, '#e6e3d8'],
  [20, '#ebd08d'],
  [38, '#e29342'],
  [58, '#c8471f'],
  [82, '#8f1b12'],
  [105, '#4d0a08'],
];

export function getCountryMetricValue(
  country: ResolvedCountryData,
  metric: MetricKey,
  scenario: RcpScenario,
  horizon: ForecastHorizon
): number {
  const pt = country.getPoint(scenario, horizon);
  switch (metric) {
    case 'droughtBalance':
      return pt.cmip5.droughtBalancePct;
    case 'precipChange':
      return pt.cmip5.precipChangePct;
    case 'waterStress':
      return pt.waterStressPct;
  }
}

export function getMetricColor(metric: MetricKey, value: number): string {
  switch (metric) {
    case 'droughtBalance':
      return interpolateStops(value, DROUGHT_BAL_STOPS);
    case 'precipChange':
      return interpolateStops(value, PRECIP_STOPS);
    case 'waterStress':
      return interpolateStops(value, STRESS_STOPS);
  }
}

export function formatMetricValue(metric: MetricKey, value: number): string {
  switch (metric) {
    case 'droughtBalance':
    case 'precipChange':
      return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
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
