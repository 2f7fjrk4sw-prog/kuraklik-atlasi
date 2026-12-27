export interface ClimateNewsItem {
  id: string;
  locationTag: string;
  titleTr: string;
  summaryTr: string;
  sourceName: string;
  sourceUrl: string;
}

export const CLIMATE_NEWS_FEED: ClimateNewsItem[] = [
  {
    id: 'konya-obruk',
    locationTag: 'Türkiye',
    titleTr: 'Konya Havzası’nda yeraltı suyu çekilmesiyle obruk sayısı 600’ü aştı',
    summaryTr:
      'Azalan yağışlar ve derin kuyulardan yapılan aşırı tarımsal sulama nedeniyle yeraltı su seviyesi her yıl geriliyor.',
    sourceName: 'Meteoroloji Kuraklık İzleme',
    sourceUrl: 'https://www.mgm.gov.tr/veridegerlendirme/kuraklik-analizi.aspx',
  },
  {
    id: 'copernicus-rekor',
    locationTag: 'Küresel',
    titleTr: 'Küresel ortalama sıcaklık sanayi öncesi dönemin 1,5°C üzerine çıktı',
    summaryTr:
      'Avrupa İklim Servisi ölçümlerine göre gezegen, modern kayıt tarihinin en sıcak döneminden geçiyor ve buharlaşma hızı artıyor.',
    sourceName: 'Copernicus İklim Servisi',
    sourceUrl: 'https://climate.copernicus.eu/',
  },
  {
    id: 'amazon-nehir',
    locationTag: 'Güney Amerika',
    titleTr: 'Amazon Nehri kollarında tarihi kuraklık: Su seviyesi rekor düzeye indi',
    summaryTr:
      'Üst üste yaşanan kurak mevsimler nedeniyle yüzlerce nehir yerleşiminde tekne ulaşımı durdu ve içme suyu sıkıntısı başladı.',
    sourceName: 'NASA Earth Observatory',
    sourceUrl: 'https://earthobservatory.nasa.gov/',
  },
  {
    id: 'ispanya-baraj',
    locationTag: 'Akdeniz',
    titleTr: 'İspanya’da üç yıllık yağış açığı barajları kritik sınıra indirdi',
    summaryTr:
      'Katalonya ve Endülüs bölgelerinde baraj doluluklarının düşmesiyle tarımsal sulama ve kentsel su kullanımına kısıtlama getirildi.',
    sourceName: 'Avrupa Kuraklık Gözlemevi',
    sourceUrl: 'https://edo.jrc.ec.europa.eu/',
  },
  {
    id: 'panama-kanali',
    locationTag: 'Orta Amerika',
    titleTr: 'Kuraklık küresel ticareti de vurdu: Panama Kanalı’nda gemi geçişleri kısıtlandı',
    summaryTr:
      'Tatlı su gölüyle çalışan kanalı besleyen yağmurların azalması, dünya deniz taşımacılığında haftalar süren kuyruklara yol açtı.',
    sourceName: 'Dünya Meteoroloji Örgütü',
    sourceUrl: 'https://wmo.int/',
  },
  {
    id: 'turkiye-su-siniri',
    locationTag: 'Türkiye',
    titleTr: 'Türkiye’de kişi başına düşen yıllık kullanılabilir su 1.300 m³ sınırında',
    summaryTr:
      'Nüfus artışı ve düzensizleşen kış yağışları nedeniyle Türkiye su zengini değil, su stresi yaşayan ülkeler arasında yer alıyor.',
    sourceName: 'DSİ Su Kaynakları',
    sourceUrl: 'https://www.dsi.gov.tr/',
  },
  {
    id: 'bm-kuraklik-suresi',
    locationTag: 'Küresel',
    titleTr: '2000 yılından bu yana dünyadaki kuraklıkların sayısı ve süresi %29 arttı',
    summaryTr:
      'Birleşmiş Milletler verilerine göre bugün 2,3 milyar insan su sıkıntısı çekiyor; 2050’de nüfusun dörtte üçü risk altında.',
    sourceName: 'Birleşmiş Milletler (UNCCD)',
    sourceUrl: 'https://www.unccd.int/resources/publications/drought-numbers',
  },
  {
    id: 'gida-zeytin-tahil',
    locationTag: 'Gıda & Tarım',
    titleTr: 'Akdeniz’deki kurak hasat sezonları zeytinyağı ve tahıl rekoltesini düşürdü',
    summaryTr:
      'Güney Avrupa ve Kuzey Afrika’da kavurucu bahar sıcakları tarım ürünlerinde verim kaybına ve küresel gıda fiyatlarında artışa neden oldu.',
    sourceName: 'BM Gıda ve Tarım Örgütü',
    sourceUrl: 'https://www.fao.org/climate-change/en',
  },
  {
    id: 'buzul-kaybi',
    locationTag: 'Dağ Havzaları',
    titleTr: 'Yaz aylarında nehirleri besleyen dağ buzulları tarihin en hızlı erimesini yaşıyor',
    summaryTr:
      'Alpler, Andlar ve Asya dağlarındaki kar ve buz örtüsünün küçülmesi, yaz ortasında tarım ovalarına inen tatlı suyu azaltıyor.',
    sourceName: 'WMO İklim Durumu Raporu',
    sourceUrl: 'https://wmo.int/resources/publications',
  },
  {
    id: 'wri-25-ulke',
    locationTag: 'Orta Doğu & Asya',
    titleTr: 'Dünya nüfusunun dörtte biri aşırı yüksek su stresi çeken 25 ülkede yaşıyor',
    summaryTr:
      'Bu ülkeler her yıl yenilenebilir tatlı su kaynaklarının %80’inden fazlasını kullanıyor; kısa bir kuraklık bile kesintiye yol açıyor.',
    sourceName: 'WRI Aqueduct Su Atlası',
    sourceUrl: 'https://www.wri.org/aqueduct',
  },
];
