# İklim Atlası

Dünyanın su geleceğini 3B bir küre üzerinde, herkesin anlayacağı sade bir Türkçeyle gösteren etkileşimli web uygulaması. 20 iklim modelinin verisini 1900'den 2085'e uzanan bir zaman çizelgesinde keşfedebilir, "önlem alınırsa" ve "önlem alınmazsa" arasındaki farkı ülke ülke görebilirsiniz.

**[Canlı siteyi aç →](https://iklim-atlasi-plum.vercel.app/)**

![İklim Atlası: 2050 yılı, önlem alınmazsa senaryosunda Türkiye](docs/ekran-goruntusu.png)

> **In English:** İklim Atlası ("Climate Atlas") is an interactive 3D globe showing how drought, rainfall and water stress may change by country from 1900 to 2085. It uses regional medians of 20 CMIP5 climate models from the IPCC-WG1 Atlas repository. The interface is in Turkish. Built with React, TypeScript and Three.js.

## Neler var?

### 3B Dünya Haritası

- **Yıl:** 1900, 1950, 1975, bugün, 2030, 2040, 2050 ve 2085. "Yılları Oynat" düğmesi çizelgeyi otomatik ilerletir.
- **Senaryo:** Önlem Alınırsa, Mevcut Gidişat, Önlem Alınmazsa.
- **Harita katmanı:** Kuraklık, Yağmurlar, Su Sıkıntısı.
- Bir ülkeye tıklayınca sıcaklık artışı, yağış değişimi, su durumu ve yüzyıl sonu karşılaştırması yan panelde açılır.

### Bölgeler Özeti

Dünya bölgelerini en çok kuruyandan başlayarak sıralayan tablo. Yalnızca riskli bölgeleri süzebilir, seçtiğiniz bölgeye küre üzerinde gidebilirsiniz.

### Mini Oyunlar

| Oyun | Ne yapıyorsunuz? |
|---|---|
| **Barajı Kurtar** | Sekiz kurak yıl boyunca evet/hayır kararlarıyla baraj doluluğunu ve halk desteğini dengede tutuyorsunuz. |
| **Gelecek Tahmini** | Kuraklıkla ilgili rakamları kaydırıcıyla tahmin edip rapor verisiyle karşılaştırıyorsunuz. |
| **Ülkeyi Bul** | İpucu verilen ülkeyi küreyi çevirerek buluyorsunuz. |

## Kurulum

Güncel bir Node.js sürümü yeterli; ortam değişkeni veya bulut hesabı gerekmez.

```bash
git clone https://github.com/2f7fjrk4sw-prog/kuraklik-atlasi.git
cd kuraklik-atlasi
npm install
npm run dev
```

| Komut | Görevi |
|---|---|
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm run build` | Tip denetimi yapar ve `dist/` klasörüne derler |
| `npm run preview` | Derlenmiş sürümü yerelde açar |
| `npm run lint` | Kodu oxlint ile denetler |
| `node scripts/build-cmip5-dataset.mjs` | İklim verisini kaynağından indirip yeniden hesaplar |

## Veri nereden geliyor?

İklim verisi, [IPCC-WG1/Atlas](https://github.com/IPCC-WG1/Atlas) deposundaki bölgesel CMIP5 serilerinden [`scripts/build-cmip5-dataset.mjs`](scripts/build-cmip5-dataset.mjs) ile üretilir:

1. 20 küresel iklim modelinin kara üzerindeki yağış ve sıcaklık serileri indirilir.
2. Her dönem 1986–2005 ortalamasıyla karşılaştırılır.
3. Yağış değişimi, sıcaklık farkı ve su dengesi için 20 modelin medyanı alınır; kaç modelin kuraklaşmada hemfikir olduğu sayılır.

Arayüzdeki senaryolar bilimsel karşılıklarıyla şöyle eşleşir:

| Arayüzde | Emisyon senaryosu | Akdeniz kuşağında 2085 yağışı | Akdeniz kuşağında 2085 sıcaklığı |
|---|---|---|---|
| Önlem Alınırsa | RCP 2.6 | −%0,2 | +1,2 °C |
| Mevcut Gidişat | RCP 4.5 | −%6,4 | +2,2 °C |
| Önlem Alınmazsa | RCP 8.5 | −%16,9 | +4,0 °C |

"2085" değerleri 2071–2100 ortalamasıdır; farklar 1986–2005 dönemine göredir.

### Bilinmesi gerekenler

- **Değerler bölgeseldir.** Her ülke, içinde bulunduğu iklim bölgesinin değerini alır; aynı bölgedeki ülkelerin yağış ve sıcaklık değişimi aynı görünür.
- **Geçmiş yıllar da model hesabıdır**, istasyon ölçümü değildir.
- **Kuraklık ve su sıkıntısı göstergeleri basitleştirilmiştir.** Kuraklık, yağış değişimini sıcaklığa bağlı buharlaşma tahminiyle; su sıkıntısı ise yaklaşık başlangıç değerlerini talep artışı çarpanlarıyla birleştirir. Resmî IPCC veya BM göstergeleri değildir.
- **Haber kartları sabit bir listedir**, canlı akış değildir.
- **Skor tablosu ve "Diğer Oyuncular" ortalaması**, sunucu bağlı değilken örnek verilerle başlar. Kendi sonuçlarınız yalnızca tarayıcınızda saklanır.

Bu proje bilgilendirme ve eğitim amaçlıdır; planlama veya risk değerlendirmesi için özgün kaynaklara başvurun.

## Teknik yapı

**React 19**, **TypeScript**, **Vite**, 3B küre için **Three.js**, harita verisi için **d3-geo** ve **TopoJSON**. Tasarım, Massimo Vignelli'nin Unigrid sisteminden esinlenen İsviçre stilini izler.

```text
src/
  components/      Küre, ülke paneli, bölge tablosu, haber kartı
  components/games Üç mini oyun
  data/            Üretilmiş iklim verisi, bölge ve ülke bilgileri, metinler
  services/        Sunucu bağlantısı ve yerel yedek
  utils/           Renk ölçekleri ve harita yardımcıları
scripts/           Veri derleme betiği
public/obs-bucket/ Harita ve iklim verisi (JSON)
huawei-cloud/      İsteğe bağlı sunucu tarafı
```

### İsteğe bağlı sunucu tarafı

Depoda skorları ve tahminleri ortak bir veritabanında toplamak için Huawei Cloud için tasarlanmış bir arka uç da bulunur. **Bu arka uç henüz devrede değildir** ve uygulama onsuz da çalışır. Bağlamak için [`.env.example`](.env.example) dosyasını `.env` olarak kopyalayıp adresleri doldurun; ayrıntılar [HUAWEI_CLOUD_MIMARI.md](HUAWEI_CLOUD_MIMARI.md) dosyasında.

## Kaynaklar

- **İklim verisi:** IPCC-WG1/Atlas, CMIP5 bölgesel veri seti, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bu projede dönem ortalamaları ve model medyanları hesaplanarak işlenmiştir.
  Iturbide, M., Fernández, J., Gutiérrez, J.M. ve ark. (2022). *Implementation of FAIR principles in the IPCC: the WGI AR6 Atlas repository.* Scientific Data 9, 629. [doi.org/10.1038/s41597-022-01739-y](https://doi.org/10.1038/s41597-022-01739-y)
- **Ülke sınırları:** [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth, 1:110m)
- **Kuraklık tahminleri:** UNCCD [*Drought in Numbers*](https://www.unccd.int/resources/publications/drought-numbers), UN-Water ve UNICEF yayınları

CMIP5 verisini üreten iklim modelleme gruplarına ve Dünya İklim Araştırma Programı'na (WCRP) teşekkürler.

## Lisans

Bu projenin kodu [MIT Lisansı](LICENSE) ile sunulur. Lisans üçüncü taraf verileri kapsamaz: iklim verisi CC BY 4.0 koşullarına tabidir ve kullanırken IPCC-WG1/Atlas kaynağının belirtilmesi gerekir.
