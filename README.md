# TENJIKU SOLUTION | Smart Home

**Akıllı yaşam, yeniden tanımlandı. — Smart Living. Redefined.**

TENJIKU SOLUTION, farklı teknoloji alanlarında faaliyet gösterebilecek şekilde kurgulanmış bir çatı
teknoloji markasıdır. Bu proje, markanın akıllı ev hattı **Smart Home** için hazırlanmış, iki dilli
(Türkçe varsayılan, İngilizce) bir üniversite final projesi web sitesidir.

> Marka kurgusaldır. Cihazlar konsept tasarımdır; kontrol paneli tarayıcıda çalışan bir simülasyondur
> ve iletişim formu hiçbir sunucuya mesaj göndermez. Sitede gerçek müşteri, fiyat, puan veya adres
> bilgisi yoktur.

**Canlı site:** [https://tenjikusolution.com](https://tenjikusolution.com) (İngilizce: [https://tenjikusolution.com/en](https://tenjikusolution.com/en))

**Kaynak kod:** [github.com/izana030/tenjiku-solution](https://github.com/izana030/tenjiku-solution)

---

## Öne çıkanlar

- **İnteraktif 3D lüks villa** (Three.js / React Three Fiber): beton, ahşap, cam ve metal malzemeli,
  havuzlu ve bahçeli prosedürel model; gerçek ay ışığı gölgeleri ve dış aydınlatma. Ev / Gece / Kapalı
  modları sahnenin ışıklarını değiştirir. Fare ve dokunmayla döndürülür.
- **Gerçekçi görseller:** 12 ürün, 4 özellik iç mekânı ve kuş bakışı kat planı; projenin kendi 3D
  sahnelerinden render edilip WebP'ye dönüştürüldü (`render-lab/`).
- **Kontrol paneli:** gerçekçi kat planında odalara dokunarak ışık, parlaklık, termostat, cihazlar ve
  ev modları; kilit, alarm, perde, hava temizleyici, masa prizi ve ısıtma/soğutma etkileri planda anında
  görünür. Durum `localStorage` ile saklanır; panel gerçek cihazlara bağlı değildir.
- **Etkileşimli termostat:** ana sayfadaki kadran sürüklenebilir, tıklanabilir ve klavyeyle kontrol edilir.
- **Akıllı cihazlar:** 12 cihaz, kategori filtreleri (URL ile paylaşılabilir), masaüstünde yapışkan detay
  paneli, mobilde odak yönetimli alt sayfa.
- **Tam TR/EN desteği:** yerelleştirilmiş URL'ler, dil değişiminde aynı sayfada kalma, tercih
  hatırlama, çevrilmiş SEO ve erişilebilirlik etiketleri, aktif dile göre `<html lang>`.
- **Erişilebilirlik:** semantik yapı, skip link, görünür odak halkası, klavye ile tam kullanım,
  `prefers-reduced-motion`, 3D sahne için metin alternatifi ve statik görsel yedek.
- **Performans ve SEO:** sayfa başına önceden üretilmiş `<head>` (başlık, açıklama, Open Graph,
  canonical, hreflang, JSON-LD), `sitemap.xml`, `robots.txt`, `llms.txt`, code splitting, WebP görseller.

## Teknolojiler

| Alan | Kullanılan |
|---|---|
| Arayüz | React 19, TypeScript 6 (strict), Vite 8 |
| Yönlendirme | React Router 8 (data router, lazy route chunks) |
| 3D | Three.js 0.188, @react-three/fiber 9, @react-three/drei 10 |
| Animasyon | Motion 15 (`motion/react`) |
| İkonlar | Lucide React |
| Stil | Saf CSS + CSS değişkenleri (tasarım token'ları), bileşen başına CSS dosyaları |
| Fontlar | Unbounded Variable, Figtree Variable, JetBrains Mono (Fontsource ile kendi sunucumuzdan) |
| Kalite | ESLint 10 (typescript-eslint, react-hooks), Playwright 1.66, Lighthouse 13 |
| Görsel üretimi | sharp (WebP/JPEG/PNG dönüştürme) |

## Kurulum ve komutlar

Gereksinim: **Node.js 22.18 veya üzeri** (prerender betiği TypeScript modülünü doğrudan içe aktarır).

```bash
npm install          # bağımlılıkları kur
npm run dev          # geliştirme sunucusu: http://localhost:5173
npm run build        # typecheck + üretim derlemesi + prerender  → dist/
npm run preview      # üretim derlemesini önizle: http://localhost:4173
npm run lint         # ESLint
npm run typecheck    # TypeScript (uygulama + araç yapılandırmaları)
```

Testler ve ölçümler (önce `npm run build`):

```bash
npx playwright install chromium   # bir kez (bu projede PLAYWRIGHT_BROWSERS_PATH=0 ile node_modules içine kuruldu)
npm run test:e2e                  # 3 genişlikte (1440/768/390) uçtan uca testler
npm run preview                   # ayrı terminalde açık kalsın
npm run lighthouse                # mobil Lighthouse → docs/lighthouse/local/
node scripts/lighthouse.mjs --desktop
npm run screenshots               # docs/screenshots/ altındaki referans görüntüler
npm run images                    # hero posteri, OG görselleri ve ikonları yeniden üretir (npm run dev açıkken)
node scripts/render-assets.mjs    # ürün, özellik ve kat planı renderlarını yeniden üretir (npm run dev açıkken)
```

Canlı site kontrolleri (yerel sunucu gerekmez):

```bash
BASE_URL=https://tenjikusolution.com npm run test:e2e        # aynı Playwright testleri canlı sitede
node scripts/check-live.mjs                                    # durum kodları, SEO etiketleri, iç bağlantılar → docs/live-check.txt
node scripts/lighthouse.mjs https://tenjikusolution.com        # canlı mobil Lighthouse → docs/lighthouse/live/
node scripts/lighthouse.mjs https://tenjikusolution.com --desktop
PLAYWRIGHT_BROWSERS_PATH=0 node scripts/lighthouse-report.mjs  # HTML raporlar ve puan ekran görüntüleri
node scripts/screenshots.mjs https://tenjikusolution.com       # referans ekran görüntüleri canlı siteden
```

## Sayfa yapısı

| Sayfa | Türkçe URL | İngilizce URL |
|---|---|---|
| Ana Sayfa | `/` | `/en` |
| Akıllı Cihazlar | `/cihazlar` | `/en/devices` |
| Kontrol Paneli | `/kontrol-paneli` | `/en/dashboard` |
| İletişim | `/iletisim` | `/en/contact` |
| 404 | tanımsız her yol | `/en/...` altındaki tanımsız yollar |

Cihazlar sayfası `?category=lighting|climate|energy|sensors` ve `?device=<id>` parametrelerini destekler.

**404 sayfasını test etmek için:** `/test404` adresini açın (ör. [https://tenjikusolution.com/test404](https://tenjikusolution.com/test404)
veya yerelde `http://localhost:5173/test404`; İngilizce için `/en/test404`). Sitede tanımlı olmayan her adres aynı özel 404 sayfasını gösterir.
Üretimde statik sunucu `404.html` dosyasını 404 durum koduyla döndürür.

## Proje klasörü

```
src/
  components/     Header, Footer, Navigation, LanguageSwitcher, Button, Card, FormField,
                  DeviceCard, DeviceArt, StatusPill, Switch, FloorPlan, EnergyChart, Reveal, Logo
  pages/          Home, Devices, Dashboard, Contact, NotFound (+ alt bileşenler)
  three/          HouseScene (Canvas, ışıklar, gölgeler, kamera), Villa (prosedürel model), textures (canvas dokuları)
  i18n/           routes.ts (yerelleştirilmiş URL'ler), strings.ts (TR/EN metinler), seo.ts
  state/          dashboardStore.ts (simülasyon durumu, localStorage)
  data/           devices.ts, home.ts (kat planı ve örnek enerji verisi)
  styles/         tokens.css, base.css, layout.css, controls.css
render-lab/       yalnızca geliştirme: ürün, iç mekân ve kat planı render sahneleri (üretime girmez)
scripts/          prerender, görsel ve render üretimi, ekran görüntüsü, Lighthouse, canlı site kontrolü
tests/            Playwright testleri
docs/             DESIGN-GUIDE.md, FINAL-CHECKLIST.md, screenshots/, lighthouse/ (live, local), live-check.txt
public/           favicon, ikonlar, manifest, images/ (WebP), og/ (paylaşım görselleri), _headers
```

## Yayına alma (statik barındırma)

Site Cloudflare Pages'te yayında ve GitHub deposuna bağlı: `main` dalına yapılan her push otomatik
olarak derlenip `https://tenjikusolution.com` adresine dağıtılır.


`npm run build` çıktısı (`dist/`) tamamen statiktir. Her rota `cihazlar.html` gibi ayrı bir dosya
olarak üretilir; Cloudflare Pages ve Netlify bu dosyaları yönlendirme olmadan temiz URL'de sunar.
Tanımsız yollar için `404.html` 404 durum koduyla döner.

**Cloudflare Pages:** Build command `npm run build` · Output directory `dist` · Node sürümü
`.node-version` dosyasından (24) okunur. `public/_headers` önbellek ve güvenlik başlıklarını ayarlar.

**Netlify / Vercel / GitHub Pages:** aynı build komutu ve `dist` klasörü yeterlidir.

Alan adı `src/i18n/seo.ts` içindeki `SITE_URL` değişkenindedir (`https://tenjikusolution.com`);
canonical, hreflang, Open Graph, Twitter Cards, JSON-LD, sitemap, robots ve llms.txt bu değerden üretilir.

## Kullanılan yapay zekâ araçları ve skills

| Araç / skill | Ne için kullanıldı |
|---|---|
| **Claude Code** (Anthropic, model: Claude Opus 5.5) | Planlama, kodlama, test yazımı, hata ayıklama, dokümantasyon |
| **Impeccable** skill (v4.10.0, Claude Code eklentisi) | Ürün bağlamı (`PRODUCT.md`), yön sözleşmesi (`.impeccable/surfaces/`), kalite tabanı kuralları (craft floor), tasarım anti-pattern dedektörü (`impeccable detect`) |
| **dataviz** skill (Claude Code yerleşik) | Enerji grafiğinin form ve işaret kuralları; renklerin `validate_palette.js` ile koyu yüzeyde kontrast doğrulaması |

Kullanılmayanlar açıkça: `frontend-design` skill'i ortamda mevcuttu ancak kullanılmadı. Görsel
üretim (image generation) aracı kullanılmadı; tüm görseller (ürünler, iç mekânlar, kat planı, villa)
projenin kendi Three.js sahnelerinden render edildi. Stok fotoğraf veya indirilmiş 3D model yoktur.
Ayrıntılar: [`docs/FINAL-CHECKLIST.md`](docs/FINAL-CHECKLIST.md).

## Lisans ve kaynaklar

Kod bu final projesi için yazılmıştır. Fontlar SIL Open Font License 1.1, Lucide ikonları ISC
lisansı altındadır. Kaynak listesi: [`docs/FINAL-CHECKLIST.md`](docs/FINAL-CHECKLIST.md#görsel-font-ve-ikon-kaynakları).
