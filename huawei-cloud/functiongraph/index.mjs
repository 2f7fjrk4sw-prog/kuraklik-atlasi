/**
 * Huawei Cloud FunctionGraph (Node.js 18/20) — İklim Atlası Sunucusuz API İşleyicisi
 * Bölge: TR-Istanbul (tr-west-1)
 * Tetikleyici: Huawei Cloud API Gateway (APIG)
 * Bağlı Servisler:
 *   1. VPC içi RDS for PostgreSQL (oyun skorları ve topluluk kuraklık tahminleri)
 *   2. OBS - Object Storage Service (TopoJSON ve IPCC AR6 veri paketleri)
 */

import pg from 'pg';

const { Pool } = pg;

let pool = null;

function getRdsPool(context) {
  if (pool) return pool;
  pool = new Pool({
    host: context.getUserData('RDS_HOST') || process.env.RDS_HOST,
    port: Number(context.getUserData('RDS_PORT') || process.env.RDS_PORT || 5432),
    database: context.getUserData('RDS_DB') || process.env.RDS_DB || 'kuraklik_atlasi',
    user: context.getUserData('RDS_USER') || process.env.RDS_USER || 'atlas_app',
    password: context.getUserData('RDS_PASSWORD') || process.env.RDS_PASSWORD,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 15000,
  });
  return pool;
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    isBase64Encoded: false,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,X-Request-Id',
      'X-Huawei-Region': 'tr-west-1',
    },
    body: JSON.stringify(payload),
  };
}

// Veritabanı satırlarını istemcinin beklediği alan adlarına çevirir (src/services/huaweiCloudClient.ts).
// pg, NUMERIC değerleri metin olarak döndürdüğü için sayıya çevrilir.
function toPredictionStat(row) {
  return {
    regionCode: row.region_code,
    metricKey: row.metric_key,
    warmingLevel: row.warming_level,
    sampleCount: Number(row.sample_count),
    avgPredicted: Number(row.avg_predicted),
    ipccActual: Number(row.ipcc_actual),
  };
}

function toScoreRecord(row) {
  return {
    id: String(row.id),
    gameId: row.game_id,
    playerAlias: row.player_alias,
    score: Number(row.score),
    roundsCompleted: Number(row.rounds_completed),
    summaryNote: row.summary_note ?? '',
    createdAt: row.created_at,
  };
}

export const handler = async (event, context) => {
  const method = (event.httpMethod || 'GET').toUpperCase();
  const path = event.path || '/';

  if (method === 'OPTIONS') {
    return jsonResponse(204, {});
  }

  // 1. Sağlık ve Mimari Durum Kontrolü
  if (method === 'GET' && path.endsWith('/health')) {
    const obsBucket = context.getUserData('OBS_BUCKET_DOMAIN') || 'kuraklik-atlasi-obs.obs.tr-west-1.myhuaweicloud.com';
    return jsonResponse(200, {
      ok: true,
      region: 'tr-west-1',
      runtime: 'Huawei Cloud FunctionGraph',
      obsEndpoint: `https://${obsBucket}`,
      requestId: context.getRequestId ? context.getRequestId() : 'local-req',
      timestamp: new Date().toISOString(),
    });
  }

  const db = getRdsPool(context);

  try {
    // 2. Topluluk tahmin istatistikleri ve en yüksek skorlar (RDS for PostgreSQL)
    if (method === 'GET' && path.endsWith('/telemetry')) {
      const [statsRes, scoresRes] = await Promise.all([
        db.query(
          `SELECT region_code, metric_key, warming_level, sample_count, avg_predicted, ipcc_actual
           FROM v_community_prediction_stats
           ORDER BY sample_count DESC
           LIMIT 25`
        ),
        db.query(
          `SELECT id, game_id, player_alias, score, rounds_completed, summary_note, created_at
           FROM game_scores
           ORDER BY score DESC, created_at DESC
           LIMIT 15`
        ),
      ]);

      return jsonResponse(200, {
        ok: true,
        source: 'Huawei Cloud RDS for PostgreSQL (tr-west-1)',
        predictionStats: statsRes.rows.map(toPredictionStat),
        recentScores: scoresRes.rows.map(toScoreRecord),
      });
    }

    // 3. İklim Dedektifi tahmin kaydı
    if (method === 'POST' && path.endsWith('/predictions')) {
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
      const { regionCode, countryIso, metricKey, warmingLevel, predictedValue, actualValue } = body;
      const absError = Math.abs(Number(predictedValue) - Number(actualValue));

      await db.query(
        `INSERT INTO climate_predictions
          (region_code, country_iso, metric_key, warming_level, predicted_value, actual_value, abs_error)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [regionCode, countryIso, metricKey, warmingLevel, predictedValue, actualValue, absError]
      );

      const avgRes = await db.query(
        `SELECT sample_count, avg_predicted, ipcc_actual
         FROM v_community_prediction_stats
         WHERE region_code = $1 AND metric_key = $2 AND warming_level = $3`,
        [regionCode, metricKey, warmingLevel]
      );

      return jsonResponse(201, {
        ok: true,
        community: avgRes.rows[0] || null,
      });
    }

    // 4. Mini oyun skor kaydı
    if (method === 'POST' && path.endsWith('/scores')) {
      const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
      const { gameId, playerAlias = 'Gözlemci', score, roundsCompleted = 1, summaryNote = '' } = body;

      const inserted = await db.query(
        `INSERT INTO game_scores (game_id, player_alias, score, rounds_completed, summary_note)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, game_id, player_alias, score, created_at`,
        [gameId, String(playerAlias).slice(0, 40), Number(score), Number(roundsCompleted), String(summaryNote).slice(0, 180)]
      );

      return jsonResponse(201, {
        ok: true,
        record: inserted.rows[0],
      });
    }

    return jsonResponse(404, { ok: false, error: 'Route not found on FunctionGraph' });
  } catch (err) {
    return jsonResponse(500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected RDS/FunctionGraph error',
    });
  }
};
