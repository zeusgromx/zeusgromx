<picture>
  <source media="(max-width: 600px)" srcset="assets/hero-mobile.svg">
  <img src="assets/hero.svg" width="100%" alt="Mustafa Işık. Son 12 aydaki GitHub katkılarım, her günü bir blok olan izometrik bir şehir olarak çizildi.">
</picture>

2009'dan beri internetteyim. Web siteleri, SEO araçları ve yapay zekâyla kod yazanların hatasını yakalayan denetim paketleri geliştiriyorum. Alanya'dayım.

Yukarıdaki şehir gerçek veri: her blok bir gün, yüksekliği o günün katkısı. [Küçük bir betik](scripts/render.mjs) onu her sabah yeniden çiziyor.

## Tarayıcıda dene

<picture>
  <source media="(max-width: 600px)" srcset="assets/climb-mobile.svg">
  <img src="assets/climb.svg" width="100%" alt="Son 14 günün katkıları. Turuncu bir küp günleri tek tek geziyor, bastığı gün o günkü katkı kadar yükseliyor.">
</picture>

Turuncu küp son 14 günümü geziyor. Bastığı gün, o gün yaptığım katkı kadar yükseliyor.

**[Break Your Own App](https://zeusgromx.github.io/break-your-own-app/)**<br>
Formun "Kaydedildi" diyor, sunucu 500 dönüyor. Bu araç o yalanı yayından önce yakalar.

**[Anti AI Design](https://zeusgromx.github.io/anti-ai-design/)**<br>
Bir sayfanın neden sıradan göründüğünü açıklar, düzeltir ve sonucu tarayıcıda kontrol eder.

**[RepoBul](https://zeusgromx.github.io/repobul/)**<br>
GitHub'daki açık kaynak projeleri Türkçe açıklamalarıyla bulur.

**[turkey-holidays](https://zeusgromx.github.io/turkey-holidays/)**<br>
Resmî tatilleri, arefeleri ve iş günlerini hesaplar. Dinî bayram tarihleri 2035'e kadar hazır.

## Dağınık adresi düzene sokmak

[turkish-address-parser](https://github.com/zeusgromx/turkish-address-parser), kullanıcının tek kutuya yazdığı adresi alanlarına ayırır. Bağımlılığı yok.

```ts
parse("ATATÜRK MH. CUMHURIYET CD NO:5 D:3 34710 KADIKÖY/ISTANBUL");

// mahalle:   "Atatürk Mahallesi"
// cadde:     "Cumhuriyet Caddesi"
// kapiNo:    "5"
// daire:     "3"
// postaKodu: "34710"
// ilce:      "Kadıköy"
// il:        "İstanbul"
```

## Kod denetimi, tek kurulumla

```
/plugin marketplace add zeusgromx/audit-skills
```

[audit-skills](https://github.com/zeusgromx/audit-skills) içindeki paketler sorunu bulur, onayınla düzeltir ve düzeltmeyi test eder. Aşağıdakiler kendi demo sitelerindeki Lighthouse puanları.

<picture>
  <source media="(max-width: 600px)" srcset="assets/results-mobile.svg">
  <img src="assets/results.svg" width="100%" alt="Performans 71 puandan 99 puana, erişilebilirlik 32 puandan 100 puana çıktı.">
</picture>

[Güvenlik](https://github.com/zeusgromx/security-25) · [Hız](https://github.com/zeusgromx/web-vitals-audit) · [Erişilebilirlik](https://github.com/zeusgromx/a11y-audit) · [KVKK](https://github.com/zeusgromx/kvkk-audit)

Ayrı kurulan bir paket daha var: [SEO denetimi](https://github.com/zeusgromx/seo-audit).

## Bana ulaş

[mustafaisik.com.tr](https://www.mustafaisik.com.tr) · [YouTube](https://www.youtube.com/@zeusgromx) · [Instagram](https://instagram.com/zeusgromx)

<sub>I build web apps, SEO tools and audit skills for AI coding agents. Most of my repositories have English docs.</sub>
