import type { Cmip5HorizonPoint, ForecastHorizon, RcpScenario } from '../data/cmip5AtlasGenerated';

export type { ForecastHorizon, RcpScenario, Cmip5HorizonPoint };

export type MetricKey = 'droughtBalance' | 'precipChange' | 'waterStress';

export type HorizonValues = Record<ForecastHorizon, number>;

export interface IpccRegionProfile {
  code: string;
  /** IPCC-WG1/Atlas CMIP5 CSV sütun kodu (ör. MED, WSAF, NES, SAM, SWS) */
  cmip5Column: string;
  nameTr: string;
  subtitleTr: string;
  center: [number, number]; // [lon, lat]
  basePrecipMmYear: number;
  baseTempC: number;
  /** Bölgesel baz su stresi (%, WRI / UN-Water) */
  baseWaterStress: number;
  /** BM kuraklık raporlarına göre 2030-2050 bölgesel gelecek riski özeti */
  unFutureNoteTr: string;
  /** Fiziksel iklim mekanizması */
  mechanismTr: string;
}

export interface CountryClimateRecord {
  isoNumeric: string;
  nameTr: string;
  regionCode: string;
  baseWaterStressOverride?: number;
  countryNoteTr?: string;
}

export interface ResolvedCountryData {
  isoNumeric: string;
  nameTr: string;
  region: IpccRegionProfile;
  baseWaterStress: number;
  countryNoteTr?: string;
  centroid: [number, number];
  /** Seçili RCP senaryosu ve gelecek yılı için CMIP5 + BM hesaplanmış değerleri döner */
  getPoint: (scenario: RcpScenario, horizon: ForecastHorizon) => {
    cmip5: Cmip5HorizonPoint;
    /** Geçmiş yıllar için null (kayıt yok) */
    waterStressPct: number | null;
  };
}

export interface HotspotPreset {
  id: string;
  labelTr: string;
  isoNumeric: string;
  coords: [number, number];
}
