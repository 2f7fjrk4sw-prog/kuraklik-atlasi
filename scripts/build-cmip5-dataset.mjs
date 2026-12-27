/**
 * IPCC-WG1/Atlas — CMIP5 Bölgesel Yağış (pr_land) ve Sıcaklık (tas_land) Veri Derleyici
 * Kaynak: https://github.com/IPCC-WG1/Atlas/tree/main/datasets-aggregated-regionally/data/CMIP5
 *
 * 20 küresel iklim modelinin (historical, rcp26, rcp45, rcp85) aylık serilerini indirir;
 * 1986-2005 referans dönemine göre 2025, 2030, 2040, 2050 ve 2085 ufukları için:
 *   1. Yağış değişimi (%, pr_land)
 *   2. Yüzey sıcaklığı artışı (+°C, tas_land)
 *   3. Hidroklimatik su dengesi / kuraklık değişimi (%, Clausius-Clapeyron buharlaşma talebi düzeltmeli P/PET)
 *   4. Kuraklaşma yönünde hemfikir model sayısı (X / 20 model)
 * hesaplayarak hem OBS JSON varlığına hem TypeScript veri modülüne yazar.
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const RAW_BASE =
  'https://raw.githubusercontent.com/IPCC-WG1/Atlas/main/datasets-aggregated-regionally/data/CMIP5';

const MODELS = [
  'BNU-ESM_r1i1p1',
  'CCSM4_r1i1p1',
  'CNRM-CM5_r1i1p1',
  'CSIRO-Mk3-6-0_r1i1p1',
  'CanESM2_r1i1p1',
  'EC-EARTH_r12i1p1',
  'GFDL-ESM2G_r1i1p1',
  'GFDL-ESM2M_r1i1p1',
  'HadGEM2-ES_r1i1p1',
  'IPSL-CM5A-LR_r1i1p1',
  'IPSL-CM5A-MR_r1i1p1',
  'MIROC-ESM-CHEM_r1i1p1',
  'MIROC-ESM_r1i1p1',
  'MIROC5_r1i1p1',
  'MPI-ESM-LR_r1i1p1',
  'MPI-ESM-MR_r1i1p1',
  'MRI-CGCM3_r1i1p1',
  'NorESM1-M_r1i1p1',
  'bcc-csm1-1-m_r1i1p1',
  'bcc-csm1-1_r1i1p1',
];

const SCENARIOS = ['rcp26', 'rcp45', 'rcp85'];

const HORIZONS = {
  '2025': [2018, 2029],
  '2030': [2025, 2035],
  '2040': [2035, 2045],
  '2050': [2045, 2055],
  '2085': [2071, 2100],
};

// Geçmiş dönemler: aynı modellerin historical deneyi (ölçüm değil, model hesabı)
const PAST_HORIZONS = {
  '1900': [1891, 1910],
  '1950': [1941, 1960],
  '1975': [1966, 1985],
};

// Sitede kullandığımız IPCC-WGI v4 kara referans bölgeleri (+ world)
const TARGET_REGIONS = [
  'MED',
  'WCE',
  'NEU',
  'EEU',
  'ARP',
  'WCA',
  'ECA',
  'SAS',
  'EAS',
  'SEA',
  'NAU',
  'SAU',
  'SAH',
  'WAF',
  'CAF',
  'NEAF',
  'SEAF',
  'WSAF',
  'ESAF',
  'WNA',
  'CNA',
  'ENA',
  'NCA',
  'SCA',
  'SAM',
  'NES',
  'NSA',
  'SWS',
  'SES',
  'RAR',
  'GIC',
  'EAN',
  'world',
];

function parseAtlasCsv(text) {
  const lines = text.split(/\r?\n/);
  let headers = null;
  const colIdx = {};
  // year -> region -> { sum, count }
  const yearly = new Map();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    if (!headers) {
      headers = line.split(',').map((h) => h.replace(/^"|"$/g, ''));
      headers.forEach((h, i) => {
        if (TARGET_REGIONS.includes(h)) colIdx[h] = i;
      });
      continue;
    }
    const parts = line.split(',');
    const dateStr = parts[0].replace(/^"|"$/g, '');
    const year = Number(dateStr.slice(0, 4));
    if (!Number.isFinite(year) || year < 1891 || year > 2100) continue;

    let yBucket = yearly.get(year);
    if (!yBucket) {
      yBucket = {};
      yearly.set(year, yBucket);
    }

    for (const reg of TARGET_REGIONS) {
      const idx = colIdx[reg];
      if (idx === undefined) continue;
      const val = Number(parts[idx]);
      if (!Number.isFinite(val)) continue;
      if (!yBucket[reg]) yBucket[reg] = { sum: 0, count: 0 };
      yBucket[reg].sum += val;
      yBucket[reg].count += 1;
    }
  }
  return yearly;
}

function windowMean(yearlyMap, reg, yStart, yEnd) {
  let sum = 0;
  let count = 0;
  for (let y = yStart; y <= yEnd; y++) {
    const b = yearlyMap.get(y)?.[reg];
    if (b && b.count > 0) {
      sum += b.sum / b.count;
      count += 1;
    }
  }
  return count > 0 ? sum / count : null;
}

function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

// Magnus-Tetens doygun buhar basıncı oranı üzerinden potansiyel buharlaşma (PET) çarpanı
function petRatioFromTemp(tBase, tFut) {
  // Çok soğuk kutup bölgelerinde aşırı kırılmayı sınırlamak için fiziksel alt eşik (-5°C)
  const tb = Math.max(-5, tBase);
  const tf = Math.max(-5, tFut);
  const esBase = Math.exp((17.27 * tb) / (tb + 237.3));
  const esFut = Math.exp((17.27 * tf) / (tf + 237.3));
  // Enerji/radyasyon kısıtlı gerçek havzalarda efektif PET duyarlılığı ~0.55 * Clausius-Clapeyron (~%3.8 / °C)
  const rawRatio = esFut / esBase;
  return 1 + (rawRatio - 1) * 0.58;
}

async function fetchTextWithRetry(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

async function mapConcurrent(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: limit }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
  return results;
}

console.log(`IPCC-WG1/Atlas CMIP5 verileri indiriliyor (${MODELS.length} model × 4 deney × 2 değişken)...`);

const modelData = await mapConcurrent(MODELS, 6, async (model) => {
  const experiments = ['historical', ...SCENARIOS];
  const prByExp = {};
  const tasByExp = {};

  await Promise.all(
    experiments.map(async (exp) => {
      const prUrl = `${RAW_BASE}/CMIP5_pr_land/CMIP5_${model}_${exp}.csv`;
      const tasUrl = `${RAW_BASE}/CMIP5_tas_land/CMIP5_${model}_${exp}.csv`;
      const [prCsv, tasCsv] = await Promise.all([
        fetchTextWithRetry(prUrl),
        fetchTextWithRetry(tasUrl),
      ]);
      prByExp[exp] = parseAtlasCsv(prCsv);
      tasByExp[exp] = parseAtlasCsv(tasCsv);
    })
  );

  process.stdout.write('.');
  return { model, prByExp, tasByExp };
});

console.log('\nTüm CMIP5 CSV serileri indirildi. Bölgesel medyanlar hesaplanıyor...');

const aggregated = {};

for (const reg of TARGET_REGIONS) {
  const basePrArr = [];
  const baseTasArr = [];

  for (const m of modelData) {
    const bp = windowMean(m.prByExp.historical, reg, 1986, 2005);
    const bt = windowMean(m.tasByExp.historical, reg, 1986, 2005);
    if (bp !== null && bt !== null) {
      basePrArr.push(bp);
      baseTasArr.push(bt);
    }
  }

  const basePrecipMmDay = Number(median(basePrArr).toFixed(3));
  const basePrecipMmYear = Math.round(basePrecipMmDay * 365.25);
  const baseTempC = Number(median(baseTasArr).toFixed(2));

  const computePoint = (exp, y0, y1) => {
    const prPctList = [];
    const tasDeltaList = [];
    const waterBalPctList = [];
    let dryingModels = 0;

    for (const m of modelData) {
      const bp = windowMean(m.prByExp.historical, reg, 1986, 2005);
      const bt = windowMean(m.tasByExp.historical, reg, 1986, 2005);
      const fp = windowMean(m.prByExp[exp], reg, y0, y1);
      const ft = windowMean(m.tasByExp[exp], reg, y0, y1);

      if (bp === null || bt === null || fp === null || ft === null || bp <= 0.001) continue;

      const prPct = ((fp - bp) / bp) * 100;
      const petRatio = petRatioFromTemp(bt, ft);
      const wbPct = ((fp / bp) / petRatio - 1) * 100;

      prPctList.push(prPct);
      tasDeltaList.push(ft - bt);
      waterBalPctList.push(wbPct);
      if (wbPct < -1.0) dryingModels += 1;
    }

    return {
      precipChangePct: Number(median(prPctList).toFixed(1)),
      tempDeltaC: Number(median(tasDeltaList).toFixed(2)),
      droughtBalancePct: Number(median(waterBalPctList).toFixed(1)),
      dryingAgreementCount: dryingModels,
      modelCount: waterBalPctList.length,
    };
  };

  const pastOut = {};
  for (const [hKey, [y0, y1]] of Object.entries(PAST_HORIZONS)) {
    pastOut[hKey] = computePoint('historical', y0, y1);
  }

  const scenariosOut = {};

  for (const scen of SCENARIOS) {
    scenariosOut[scen] = {};

    for (const [hKey, [y0, y1]] of Object.entries(HORIZONS)) {
      scenariosOut[scen][hKey] = computePoint(scen, y0, y1);
    }
  }

  aggregated[reg] = {
    basePeriod: '1986-2005',
    basePrecipMmYear,
    baseTempC,
    past: pastOut,
    scenarios: scenariosOut,
  };
}

const payload = {
  sourceRepo: 'https://github.com/IPCC-WG1/Atlas/tree/main/datasets-aggregated-regionally/data/CMIP5',
  referenceDoi: 'https://doi.org/10.5194/essd-12-2959-2020',
  baselinePeriod: '1986-2005',
  modelCount: MODELS.length,
  models: MODELS,
  generatedAt: new Date().toISOString(),
  regions: aggregated,
};

const obsJsonPath = path.resolve('public/obs-bucket/climate/cmip5-ipcc-atlas.json');
await fs.mkdir(path.dirname(obsJsonPath), { recursive: true });
await fs.writeFile(obsJsonPath, JSON.stringify(payload, null, 2), 'utf8');

const tsOutPath = path.resolve('src/data/cmip5AtlasGenerated.ts');
const tsContent = `// OTOMATİK ÜRETİLDİ — scripts/build-cmip5-dataset.mjs
// Kaynak: https://github.com/IPCC-WG1/Atlas/tree/main/datasets-aggregated-regionally/data/CMIP5
// 20 CMIP5 Küresel İklim Modelinin 1986-2005 baz dönemine göre bölgesel medyanları.

export interface Cmip5HorizonPoint {
  /** CMIP5 pr_land yıllık yağış değişimi (%) */
  precipChangePct: number;
  /** CMIP5 tas_land yüzey sıcaklığı artışı (+°C) */
  tempDeltaC: number;
  /** Buharlaşma talebi düzeltmeli hidroklimatik su dengesi / kuraklık değişimi (%) */
  droughtBalancePct: number;
  /** Kuraklaşma yönünde hemfikir model sayısı */
  dryingAgreementCount: number;
  /** Toplam model sayısı */
  modelCount: number;
}

export type RcpScenario = 'rcp26' | 'rcp45' | 'rcp85';
export type PastHorizon = '1900' | '1950' | '1975';
export type FutureHorizon = '2025' | '2030' | '2040' | '2050' | '2085';
export type ForecastHorizon = PastHorizon | FutureHorizon;

export interface Cmip5RegionSeries {
  basePeriod: string;
  basePrecipMmYear: number;
  baseTempC: number;
  /** Geçmiş dönemler (historical deneyi, senaryodan bağımsız) */
  past: Record<PastHorizon, Cmip5HorizonPoint>;
  scenarios: Record<RcpScenario, Record<FutureHorizon, Cmip5HorizonPoint>>;
}

export const CMIP5_MODEL_COUNT = ${MODELS.length};
export const CMIP5_MODELS: string[] = ${JSON.stringify(MODELS, null, 2)};
export const CMIP5_REGIONS_DATA: Record<string, Cmip5RegionSeries> = ${JSON.stringify(aggregated, null, 2)};
`;

await fs.writeFile(tsOutPath, tsContent, 'utf8');
console.log(`Başarıyla yazıldı:\n - ${obsJsonPath}\n - ${tsOutPath}`);
console.log('MED (Akdeniz/Türkiye) RCP8.5 2050 & 2085 kontrolü:', aggregated.MED.scenarios.rcp85['2050'], aggregated.MED.scenarios.rcp85['2085']);
