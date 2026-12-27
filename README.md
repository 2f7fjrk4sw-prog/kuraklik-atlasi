# Kuraklık Atlası

IPCC AR6 (CMIP6) bölgesel kuraklık projeksiyonlarını ve WRI Aqueduct su stresi verilerini etkileşimli 3B Dünya küresi ve üç mini oyun üzerinden sunan web uygulaması. Tasarım dili Massimo Vignelli'nin **Unigrid (Swiss / International Typographic Style)** sistemini temel alır.

## İçerik

1. **3B Küre ve İklim Haritası:** 177 ülke üzerinde *Toprak Nemi Değişimi*, *Kesintisiz Kurak Gün Artışı (CDD)* ve *Su Stresi* katmanlarını `Bugün`, `+1.5°C`, `+2.0°C`, `+3.0°C` ve `+4.0°C` ısınma seviyelerinde karşılaştırma.
2. **Mini Oyunlar:**
   - **Barajı Kurtar:** 8 kurak yıl boyunca şebeke kayıp-kaçak, kaçak kuyu ve sulama kararlarıyla baraj doluluğu ile halk memnuniyetini dengede tutma oyunu.
   - **İklim Dedektifi (+3.0°C Sınavı):** Bölgesel kuraklık şiddetini tahmin edip gerçek IPCC AR6 verisi ve diğer oyuncuların ortalamasıyla kıyaslama oyunu.
   - **Küre Üzerinde Bul:** Kuraklık ipucu verilen ülkeyi 3B Dünya küresini çevirip tıklayarak bulma oyunu.
3. **Huawei Cloud (`tr-west-1` İstanbul) Sunucusuz Mimari:**
   - `huawei-cloud/obs/upload-obs-assets.mjs` — Dünya TopoJSON harita verisini Huawei Cloud OBS kovasına yükleme betiği.
   - `huawei-cloud/apig/apig-openapi.yaml` — Huawei Cloud API Gateway (APIG) OpenAPI şeması.
   - `huawei-cloud/functiongraph/index.mjs` — Node.js 20 FunctionGraph sunucusuz API işleyicisi.
   - `huawei-cloud/rds/schema.sql` — VPC içi RDS for PostgreSQL tablo ve topluluk ortalaması görünümü (`v_community_prediction_stats`).

## Geliştirme

```bash
npm install
npm run dev
```

Canlı Huawei Cloud servislerine bağlamak için `.env.example` dosyasını `.env` olarak kopyalayıp `VITE_HUAWEI_OBS_BASE_URL` ve `VITE_HUAWEI_APIG_BASE_URL` adreslerini tanımlamanız yeterlidir; boş bırakıldığında uygulama otomatik olarak yerel hibrit yedek modunda çalışır.
