import { useEffect, useState } from 'react';
import {
  fetchCloudTelemetry,
  getCloudLogs,
  getHuaweiConfigStatus,
  subscribeCloudLogs,
  type CloudRequestLog,
  type CommunityPredictionStat,
} from '../services/huaweiCloudClient';

export function HuaweiArchitectureView() {
  const config = getHuaweiConfigStatus();
  const [logs, setLogs] = useState<CloudRequestLog[]>(() => getCloudLogs());
  const [stats, setStats] = useState<CommunityPredictionStat[]>([]);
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
    } finally {
      setPinging(false);
    }
  };

  return (
    <main className="unigrid-arch-page" aria-label="Huawei Cloud Sistem Mimarisi">
      <div className="arch-top-row">
        <div>
          <div className="unigrid-heavy-rule" />
          <h1>Sistem Mimarisi — Huawei Cloud ({config.region})</h1>
          <p>
            Harita sınır verileri, iklim senaryoları ve oyunlarda kaydedilen kullanıcı tahminleri Huawei Cloud
            İstanbul bölgesi servisleriyle çalışacak biçimde yapılandırılmıştır.
          </p>
        </div>
        <button
          type="button"
          className="swiss-btn swiss-btn-solid"
          onClick={handleRefreshTelemetry}
          disabled={pinging}
        >
          {pinging ? 'Yükleniyor...' : 'Veritabanını Yenile'}
        </button>
      </div>

      {/* 4 Sütunlu Vignelli Unigrid Servis Tablosu */}
      <div className="unigrid-four-cols">
        <article className="unigrid-col-block">
          <div className="col-thick-bar" />
          <h2>OBS + CDN</h2>
          <p className="col-role">Harita ve Statik Dosyalar</p>
          <p>
            3B Dünya küresinin 177 ülkelik sınır verisi (<code>countries-110m.json</code>) ve ön yüz dosyaları
            Object Storage Service üzerinde tutulur, CDN ile hızlı sunulur.
          </p>
          <div className="col-endpoint">{config.obsTargetDisplay}</div>
        </article>

        <article className="unigrid-col-block">
          <div className="col-thick-bar" />
          <h2>API Gateway</h2>
          <p className="col-role">Güvenli İstek Kapısı</p>
          <p>
            Oyunlardan gönderilen kuraklık tahminlerini ve skor kayıtlarını tek bir REST adresi üzerinden karşılayıp
            sunucusuz fonksiyonlara iletir.
          </p>
          <div className="col-endpoint">{config.apigTargetDisplay}</div>
        </article>

        <article className="unigrid-col-block">
          <div className="col-thick-bar" />
          <h2>FunctionGraph</h2>
          <p className="col-role">Sunucusuz Hesaplama</p>
          <p>
            Sürekli açık sunucu tutmadan yalnızca oyun oynandığında çalışır; kullanıcı tahmininin gerçek IPCC
            verisinden farkını hesaplar.
          </p>
          <div className="col-endpoint">huawei-cloud/functiongraph/index.mjs</div>
        </article>

        <article className="unigrid-col-block">
          <div className="col-thick-bar" />
          <h2>RDS PostgreSQL</h2>
          <p className="col-role">VPC İçi Veritabanı</p>
          <p>
            Oyuncu skorlarını ve bölge bazlı tahmin ortalamalarını özel ağ (VPC) içinde saklayarak topluluk algısını
            gerçek iklim verisiyle kıyaslar.
          </p>
          <div className="col-endpoint">{config.rdsTargetDisplay}</div>
        </article>
      </div>

      {/* Alt İki Tablo */}
      <div className="unigrid-two-cols">
        <section className="unigrid-table-block">
          <div className="col-thick-bar" />
          <h2>Topluluk Tahmini ve Gerçek IPCC Verisi (+3.0°C)</h2>
          <table className="unigrid-table">
            <thead>
              <tr>
                <th>Bölge</th>
                <th>Gösterge</th>
                <th>Oyuncu Ort.</th>
                <th>IPCC Gerçek</th>
                <th>Katılım</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((row) => (
                <tr key={`${row.regionCode}-${row.metricKey}`}>
                  <td>
                    <strong>{row.regionCode}</strong>
                  </td>
                  <td>{row.metricKey === 'cdd' ? 'Kurak Gün Artışı' : 'Toprak Nemi (%)'}</td>
                  <td className="num-col">
                    {row.avgPredicted > 0 ? `+${row.avgPredicted}` : row.avgPredicted}
                  </td>
                  <td className="num-col text-red">
                    <strong>{row.ipccActual > 0 ? `+${row.ipccActual}` : row.ipccActual}</strong>
                  </td>
                  <td className="num-col">{row.sampleCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="unigrid-table-block">
          <div className="col-thick-bar" />
          <h2>Son Servis Çağrıları</h2>
          <table className="unigrid-table">
            <thead>
              <tr>
                <th>Saat</th>
                <th>Servis</th>
                <th>İşlem</th>
                <th>Süre</th>
              </tr>
            </thead>
            <tbody>
              {logs.slice(0, 8).map((log) => (
                <tr key={log.id}>
                  <td className="num-col">{log.timestamp}</td>
                  <td>
                    <strong>{log.service}</strong>
                  </td>
                  <td>{log.detailTr}</td>
                  <td className="num-col">{log.durationMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}
