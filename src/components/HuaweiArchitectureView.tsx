import { useEffect, useState } from 'react';
import {
  fetchCloudTelemetry,
  getCloudLogs,
  getHuaweiConfigStatus,
  subscribeCloudLogs,
  type CloudRequestLog,
  type CommunityPredictionStat,
  type GameScoreRecord,
} from '../services/huaweiCloudClient';

export function HuaweiArchitectureView() {
  const config = getHuaweiConfigStatus();
  const [logs, setLogs] = useState<CloudRequestLog[]>(() => getCloudLogs());
  const [stats, setStats] = useState<CommunityPredictionStat[]>([]);
  const [scores, setScores] = useState<GameScoreRecord[]>([]);
  const [pinging, setPinging] = useState(false);

  useEffect(() => {
    const unsub = subscribeCloudLogs(() => {
      setLogs([...getCloudLogs()]);
    });
    void handleRefreshTelemetry();
    return unsub;
  }, []);

  const handleRefreshTelemetry = async () => {
    setPinging(true);
    try {
      const res = await fetchCloudTelemetry();
      setStats(res.predictionStats);
      setScores(res.recentScores);
    } finally {
      setPinging(false);
    }
  };

  return (
    <section className="arch-page" aria-label="Huawei Cloud Sunucusuz Sistem Mimarisi">
      <div className="arch-header-bar">
        <div>
          <span className="section-eyebrow">BULUT ALTYAPISI · BÖLGE: {config.region.toUpperCase()} (TR-ISTANBUL)</span>
          <h1>Huawei Cloud Sunucusuz Gözlemevi Mimarisi</h1>
          <p>
            3B Dünya haritası TopoJSON katmanları, IPCC AR6 iklim veri paketleri ve saha oyunlarındaki topluluk
            tahmin istatistikleri Huawei Cloud İstanbul bölgesi servisleri üzerinde çalışacak biçimde kurgulanmıştır.
          </p>
        </div>
        <button
          type="button"
          className="action-btn"
          onClick={handleRefreshTelemetry}
          disabled={pinging}
        >
          {pinging ? 'Sorgulanıyor...' : 'APIG / RDS Telemetrisini Sorgula'}
        </button>
      </div>

      {/* Mimari Akış Şeması */}
      <div className="arch-diagram-grid">
        <article className="arch-node">
          <div className="arch-node-top">
            <span className="arch-step">01 · SUNUM & COĞRAFİ VARLIKLAR</span>
            <span className="arch-badge">OBS + CDN</span>
          </div>
          <h3>Object Storage Service & CDN</h3>
          <p>
            Statik React/Three.js istemcisi ile 177 ülkelik <code>geo/countries-110m.json</code> harita poligonları
            OBS kovasında barındırılır ve Huawei Cloud CDN önbelleğiyle düşük gecikmeli sunulur.
          </p>
          <div className="arch-meta-line">{config.obsTargetDisplay}</div>
        </article>

        <article className="arch-node">
          <div className="arch-node-top">
            <span className="arch-step">02 · GÜVENLİ API GEÇİDİ</span>
            <span className="arch-badge">API Gateway</span>
          </div>
          <h3>Huawei Cloud APIG</h3>
          <p>
            İstemciden gelen tahmin ve oyun skoru isteklerini (<code>/api/v1/predictions</code>,{' '}
            <code>/api/v1/scores</code>, <code>/api/v1/telemetry</code>) hız sınırlandırma ve CORS kurallarıyla
            yönetir.
          </p>
          <div className="arch-meta-line">{config.apigTargetDisplay}</div>
        </article>

        <article className="arch-node">
          <div className="arch-node-top">
            <span className="arch-step">03 · SUNUCUSUZ İŞ MANTIĞI</span>
            <span className="arch-badge">FunctionGraph</span>
          </div>
          <h3>Node.js Sunucusuz Fonksiyonlar</h3>
          <p>
            Olay tabanlı çalışan <code>huawei-cloud/functiongraph/index.mjs</code> işleyicisi oyuncu tahminlerinin
            IPCC AR6 medyanından sapmasını hesaplar ve VPC içindeki veritabanına yazar.
          </p>
          <div className="arch-meta-line">Runtime: Node.js 20 · Otomatik Ölçekleme</div>
        </article>

        <article className="arch-node">
          <div className="arch-node-top">
            <span className="arch-step">04 · İZOLASYON & VERİTABANI</span>
            <span className="arch-badge">VPC + RDS PostgreSQL</span>
          </div>
          <h3>RDS for PostgreSQL</h3>
          <p>
            Özel alt ağda (Private Subnet) izole çalışan ilişkisel veritabanı;{' '}
            <code>v_community_prediction_stats</code> görünümüyle toplumun kuraklık algısını gerçek bilimsel veriyle
            kıyaslar.
          </p>
          <div className="arch-meta-line">{config.rdsTargetDisplay}</div>
        </article>
      </div>

      {/* Alt İki Sütun: Canlı İstek Günlüğü + RDS Topluluk İstatistikleri */}
      <div className="arch-bottom-columns">
        <div className="arch-panel">
          <div className="arch-panel-head">
            <h2>Canlı Servis Çağrı Günlüğü (OBS / APIG / RDS)</h2>
            <span className="status-pill">
              {config.apigConfigured || config.obsConfigured ? 'Canlı Bulut Bağlantısı' : 'Hibrit Yerel Mod Aktif'}
            </span>
          </div>
          <div className="log-table-wrap">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>Saat</th>
                  <th>Servis</th>
                  <th>Uç Nokta</th>
                  <th>Süre</th>
                  <th>Detay</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5}>Henüz kayıt yok.</td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id}>
                      <td className="mono">{log.timestamp}</td>
                      <td>
                        <span className="service-chip">{log.service}</span>
                      </td>
                      <td className="mono">
                        {log.method} {log.endpoint}
                      </td>
                      <td className="mono">{log.durationMs} ms</td>
                      <td>{log.detailTr}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="arch-panel">
          <div className="arch-panel-head">
            <h2>RDS PostgreSQL · Topluluk Algısı vs IPCC AR6 (+3.0°C)</h2>
            <span className="mono-hint">{scores.length} kayıtlı oyun oturumu</span>
          </div>
          <div className="log-table-wrap">
            <table className="clean-table">
              <thead>
                <tr>
                  <th>Bölge</th>
                  <th>Gösterge</th>
                  <th>Oyuncu Ort.</th>
                  <th>IPCC AR6</th>
                  <th>Örneklem</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((row) => (
                  <tr key={`${row.regionCode}-${row.metricKey}-${row.warmingLevel}`}>
                    <td className="mono">
                      <strong>{row.regionCode}</strong>
                    </td>
                    <td>{row.metricKey === 'cdd' ? 'Ardışık Kurak Gün' : 'Toprak Nemi (%)'}</td>
                    <td className="mono">
                      {row.avgPredicted > 0 ? `+${row.avgPredicted}` : row.avgPredicted}
                    </td>
                    <td className="mono highlight-terra">
                      {row.ipccActual > 0 ? `+${row.ipccActual}` : row.ipccActual}
                    </td>
                    <td className="mono">{row.sampleCount} kişi</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
