import type { ForecastHorizon, MetricKey, RcpScenario, ResolvedCountryData } from '../types/climate';

export interface LegendBin {
  label: string;
  color: string;
}

export const SIMPLE_DROUGHT_BINS: LegendBin[] = [
  { label: 'Su Bolluğu / Nemli', color: '#4d928b' },
  { label: 'Dengeli', color: '#e8e5dc' },
  { label: 'Hafif Kurak', color: '#ebd08d' },
  { label: 'Kurak', color: '#e2883c' },
  { label: 'Şiddetli Kuraklık', color: '#c43b1e' },
  { label: 'Ağır Su Krizi', color: '#6b1109' },
];

export interface MetricMeta {
  key: MetricKey;
  titleTr: string;
  shortTitleTr: string;
  descriptionTr: string;
  bins: LegendBin[];
}

export const METRIC_META: Record<MetricKey, MetricMeta> = {
  droughtBalance: {
    key: 'droughtBalance',
    titleTr: 'Kuraklık Durumu',
    shortTitleTr: 'Kuraklık',
    descriptionTr: 'Azalan yağmurlar ve artan sıcaklığın topraktaki suyu ne kadar kuruttuğunu gösterir.',
    bins: SIMPLE_DROUGHT_BINS,
  },
  precipChange: {
    key: 'precipChange',
    titleTr: 'Yağmur Değişimi',
    shortTitleTr: 'Yağmurlar',
    descriptionTr: 'Geçmiş yıllara kıyasla yıllık yağmur miktarının azaldığı (kırmızı) ve arttığı (yeşil) yerler.',
    bins: [
      { label: 'Daha Yağışlı', color: '#3f857e' },
      { label: 'Değişim Yok', color: '#e8e5dc' },
      { label: 'Azalıyor', color: '#e39a4c' },
      { label: 'Ciddi Kayıp', color: '#c43b1e' },
      { label: 'Ağır Yağış Kaybı', color: '#6b1109' },
    ],
  },
  waterStress: {
    key: 'waterStress',
    titleTr: 'Su Sıkıntısı',
    shortTitleTr: 'Su Sıkıntısı',
    descriptionTr: 'Şehirlerin ve tarımın kullandığı suyun mevcut doğal suya oranı.',
    bins: [
      { label: 'Rahat', color: '#e6e3d8' },
      { label: 'Orta', color: '#ebd08d' },
      { label: 'Riskli', color: '#e2883c' },
      { label: 'Yüksek Sıkıntı', color: '#c43b1e' },
      { label: 'Su Tükeniyor', color: '#630e09' },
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
  [-26, '#6b1109'],
  [-18, '#c43b1e'],
  [-10, '#e2883c'],
  [-4, '#ebd08d'],
  [0, '#e8e5dc'],
  [5, '#4d928b'],
];

const PRECIP_STOPS: [number, string][] = [
  [-16, '#6b1109'],
  [-10, '#c43b1e'],
  [-4, '#e39a4c'],
  [0, '#e8e5dc'],
  [8, '#3f857e'],
];

const STRESS_STOPS: [number, string][] = [
  [10, '#e6e3d8'],
  [25, '#ebd08d'],
  [45, '#e2883c'],
  [75, '#c43b1e'],
  [100, '#630e09'],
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
      return pt.waterStressPct ?? NaN;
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

export function getPlainDroughtLabel(droughtBalancePct: number): {
  label: string;
  tone: 'low' | 'mid' | 'high' | 'critical';
} {
  if (droughtBalancePct <= -20) return { label: 'Çok Şiddetli Kuraklık', tone: 'critical' };
  if (droughtBalancePct <= -11) return { label: 'Yüksek Kuraklık', tone: 'high' };
  if (droughtBalancePct <= -4) return { label: 'Hafif – Orta Kuraklık', tone: 'mid' };
  if (droughtBalancePct < 2) return { label: 'Dengeli', tone: 'low' };
  return { label: 'Daha Nemli', tone: 'low' };
}

export function formatMetricValue(metric: MetricKey, value: number): string {
  switch (metric) {
    case 'droughtBalance':
      return getPlainDroughtLabel(value).label;
    case 'precipChange':
      if (Math.abs(value) < 1) return 'Değişim yok';
      return value < 0
        ? `%${Math.abs(Math.round(value))} daha az yağmur`
        : `%${Math.round(value)} daha çok yağmur`;
    case 'waterStress':
      return getStressCategoryTr(value);
  }
}

/** 1986-2005 ortalamasına göre sıcaklık farkı */
export function formatTempDelta(deltaC: number): string {
  const abs = Math.abs(deltaC).toFixed(1).replace('.', ',');
  if (abs === '0,0') return 'Aynı sıcaklık';
  return deltaC < 0 ? `${abs}°C daha serin` : `+${abs}°C daha sıcak`;
}

export function getStressCategoryTr(stressPercent: number | null): string {
  if (stressPercent === null) return 'Kayıt yok';
  if (stressPercent < 20) return 'Su Rahat';
  if (stressPercent < 40) return 'Orta Sıkıntı';
  if (stressPercent < 75) return 'Yüksek Su Sıkıntısı';
  if (stressPercent <= 100) return 'Kritik Su Krizi';
  return 'Yeraltı Suları Tükeniyor';
}
