# Etiket Dedektifleri (Web)

Bu sürüm Netlify/Vercel/GitHub Pages gibi ortamlara yüklenebilir.
- Galeriden **ve** kameradan fotoğraf seçme (çoklu)
- Fotoğraftan (OCR) besin değerlerini yakalama denemesi
- Barkod girerek/okuyarak OpenFoodFacts üzerinden ürün değerlerini çekme
- Şeker/yağ/doymuş yağ/tuz için **trafik ışığı** uyarısı (100 g/ml 기준)

## Kurulum
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

> Not: OCR sonuçları fotoğraf kalitesine göre değişir. En iyi sonuç için etiket yakın, net, ışığı iyi fotoğraf.


## Telefon notu
Fotoğraf ekleme kısmında **Kameradan Çek** ve **Galeriden Seç** olmak üzere iki ayrı buton vardır.


## Telefon (PWA)
Siteyi telefonda açıp tarayıcı menüsünden **Ana ekrana ekle** diyerek uygulama gibi kullanabilirsin.
