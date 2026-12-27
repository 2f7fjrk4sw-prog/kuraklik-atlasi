# Kuraklık Atlası

`IPCC-WG1/Atlas` deposundaki **20 CMIP5 küresel iklim modelinin** (`CMIP5_pr_land` & `CMIP5_tas_land`) bölgesel medyanlarını ve **Birleşmiş Milletler (UNCCD *Drought in Numbers*, UN-Water, UNICEF, FAO)** 2030–2085 kuraklık gelecek tahmin raporlarını etkileşimli 3B Dünya küresi, bölgesel kuraklık tablosu ve üç mini oyun üzerinden sunan web uygulaması. Tasarım dili Massimo Vignelli'nin **Unigrid (Swiss / International Typographic Style)** sistemini temel alır.

## İçerik

1. **3B Gelecek Haritası:** 177 ülke üzerinde *CMIP5 Su Dengesi / Kuraklık Şiddeti*, *CMIP5 Yağış Değişimi* ve *BM Gelecek Su Stresi* katmanlarını `Bugün` → `2030` → `2040` → `2050` → `2085` zaman çizelgesi ve `RCP 2.6 / RCP 4.5 / RCP 8.5` emisyon senaryoları boyunca izleme.
2. **CMIP5 Bölgesel Kuraklık Tablosu:** `scripts/build-cmip5-dataset.mjs` ile doğrudan `IPCC-WG1/Atlas` CSV serilerinden derlenen 1986–2005 baz yağışı, sıcaklık artışı, yağış değişimi, su dengesi kaybı ve 20 model uyum oranı (`X/20 model`) tablosu.
3. **Mini Oyunlar:**
   - **Barajı Kurtar:** 8 kurak yıl boyunca şebeke kayıp-kaçak, kaçak kuyu ve sulama kararlarıyla baraj doluluğu ile halk memnuniyetini dengede tutma oyunu.
   - **İklim Dedektifi:** BM 2050 kuraklık tahminlerini ve CMIP5 bölgesel kuraklaşma oranlarını kaydırıcıyla tahmin edip resmî rapor verisi ve oyuncu ortalamasıyla kıyaslama oyunu.
   - **Küre Üzerinde Bul:** Kuraklık ipucu verilen ülkeyi 3B Dünya küresini çevirip tıklayarak bulma oyunu.

## Veri Güncelleme ve Geliştirme

```bash
# IPCC-WG1/Atlas CMIP5 CSV serilerini yeniden indirip derlemek için:
node scripts/build-cmip5-dataset.mjs

# Uygulamayı çalıştırmak için:
npm install
npm run dev
```

Arka planda kullanılan bulut servislerinin mimari özeti için `HUAWEI_CLOUD_MIMARI.md` dosyasına bakabilirsiniz.
