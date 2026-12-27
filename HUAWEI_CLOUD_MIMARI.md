# İklim Atlası: Huawei Cloud Mimari Tasarımı

> **Durum: Tasarlandı, henüz devrede değil.** Aşağıdaki hizmetlerin hiçbiri şu an çalışmıyor. [Canlı site](https://iklim-atlasi-plum.vercel.app/) Vercel üzerinde yayınlanıyor; oyun skorları ve tahminler yalnızca oyuncunun kendi tarayıcısında saklanıyor. Depodaki sunucu kodu gerçek bir Huawei Cloud hesabında henüz denenmedi.

Bu belge, skorları ve tahminleri ortak bir veritabanında toplamak için planlanan sunucu tarafını anlatır. Hedef bölge TR-Istanbul (`tr-west-1`).

## Planlanan hizmetler

| Hizmet | Planlanan görevi | Depodaki karşılığı |
|---|---|---|
| **Object Storage Service (OBS)** | Ülke sınırları ve iklim verisi JSON dosyalarını barındırmak | Yükleme betiği: [`upload-obs-assets.mjs`](huawei-cloud/obs/upload-obs-assets.mjs) |
| **Content Delivery Network (CDN)** | Harita verisini önbellekten, düşük gecikmeyle sunmak | Yalnızca adres ayarı: `VITE_HUAWEI_CDN_BASE_URL` |
| **API Gateway (APIG)** | Tahmin, skor ve istatistik isteklerini karşılayıp fonksiyona yönlendirmek | API tanımı: [`apig-openapi.yaml`](huawei-cloud/apig/apig-openapi.yaml) |
| **FunctionGraph** | İstekleri işleyip veritabanına yazmak ve okumak (Node.js 20) | Fonksiyon kodu: [`index.mjs`](huawei-cloud/functiongraph/index.mjs) |
| **RDS for PostgreSQL** | Skorları ve tahminleri saklamak, oyuncu ortalamasını hesaplamak | Veritabanı şeması: [`schema.sql`](huawei-cloud/rds/schema.sql) |
| **Virtual Private Cloud (VPC)** | Veritabanını internete kapalı, özel bir ağda tutmak | Yok; kurulum sırasında Huawei Cloud konsolunda ayarlanacak |

## Planlanan veri akışı

```text
[Tarayıcı]
   │
   ├── Harita verisi (GET) ──────────► [CDN] ──► [OBS]
   │
   └── Tahminler ve skorlar (REST) ──► [API Gateway]
                                            │
                                            ▼
                                      [FunctionGraph]
                                            │  VPC, özel ağ
                                            ▼
                                      [RDS for PostgreSQL]
                                        ├─ climate_predictions
                                        ├─ game_scores
                                        └─ v_community_prediction_stats
```

## Uygulama şu an nasıl çalışıyor?

Bağlantı katmanı [`src/services/huaweiCloudClient.ts`](src/services/huaweiCloudClient.ts) dosyasındadır ve `.env` ayarlarına bakar:

- **Adresler boşsa (şu anki durum):** Harita verisi sitenin kendi `/obs-bucket/` klasöründen okunur. Skorlar ve tahminler tarayıcının yerel deposunda tutulur; tablolar örnek verilerle başlar.
- **Adresler doluysa:** İstekler Huawei Cloud'a gönderilir. Yanıt alınamazsa uygulama yukarıdaki yerel yönteme döner.

## Devreye almak için gereken adımlar

1. **OBS:** `tr-west-1` bölgesinde bir kova açın. `HUAWEI_AK`, `HUAWEI_SK` ve gerekiyorsa `HUAWEI_OBS_BUCKET` ortam değişkenlerini tanımlayıp `node huawei-cloud/obs/upload-obs-assets.mjs` komutunu çalıştırın. Tarayıcının dosyaları okuyabilmesi için okuma ve CORS izinlerini ayarlayın.
2. **VPC ve RDS:** Özel alt ağda bir PostgreSQL örneği oluşturup `huawei-cloud/rds/schema.sql` dosyasını çalıştırın.
3. **FunctionGraph:** `huawei-cloud/functiongraph/index.mjs` dosyasını `pg` paketiyle birlikte yükleyin, VPC erişimini açın ve `RDS_HOST`, `RDS_DB`, `RDS_USER`, `RDS_PASSWORD` değişkenlerini tanımlayın.
4. **API Gateway:** `huawei-cloud/apig/apig-openapi.yaml` tanımını içe aktarıp fonksiyona bağlayın.
5. **Uygulama:** [`.env.example`](.env.example) dosyasını `.env` olarak kopyalayın, OBS ve API Gateway adreslerini yazın ve siteyi yeniden derleyin.
