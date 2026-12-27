-- Huawei Cloud RDS for PostgreSQL (TR-Istanbul / tr-west-1)
-- VPC özel alt ağında (Private Subnet) çalışan ilişkisel veritabanı şeması.
-- FunctionGraph sunucusuz işlevleri VPC konektörü üzerinden bu veritabanına bağlanır.

CREATE TABLE IF NOT EXISTS climate_predictions (
    id BIGSERIAL PRIMARY KEY,
    region_code VARCHAR(8) NOT NULL,
    country_iso VARCHAR(3) NOT NULL,
    metric_key VARCHAR(24) NOT NULL,      -- 'soilMoisture' | 'cdd' | 'waterStress'
    warming_level VARCHAR(12) NOT NULL,   -- '1.5' | '2.0' | '3.0' | '4.0'
    predicted_value NUMERIC(7, 2) NOT NULL,
    actual_value NUMERIC(7, 2) NOT NULL,
    abs_error NUMERIC(7, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_predictions_region_metric
    ON climate_predictions (region_code, metric_key, warming_level);

CREATE TABLE IF NOT EXISTS game_scores (
    id BIGSERIAL PRIMARY KEY,
    game_id VARCHAR(24) NOT NULL,         -- 'detective' | 'dam-cards' | 'globe-find'
    player_alias VARCHAR(40) NOT NULL DEFAULT 'Gözlemci',
    score INTEGER NOT NULL CHECK (score >= 0),
    rounds_completed INTEGER NOT NULL DEFAULT 1,
    summary_note VARCHAR(180),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_game_scores_leaderboard
    ON game_scores (game_id, score DESC, created_at DESC);

-- Topluluk tahmin ortalamasını gerçek IPCC AR6 değeriyle kıyaslayan özet görünüm
CREATE OR REPLACE VIEW v_community_prediction_stats AS
SELECT
    region_code,
    metric_key,
    warming_level,
    COUNT(*)::INTEGER AS sample_count,
    ROUND(AVG(predicted_value), 1) AS avg_predicted,
    ROUND(AVG(actual_value), 1) AS ipcc_actual,
    ROUND(AVG(abs_error), 1) AS avg_abs_error
FROM climate_predictions
GROUP BY region_code, metric_key, warming_level;
