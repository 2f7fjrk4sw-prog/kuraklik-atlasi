# Kuraklık Atlası — Model Devir ve Geliştirme Rehberi (`DEVAM_REHBERI.md`)

Herhangi bir anda sohbet bağlamı dolarsa veya farklı bir yapay zekâ modeline geçilirse, yeni modelin bu dosyayı okuması projeyi **aynı görsel çizgide, aynı sadelikte ve hiçbir veriyi bozmadan** sürdürmesi için yeterlidir.

---

## 1. Kesin Tasarım ve Dil Kuralları (Bozulmaması Gerekenler)

1. **Görsel Stil — Swiss Style (Massimo Vignelli Unigrid):**
   - Zemin saf beyaz (`#FFFFFF`), ana ayırıcılar keskin siyah (`#111111`), vurgu rengi İsviçre kırmızısı (`#D8291C`).
   - **Sıfır AI Slop:** Koyu lacivert dashboard kutuları, mor/camgöbeği geçişler, cam efekti (`backdrop-filter`), gölge (`box-shadow`), yuvarlatılmış köşeler (`border-radius: 0` kalmalı) ve durum rozetleri kesinlikle eklenmez.
   - Tek yazı tipi ailesi: `Inter` (Neo-Grotesk).
2. **Sade ve Herkesin Anlayacağı Türkçe:**
   - Kullanıcı arayüzünde `CMIP5`, `RCP 8.5`, `pr_land`, `UNCCD`, `WSAF` gibi akademik kısaltmalar **gösterilmez**.
   - Bunların yerine günlük karşılıkları kullanılır: *Önlem Alınırsa / Mevcut Gidişat / Önlem Alınmazsa*, *%17 daha az yağmur*, *Yüksek Kuraklık*, *Kritik Su Krizi*.
3. **Huawei Cloud Görünmezliği:**
   - Arayüzde hiçbir Huawei Cloud menüsü veya etiketi yer almaz.
   - Arka plan kodları (`huawei-cloud/` ve `src/services/huaweiCloudClient.ts`) aktif kalır; mimari açıklamalar yalnızca `HUAWEI_CLOUD_MIMARI.md` dosyasında tutulur.
4. **Çalışma Tarzı ve Git Kuralı:**
   - Kullanıcıya tasarım/özellik adımlarında sorarak ilerle.
   - Her doğrulanan değişiklikten sonra `npm run build` kontrolü yap ve özel GitHub deposuna (`https://github.com/2f7fjrk4sw-prog/kuraklik-atlasi.git` -> `origin main`) pushla.

---

## 2. Veri Mimarisi ve Dosya Haritası

- `scripts/build-cmip5-dataset.mjs`: `IPCC-WG1/Atlas` GitHub deposundaki `datasets-aggregated-regionally/data/CMIP5` klasöründen 20 iklim modelinin yağış (`pr_land`) ve sıcaklık (`tas_land`) CSV dosyalarını indirip 1986–2005 baz dönemine göre `2025`, `2030`, `2040`, `2050`, `2085` medyanlarını üretir.
- `src/data/cmip5AtlasGenerated.ts` & `public/obs-bucket/climate/cmip5-ipcc-atlas.json`: Betiğin ürettiği gerçek CMIP5 bölgesel veri seti.
- `src/data/unDroughtReports.ts`: Birleşmiş Milletler 2030, 2040, 2050 ve 2085 gelecek kuraklık tahmin cümleleri ve sade senaryo etiketleri.
- `src/data/ipccRegions.ts`: 177 ülkeyi IPCC bölgelerine ve ülke bazlı su stresi verilerine bağlayan katman.
- `src/components/Globe3D.tsx`: Three.js + `d3-geo` tabanlı etkileşimli 3B Dünya küresi.
- `src/components/CountryInspector.tsx`: Sağ taraftaki sade ülke özet paneli ve *Önlem Alınırsa vs Önlem Alınmazsa* karşılaştırması.
- `src/components/Cmip5DroughtTable.tsx`: *Bölgeler Özeti* sekmesindeki sadeleştirilmiş kuraklık tablosu.
- `src/components/GamesHub.tsx` & `src/components/games/*`: 3 mini oyun (*Barajı Kurtar*, *Gelecek Tahmini*, *Ülkeyi Bul*).
- `src/components/ClimateNewsPopup.tsx` & `src/data/climateNews.ts`: Sol alt köşede 16 saniyede bir güncellenen, istenirse küçültülebilen ve resmi kaynaklara yönlendiren doğrulanmış Swiss Style iklim haberleri kutusu.
