# Kuraklık Atlası — Kullanılan Huawei Cloud Hizmetleri ve Mimari Özeti

Bu doküman, **Kuraklık Atlası** projesinin arka planında kullanılan **Huawei Cloud (`TR-Istanbul / tr-west-1`)** servislerini, her bir servisin görevini ve projedeki karşılık gelen kod dosyalarını özetler. Son kullanıcı arayüzünde bulut altyapısı teknik detayları gösterilmez; tüm bağlantı katmanı arka planda çalışır.

---

## 1. Kullanılan Huawei Cloud Hizmetleri

| # | Huawei Cloud Hizmeti | Kategori | Projedeki Görevi | İlgili Kod / Yapılandırma Dosyası |
|---|---|---|---|---|
| 1 | **Object Storage Service (OBS)** | Depolama | 3B Dünya küresinde çizilen 177 ülkelik TopoJSON sınır verisinin (`geo/countries-110m.json`), `IPCC-WG1/Atlas` deposundan derlenen 20 modelli CMIP5 iklim veri setinin (`climate/cmip5-ipcc-atlas.json`) ve statik ön yüz derlemesinin (`dist/`) barındırılması. | `huawei-cloud/obs/upload-obs-assets.mjs`<br>`public/obs-bucket/geo/countries-110m.json`<br>`public/obs-bucket/climate/cmip5-ipcc-atlas.json` |
| 2 | **Content Delivery Network (CDN)** | Ağ & Dağıtım | OBS üzerindeki coğrafi harita dosyalarının ve web istemcisinin düşük gecikmeyle önbelleklenerek kullanıcılara sunulması. | `.env.example` (`VITE_HUAWEI_CDN_BASE_URL`) |
| 3 | **API Gateway (APIG)** | Uygulama & API | İstemciden gelen kuraklık tahmini (`POST /predictions`), mini oyun skoru (`POST /scores`) ve topluluk istatistiği (`GET /telemetry`) isteklerini hız sınırı ve CORS kurallarıyla karşılayıp sunucusuz fonksiyonlara yönlendirmesi. | `huawei-cloud/apig/apig-openapi.yaml` |
| 4 | **FunctionGraph** | Bilgi İşlem (Serverless) | Sürekli açık sunucu maliyeti olmadan yalnızca oyun oynandığında tetiklenen Node.js 20 sunucusuz iş mantığı; kullanıcı tahminlerinin IPCC AR6 verisinden sapmasını hesaplar ve veritabanı okuma/yazma işlemlerini yürütür. | `huawei-cloud/functiongraph/index.mjs` |
| 5 | **RDS for PostgreSQL** | Veritabanı | Mini oyun skorlarını (`game_scores`) ve İklim Dedektifi oyunundaki bölge bazlı kullanıcı tahminlerini (`climate_predictions`) saklayan yönetilen ilişkisel veritabanı. `v_community_prediction_stats` görünümüyle oyuncu ortalamasını üretir. | `huawei-cloud/rds/schema.sql` |
| 6 | **Virtual Private Cloud (VPC)** | Ağ & Güvenlik | `RDS for PostgreSQL` veritabanını genel internet erişimine kapatarak özel alt ağda (Private Subnet) izole eder; yalnızca `FunctionGraph` VPC bağlantısı üzerinden erişime izin verir. | `huawei-cloud/functiongraph/index.mjs` (VPC Pool bağlantısı) |

---

## 2. Veri ve İstek Akışı

```text
[Kullanıcı Tarayıcısı (React + Three.js 3B Küre)]
       │
       ├─── 1. Harita & Statik Dosyalar (GET) ────────► [Huawei Cloud CDN] ──► [OBS Bucket (tr-west-1)]
       │                                                                        └─ geo/countries-110m.json
       │
       └─── 2. Oyun Tahminleri & Skorlar (REST API) ──► [API Gateway (APIG)]
                                                               │
                                                               ▼
                                                        [FunctionGraph (Node.js 20)]
                                                               │  (VPC Özel Ağ Bağlantısı)
                                                               ▼
                                                        [RDS for PostgreSQL]
                                                          ├─ climate_predictions
                                                          ├─ game_scores
                                                          └─ v_community_prediction_stats
```

---

## 3. İstemci Hibrit Çalışma Modu (`src/services/huaweiCloudClient.ts`)

Proje hem yerel geliştirme ortamında hem de canlı Huawei Cloud üzerinde kod değişikliği gerektirmeden çalışacak biçimde yazılmıştır:

- `.env` dosyasında `VITE_HUAWEI_OBS_BASE_URL` ve `VITE_HUAWEI_APIG_BASE_URL` tanımlandığında istemci doğrudan canlı **Huawei Cloud TR-Istanbul (`tr-west-1`)** uç noktalarına bağlanır.
- Bu değişkenler boş bırakıldığında istemci aynı API sözleşmesini yerel OBS yansıması (`/obs-bucket/geo/countries-110m.json`) ve yerel veritabanı yedek katmanı üzerinden kesintisiz çalıştırır.

---

## 4. Canlı Ortama Dağıtım (Deployment) Özeti

1. **OBS:** `tr-west-1` bölgesinde bir OBS kovası açılır ve `node huawei-cloud/obs/upload-obs-assets.mjs` komutuyla harita verisi yüklenir.
2. **VPC & RDS:** `tr-west-1` VPC özel alt ağında PostgreSQL 15 örneği oluşturulup `huawei-cloud/rds/schema.sql` çalıştırılır.
3. **FunctionGraph:** `huawei-cloud/functiongraph/index.mjs` dosyası Node.js 20 fonksiyonu olarak yüklenir; ortam değişkenlerine `RDS_HOST`, `RDS_DB`, `RDS_USER`, `RDS_PASSWORD` tanımlanır.
4. **API Gateway:** `huawei-cloud/apig/apig-openapi.yaml` şeması APIG üzerine aktarılıp FunctionGraph fonksiyonuna bağlanır ve oluşan URL `.env` içindeki `VITE_HUAWEI_APIG_BASE_URL` alanına yazılır.
