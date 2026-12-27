import type { ForecastHorizon, MetricKey } from '../types/climate';

export type HuaweiServiceName =
  | 'OBS + CDN'
  | 'APIG → FunctionGraph'
  | 'FunctionGraph → RDS PostgreSQL';

export interface CloudRequestLog {
  id: string;
  timestamp: string;
  service: HuaweiServiceName;
  method: 'GET' | 'POST';
  endpoint: string;
  region: string;
  mode: 'Huawei Cloud Canlı' | 'Hibrit Yerel Yedek';
  durationMs: number;
  status: number;
  detailTr: string;
}

export interface CommunityPredictionStat {
  regionCode: string;
  metricKey: MetricKey;
  warmingLevel: ForecastHorizon;
  sampleCount: number;
  avgPredicted: number;
  ipccActual: number;
}

export interface GameScoreRecord {
  id: string;
  gameId: 'detective' | 'dam-cards' | 'globe-find';
  playerAlias: string;
  score: number;
  roundsCompleted: number;
  summaryNote: string;
  createdAt: string;
}

const REGION = import.meta.env.VITE_HUAWEI_REGION || 'tr-west-1';
const OBS_BASE_URL = (
  import.meta.env.VITE_HUAWEI_CDN_BASE_URL ||
  import.meta.env.VITE_HUAWEI_OBS_BASE_URL ||
  ''
).replace(/\/$/, '');
const APIG_BASE_URL = (import.meta.env.VITE_HUAWEI_APIG_BASE_URL || '').replace(/\/$/, '');

const STORAGE_SCORES_KEY = 'kuraklik_atlasi_rds_scores_cmip5_v2';
const STORAGE_PREDS_KEY = 'kuraklik_atlasi_rds_predictions_cmip5_v2';

const SEED_PREDICTIONS: CommunityPredictionStat[] = [
  { regionCode: 'MED', metricKey: 'precipChange', warmingLevel: '2085', sampleCount: 154, avgPredicted: -11.2, ipccActual: -16.9 },
  { regionCode: 'MED', metricKey: 'droughtBalance', warmingLevel: '2085', sampleCount: 128, avgPredicted: -19.4, ipccActual: -29.9 },
  { regionCode: 'UN2050', metricKey: 'waterStress', warmingLevel: '2050', sampleCount: 192, avgPredicted: 54.0, ipccActual: 75.0 },
  { regionCode: 'SWS', metricKey: 'precipChange', warmingLevel: '2085', sampleCount: 97, avgPredicted: -8.5, ipccActual: -12.1 },
  { regionCode: 'SAF', metricKey: 'droughtBalance', warmingLevel: '2085', sampleCount: 88, avgPredicted: -14.6, ipccActual: -22.8 },
];

const SEED_SCORES: GameScoreRecord[] = [
  {
    id: 'seed-1',
    gameId: 'detective',
    playerAlias: 'Anadolu_Gözlemci',
    score: 440,
    roundsCompleted: 5,
    summaryNote: 'CMIP5 & BM 2050 tahmin skoru: 440/500',
    createdAt: '2026-12-26T18:20:00Z',
  },
  {
    id: 'seed-2',
    gameId: 'dam-cards',
    playerAlias: 'KonyaHavzası',
    score: 390,
    roundsCompleted: 8,
    summaryNote: '8 kurak yıl tamamlandı · Baraj %54, Halk %62',
    createdAt: '2026-12-26T19:45:00Z',
  },
  {
    id: 'seed-3',
    gameId: 'globe-find',
    playerAlias: 'Kartograf_34',
    score: 460,
    roundsCompleted: 5,
    summaryNote: '5/5 kuraklık odağı 3B kürede doğrulandı',
    createdAt: '2026-12-27T08:12:00Z',
  },
];

let requestLogs: CloudRequestLog[] = [];
const listeners = new Set<() => void>();

function emitLog(entry: Omit<CloudRequestLog, 'id' | 'timestamp' | 'region'>) {
  const full: CloudRequestLog = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toLocaleTimeString('tr-TR', { hour12: false }),
    region: REGION,
  };
  requestLogs = [full, ...requestLogs].slice(0, 30);
  listeners.forEach((fn) => fn());
}

export function subscribeCloudLogs(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCloudLogs(): CloudRequestLog[] {
  return requestLogs;
}

function readLocalPredictions(): CommunityPredictionStat[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREDS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_PREDS_KEY, JSON.stringify(SEED_PREDICTIONS));
      return [...SEED_PREDICTIONS];
    }
    return JSON.parse(raw) as CommunityPredictionStat[];
  } catch {
    return [...SEED_PREDICTIONS];
  }
}

function readLocalScores(): GameScoreRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_SCORES_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(SEED_SCORES));
      return [...SEED_SCORES];
    }
    return JSON.parse(raw) as GameScoreRecord[];
  } catch {
    return [...SEED_SCORES];
  }
}

export async function fetchWorldTopoJsonFromObs(): Promise<unknown> {
  const objectKey = 'geo/countries-110m.json';
  const start = performance.now();

  if (OBS_BASE_URL) {
    try {
      const liveUrl = `${OBS_BASE_URL}/${objectKey}`;
      const res = await fetch(liveUrl);
      if (res.ok) {
        const json = await res.json();
        emitLog({
          service: 'OBS + CDN',
          method: 'GET',
          endpoint: liveUrl,
          mode: 'Huawei Cloud Canlı',
          durationMs: Math.round(performance.now() - start),
          status: res.status,
          detailTr: '110m Dünya Ülke Sınırları TopoJSON paketi OBS üzerinden yüklendi',
        });
        return json;
      }
    } catch {
      // Yerel OBS yansımasına düş
    }
  }

  const fallbackUrl = `/obs-bucket/${objectKey}`;
  const res = await fetch(fallbackUrl);
  const json = await res.json();
  emitLog({
    service: 'OBS + CDN',
    method: 'GET',
    endpoint: `obs://${REGION}/${objectKey}`,
    mode: 'Hibrit Yerel Yedek',
    durationMs: Math.round(performance.now() - start),
    status: res.status,
    detailTr: 'Dünya TopoJSON harita katmanı okundu (177 ülke poligonu)',
  });
  return json;
}

export async function fetchCloudTelemetry(): Promise<{
  predictionStats: CommunityPredictionStat[];
  recentScores: GameScoreRecord[];
}> {
  const start = performance.now();

  if (APIG_BASE_URL) {
    try {
      const res = await fetch(`${APIG_BASE_URL}/telemetry`);
      if (res.ok) {
        const data = await res.json();
        emitLog({
          service: 'APIG → FunctionGraph',
          method: 'GET',
          endpoint: `${APIG_BASE_URL}/telemetry`,
          mode: 'Huawei Cloud Canlı',
          durationMs: Math.round(performance.now() - start),
          status: res.status,
          detailTr: 'Topluluk kuraklık tahminleri ve skor tablosu çekildi',
        });
        return {
          predictionStats: data.predictionStats ?? [],
          recentScores: data.recentScores ?? [],
        };
      }
    } catch {
      // Hibrit yedeğe düş
    }
  }

  const predictionStats = readLocalPredictions();
  const recentScores = readLocalScores();
  return { predictionStats, recentScores };
}

export async function submitClimatePrediction(params: {
  regionCode: string;
  countryIso: string;
  metricKey: MetricKey;
  warmingLevel: ForecastHorizon;
  predictedValue: number;
  actualValue: number;
}): Promise<CommunityPredictionStat> {
  const start = performance.now();

  if (APIG_BASE_URL) {
    try {
      const res = await fetch(`${APIG_BASE_URL}/predictions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        emitLog({
          service: 'FunctionGraph → RDS PostgreSQL',
          method: 'POST',
          endpoint: `${APIG_BASE_URL}/predictions`,
          mode: 'Huawei Cloud Canlı',
          durationMs: Math.round(performance.now() - start),
          status: 201,
          detailTr: `${params.regionCode} (${params.warmingLevel}) tahmini kaydedildi`,
        });
        if (data.community) {
          return {
            regionCode: params.regionCode,
            metricKey: params.metricKey,
            warmingLevel: params.warmingLevel,
            sampleCount: Number(data.community.sample_count),
            avgPredicted: Number(data.community.avg_predicted),
            ipccActual: Number(data.community.ipcc_actual),
          };
        }
      }
    } catch {
      // Hibrit yedeğe düş
    }
  }

  const list = readLocalPredictions();
  const idx = list.findIndex(
    (item) =>
      item.regionCode === params.regionCode &&
      item.metricKey === params.metricKey &&
      item.warmingLevel === params.warmingLevel
  );

  let updated: CommunityPredictionStat;
  if (idx >= 0) {
    const prev = list[idx];
    const nextCount = prev.sampleCount + 1;
    const nextAvg = Number(
      ((prev.avgPredicted * prev.sampleCount + params.predictedValue) / nextCount).toFixed(1)
    );
    updated = { ...prev, sampleCount: nextCount, avgPredicted: nextAvg };
    list[idx] = updated;
  } else {
    updated = {
      regionCode: params.regionCode,
      metricKey: params.metricKey,
      warmingLevel: params.warmingLevel,
      sampleCount: 1,
      avgPredicted: Number(params.predictedValue.toFixed(1)),
      ipccActual: params.actualValue,
    };
    list.push(updated);
  }

  try {
    localStorage.setItem(STORAGE_PREDS_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }

  return updated;
}

export async function submitGameScore(params: {
  gameId: 'detective' | 'dam-cards' | 'globe-find';
  playerAlias?: string;
  score: number;
  roundsCompleted: number;
  summaryNote: string;
}): Promise<GameScoreRecord> {
  const alias = (params.playerAlias || 'Gözlemci').trim() || 'Gözlemci';

  if (APIG_BASE_URL) {
    try {
      const res = await fetch(`${APIG_BASE_URL}/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...params, playerAlias: alias }),
      });
      if (res.ok) {
        const data = await res.json();
        return {
          id: String(data.record?.id ?? Date.now()),
          gameId: params.gameId,
          playerAlias: alias,
          score: params.score,
          roundsCompleted: params.roundsCompleted,
          summaryNote: params.summaryNote,
          createdAt: data.record?.created_at ?? new Date().toISOString(),
        };
      }
    } catch {
      // Hibrit yedeğe düş
    }
  }

  const record: GameScoreRecord = {
    id: `local-${Date.now()}`,
    gameId: params.gameId,
    playerAlias: alias,
    score: params.score,
    roundsCompleted: params.roundsCompleted,
    summaryNote: params.summaryNote,
    createdAt: new Date().toISOString(),
  };

  const scores = [record, ...readLocalScores()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  try {
    localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(scores));
  } catch {
    // ignore quota errors
  }

  return record;
}
