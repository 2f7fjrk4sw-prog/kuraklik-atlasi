export type WarmingLevel = 'baseline' | '1.5' | '2.0' | '3.0' | '4.0';

export type MetricKey = 'soilMoisture' | 'cdd' | 'waterStress';

export type ConfidenceLevel = 'Yüksek' | 'Orta-Yüksek' | 'Orta';

export type AppSection = 'atlas' | 'basin-game' | 'detective-game' | 'farm-game';

export interface WarmingValues {
  baseline: number;
  '1.5': number;
  '2.0': number;
  '3.0': number;
  '4.0': number;
}

export interface IpccRegionProfile {
  code: string;
  nameTr: string;
  subtitleTr: string;
  center: [number, number]; // [lon, lat]
  confidence: ConfidenceLevel;
  /** Kök bölgesi toprak nemi değişimi (%, 1850-1900 baz dönemine göre CMIP6 medyanı) */
  soilMoisture: WarmingValues;
  /** Yıllık maksimum ardışık kurak gün (<1mm yağış) anomalisi (gün/yıl, 1850-1900 baz dönemine göre) */
  cddDelta: WarmingValues;
  /** Bölgenin sanayi öncesi ortalama yıllık maksimum ardışık kurak gün tabanı */
  cddBaseDays: number;
  /** Bölgesel varsayılan su stresi (%, yıllık çekim / yenilenebilir yüzey+yeraltı suyu) */
  waterStress: WarmingValues;
  /** Bölgenin hidrolojik ve iklimsel mekanizma özeti */
  mechanismTr: string;
  /** Tarımsal / toplumsal kırılganlık notu */
  impactNoteTr: string;
}

export interface CountryClimateRecord {
  isoNumeric: string;
  nameTr: string;
  regionCode: string;
  /** Ülkeye özgü WRI Aqueduct baz su stresi çarpanı veya doğrudan baz değeri (%) */
  baseWaterStressOverride?: number;
  /** Ülkeye özgü kısa su/kuraklık notu */
  countryNoteTr?: string;
}

export interface ResolvedCountryData {
  isoNumeric: string;
  nameTr: string;
  region: IpccRegionProfile;
  soilMoisture: WarmingValues;
  cddDelta: WarmingValues;
  cddBaseDays: number;
  waterStress: WarmingValues;
  countryNoteTr?: string;
  centroid: [number, number];
}

export interface HotspotPreset {
  id: string;
  labelTr: string;
  isoNumeric: string;
  coords: [number, number]; // [lon, lat]
  tagTr: string;
}
