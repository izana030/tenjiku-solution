# TENJIKU SOLUTION | Smart Home — Tasarım Rehberi (Photoshop)

Bu rehber, yayındaki web sitesinin Photoshop'ta birebir yeniden çizilebilmesi için hazırlanmıştır.
Tüm değerler koddaki tasarım token'larından (`src/styles/tokens.css`) ve bileşen CSS dosyalarından
alınmıştır. Referans görüntüler `docs/screenshots/` klasöründedir; bunlar **web sitesinin ekran
görüntüleridir**, PSD değildir. PSD dosyası henüz hazırlanmamıştır (bkz. `FINAL-CHECKLIST.md`).

---

## 1. Tasarım fikri

**"Gece evin kendisi arayüzdür."** Ziyaretçinin ilk dokunduğu şey ışıkları yanan lüks villanın kendisidir.
Görseller fotoğraf değil, projenin kendi prosedürel 3D sahnelerinden alınmış renderlardır: ürün kataloğu,
iç mekânlar ve kuş bakışı mimari kat planı aynı gece ışığı ve malzeme dilini paylaşır.

Renklerin görevleri sabittir:

| Renk | Görev |
|---|---|
| Sıcak lamba `#FCD9A0` | Yalnızca "ışık açık" durumu (aydınlatma) |
| Mor `#7C3AED` | Kullanıcının eylemi ve seçili/aktif durum |
| Camgöbeği `#22D3EE` | Algılama, canlı veri, odak halkası |
| Gece mavisi `#080B14` / `#111827` | Zemin ve yüzeyler |

Neon ışık her yerde değil, yalnızca bir sinyal olarak kullanılır. Gradient sadece hero okunabilirlik
perdesinde (scrim), CTA panelinde ve termostat çubuğunda vardır; glassmorphism yalnızca kaydırınca
katılaşan header'da (14 px blur) kullanılır.

## 2. Renkler (tam HEX)

### Zeminler ve yüzeyler
| Token | HEX | Kullanım |
|---|---|---|
| `--color-bg` | `#080B14` | Sayfa zemini (brief'teki ana arka plan) |
| `--color-bg-deep` | `#05070D` | Footer zemini |
| `--color-surface` | `#111827` | Kart, panel, form yüzeyi (brief'teki ikincil yüzey) |
| `--color-surface-2` | `#172033` | Hover yüzeyi |
| `--color-surface-3` | `#1E293B` | Basılı durum, slider ve çubuk izleri |
| 3D sahne zemini | `#070A13` | Canvas arka planı ve sis |

### Çizgiler
| Token | HEX | Kullanım |
|---|---|---|
| `--color-line` | `#1F2A3D` | 1 px ayırıcı, kart kenarı |
| `--color-line-strong` | `#2E3B54` | Kontrol kenarları (buton, input, chip) |
| `--color-plan` | `#3B4A66` | Kat planı iç duvarları, hover kenarı |
| Plan dış duvar | `#8794AB` | Kat planı dış duvarı (4 px) |

### Metin
| Token | HEX | Kontrast (`#080B14` üzerinde) | Kullanım |
|---|---|---|---|
| `--color-text` | `#F1F5F9` | 17.9:1 | Ana metin, başlıklar |
| `--color-text-muted` | `#A3B0C2` | 8.9:1 | Gövde metni, açıklamalar |
| `--color-text-subtle` | `#8190A5` | 6.1:1 (`#111827` üzerinde 5.5:1) | Etiketler, küçük notlar |

### Marka
| Token | HEX | Not |
|---|---|---|
| `--color-violet` | `#7C3AED` | Birincil buton dolgusu (beyaz metin 5.7:1) |
| `--color-violet-hover` | `#8B4CF6` | Buton hover |
| `--color-violet-press` | `#6D28D9` | Buton basılı |
| `--color-violet-text` | `#B79CFF` | Koyu zeminde mor metin (8.6:1). `#7C3AED` zeminde yalnızca 3.45:1 verdiği için küçük metinde açık ton kullanılır |
| `--color-violet-soft` | `#2A1857` | Seçili chip / radyo dolgusu |
| `--color-cyan` | `#22D3EE` | Canlı veri, odak halkası, aktif nav çizgisi |
| `--color-cyan-soft` | `#0B3340` | Tablo vurgusu |
| `--color-lamp` | `#FCD9A0` | Işık açık |
| Grafik barı | `#3A8FA6` | Enerji grafiği saat barları (yüzeyde 4.8:1) |

### Durum
| Token | HEX |
|---|---|
| `--color-success` | `#4ADE80` |
| `--color-warning` | `#FBBF24` |
| `--color-danger` | `#F87171` |
| `--color-danger-soft` | `#3B1418` (hata özeti zemini) |
| Isıtma / soğutma hava akışı | `#FB923C` / `#60A5FA` (yalnızca kontrol paneli planında) |

## 3. Tipografi

| Rol | Font | Kaynak | Ağırlık |
|---|---|---|---|
| Display ve başlıklar | **Unbounded Variable** | Google Fonts / Fontsource (`@fontsource-variable/unbounded`), OFL 1.1 | 300 / 400 (başlık), 600 (logo) |
| Gövde ve arayüz | **Figtree Variable** | Google Fonts / Fontsource (`@fontsource-variable/figtree`), OFL 1.1 | 400, 500, 600, 700 |
| Ölçüm/veri (yalnızca sayılar) | **JetBrains Mono** | Fontsource (`@fontsource/jetbrains-mono`), OFL 1.1 | 400 |

Photoshop için fontları Google Fonts'tan indirin: fonts.google.com/specimen/Unbounded,
fonts.google.com/specimen/Figtree, fonts.google.com/specimen/JetBrains+Mono.

### Ölçek (px / satır aralığı)

| Token | 390 mobil | 768 tablet | 1440 masaüstü | Satır aralığı | Harf aralığı |
|---|---|---|---|---|---|
| Display (hero h1) | 40 | 56 | 76 | 1.08 | −3% (−30 PS tracking) |
| H1 (sayfa başlığı) | 34 | 44 | 56 | 1.18 | −2% |
| H2 | 28 | 34 | 42 | 1.18 | −2% |
| H3 | 20 | 22 | 24 | 1.18 | −2% |
| Lead | 18 | 19 | 20 | 1.6 | 0 |
| Body | 16 | 16 | 16 | 1.6 | 0 |
| Small | 14 | 14 | 14 | 1.35–1.6 | 0 |
| Micro / etiket | 12 | 12 | 12 | 1.35 | +8% (büyük harf etiketlerde) |

Başlıklar Unbounded 400, hero h1 Unbounded 400; logo "TENJIKU" 600 + "SOLUTION" 300, 15 px, +6%.
Metin bloklarının ölçüsü en fazla 44–60 karakterdir (`max-width: 44ch–60ch`).

## 4. Grid ve ölçüler

| Kırılım | Genişlik | Kenar boşluğu | İçerik | Kolon | Kolon genişliği | Gutter |
|---|---|---|---|---|---|---|
| Masaüstü | **1440** | 60 | 1320 | 12 | 88 | 24 |
| Tablet | 768 | 40 | 688 | 8 | 72 | 16 |
| Mobil | **390** | 20 | 350 | 4 | 75.5 | 16 |

- Container en fazla 1320 px + iki kenar boşluğu; daha geniş ekranlarda ortalanır.
- Photoshop: *View → Guides → New Guide Layout* — 1440 artboard için Columns 12, Width 88,
  Gutter 24, Margin left/right 60. 390 artboard için Columns 4, Gutter 16, Margin 20.
- Kırılımlar: 768 (tablet), 992 (masaüstü navigasyon + tam ekran hero), 1200 (12 kolon).
- Header yüksekliği: 64 (mobil), 72 (tablet), 80 (masaüstü).
- Bölüm aralığı: 96 (mobil/tablet), 128 (masaüstü).

## 5. Boşluk, köşe, gölge

**Boşluk ölçeği (4 px tabanlı):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128

**Köşe yarıçapı:** 4 (xs) · 8 (input) · 12 (hata özeti, görsel çerçevesi, kat planı) · 20 (kart, panel) · 999 (buton, chip, pill)

**Kenarlık:** her yerde 1 px; kat planı dış duvarı 4 px.

**Gölgeler** (Photoshop *Drop Shadow*, Blend Normal):
| Token | Değer | PS karşılığı |
|---|---|---|
| shadow-1 | 0 1 2 rgba(0,0,0,.45) + 0 6 16 −8 rgba(0,0,0,.6) | Distance 6, Size 16, Spread 0, Opacity 60% |
| shadow-2 | 0 2 4 rgba(0,0,0,.4) + 0 24 48 −20 rgba(0,0,0,.75) | Distance 24, Size 48, Opacity 75% |
| shadow-violet | 0 8 24 −10 rgba(124,58,237,.7) | Renk #7C3AED, Distance 8, Size 24, Opacity 70% |
| Odak halkası | 2 px #080B14 + 4 px #22D3EE | Stroke Outside 2 px #080B14, ardından 2 px #22D3EE |

**Hareket:** easing `cubic-bezier(0.16, 1, 0.3, 1)`; süreler 160 / 240 / 420 / 700 ms.

## 6. Bileşenler

### Header
- Logo işareti 32×32 (yuvarlatılmış kare r 13/64, zemin `#0C1120`, kenar `#2E3B54`; çatı çizgisi `#B79CFF`,
  gövde `#F1F5F9`, sensör noktası `#22D3EE`). Kaynak: `public/favicon.svg`.
- Navigasyon linkleri: 15 px Figtree 500, 44 px yükseklik, yatay padding 16, pill. Aktif: metin `#F1F5F9`,
  altta 18×2 px camgöbeği çizgi (alttan 4 px).
- Dil anahtarı: pill kapsayıcı (1 px `#2E3B54`, iç boşluk 2), seçenekler 44×44, 14 px 600.
  Aktif seçenek zemin `#F1F5F9`, metin `#080B14`.
- Kaydırınca: zemin `rgba(8,11,20,.78)` + 14 px blur, alt kenar 1 px `#1F2A3D`.
- Mobil: hamburger 44×44 daire; iki çizgi (18 ve 12 px) açılınca 45°/−45° X olur.

### Butonlar (pill)
| Boyut | Yükseklik | Yatay padding | Font |
|---|---|---|---|
| md | 44 | 24 | 16 / 600 |
| lg | 52 | 32 | 17 / 600 |

| Durum | Primary | Secondary | Ghost |
|---|---|---|---|
| Normal | Dolgu `#7C3AED`, metin `#FFFFFF` | Dolgu `rgba(8,11,20,.55)`, kenar `#2E3B54`, metin `#F1F5F9` | Metin `#A3B0C2` |
| Hover | `#8B4CF6` + shadow-violet, ikon 3 px sağa | Dolgu `#172033`, kenar `#3B4A66` | Metin `#F1F5F9`, dolgu `#111827` |
| Active | `#6D28D9`, 1 px aşağı | Dolgu `#1E293B` | — |
| Focus | Odak halkası (2 px zemin + 2 px `#22D3EE`) | aynı | aynı |
| Disabled | Dolgu `#111827`, kenar `#1F2A3D`, metin `#8190A5`, gölge yok | aynı | aynı |

İkon: Lucide, 18 px, çizgi 2 px, etiketle arası 8 px.

### Form elemanları
- Etiket: 14 px Figtree 600 `#F1F5F9`; zorunlu yıldızı `#B79CFF`.
- Input/Select: 48 px yükseklik, padding 16, r 8, zemin `#080B14`, kenar 1 px `#2E3B54`.
  Hover kenar `#3B4A66`. Focus kenar `#22D3EE` + 3 px `rgba(34,211,238,.22)` halka.
  Hata: kenar `#F87171`, zemin `#120A0E`, altında 16 px uyarı ikonu + 14 px `#F87171` mesaj.
  Disabled: zemin `#111827`, metin `#8190A5`.
- Textarea: en az 152 px yükseklik, padding 12/16. Sağ üstte sayaç (12 px).
- Hata özeti: zemin `#3B1418`, kenar `#7F2A32`, r 12; başlık 16/700 `#FECACA`; madde linkleri 14 px.
- Başarı paneli: kenar `#1F6B45`, 32 px yeşil onay ikonu, H2 başlık, özet listesi.
- Ad soyad + E-posta: masaüstünde iki eşit sütun (gutter 24), her alan aynı satır geometrisi:
  etiket satırı (min 24 px) → 48 px kutu → mesaj. Yardımcı metin yok; hata metni kutunun altında
  açılır ve iki kutunun üst hizasını bozmaz.
- Gönder satırı: "Mesajı gönder" (primary lg) + yanında 14 px `#8190A5` not
  "Bu form mesajları bir sunucuya iletmez."

### Kart / panel / DeviceCard
- Panel: zemin `#111827`, kenar `#1F2A3D`, r 20, padding 24 (mobil) / 32 (≥768).
- DeviceCard: üstte 4:3 ürün görseli (`public/images/devices/<id>.webp`, 800×600, ortak lacivert stüdyo
  fonu `#1A2140` → `#0C1226`, yumuşak zemin gölgesi); altta padding 24: kategori 12 px 600 büyük harf `#8190A5`, ad Unbounded 18, özet 14 `#A3B0C2`, durum.
  Hover: 3 px yukarı, kenar `#2E3B54`, shadow-2. Seçili: kenar `#7C3AED`, zemin `#140F29`, mor halka.
- Durum göstergesi: 8 px nokta + kelime + detay. Etkin `#4ADE80`, Beklemede içi boş halka `#8190A5`, Uyarı `#FBBF24`.
- Kart hover (yalnızca fare/trackpad, hareket azaltma kapalıyken): görsel `scale(1.06) translateY(-4px)
  rotateX(3deg)`, parlaklık +%7, 900 px perspektif, üzerinden geçen yumuşak beyaz parıltı (%10); 700 ms
  ease-out. Klavye odağında da aynı. Dokunmatik ekranlarda hover efekti yok.
- Detay paneli ve mobil alt sayfa kartla aynı ürün görselini 4:3 olarak üstte gösterir; görsel yüklendikten
  sonra yavaş 3D döner tabla başlar: 36 karelik sprite (`public/images/devices/spin/<id>.webp`, 6 × 6,
  560×420 kare, −22° … +22°), sinüs eğrisiyle 11 sn'de bir gidiş-dönüş, komşu kareler arası çapraz geçiş.
  Panel ekran dışındayken durur; hareket azaltma tercihinde yalnızca statik görsel gösterilir.
  Photoshop'ta statik görseli (orta kare ile aynı poz) kullanın.

### Kat planı (ana sayfa CTA, kontrol paneli, 404)
- Oran 400:260 (`public/images/plan/plan-base.webp` ve `plan-lit.webp`, 1600×1040), r 12.
- Katmanlar: gece taban render → her oda için aydınlık render'ın o odaya kırpılmış kopyası
  (opaklık: kapalı 0, açık 0,30 + parlaklık × 0,70) → cihaz efektleri → oda etiketleri.
- Oda etiketi: pill, zemin `rgba(8,11,20,.72)` (ışık açıkken `rgba(40,28,12,.78)`), 12 px / 600
  (masaüstü 13 px, mobil 11 px), sol alt köşeden 6 birim içeride.
- Kontrol paneli efektleri: alarm = ev çevresi 2 px `#B79CFF` iç çizgi + mor kalkan rozeti; kilit =
  kapıda mor sürgü + 26 px rozet (açıkken amber); perde = salon penceresinde iki kumaş panel
  (açık %7, kapalı %50,5); hava temizleyici = genişleyen camgöbeği halkalar; masa prizi = masada
  sıcak ışık halesi; termostat = menfezlerde turuncu (ısıtma) / mavi (soğutma) dalga çizgileri.
- 404: altı oda (banyo dahil) normal görünür. Plan alanı 510 × 260 birime genişler (zemin `#050714`);
  evin sağ dış duvarının yanında (x 410–498, y 48–176) 2 px kesik `#B79CFF` çerçeveli, %8 mor dolgulu
  hayali oda ve ortasında Unbounded "?" (24–48 px); yatak odası duvarından ona uzanan kesik çizgili eşik.
  Oda etiketleri aktif dildedir.

### Termostat kadranı (ana sayfa)
- Görsel: `climate.webp` kare kırpılmış; kadran termostatın cam yüzüne oturur (görsel genişliğinin %41'i,
  merkezde). İz 7 px `rgba(255,255,255,.12)`, dolgu 7 px `#B79CFF` + mor parlama, 240° yay (sol alttan
  sağ alta), 13 tik, düğme 18 px beyaz. Değer Unbounded, kadran genişliğinin %22'si.
- Altında: eksi / ipucu metni / artı (52 px daire butonlar).

### Kontroller
- Switch: iz 46×26 pill, düğme 18 px; kapalı iz `#1E293B`, açık iz mor `#7C3AED` / lamba `#B9863D` / camgöbeği `#0E7490`.
- Segment (hero modu): pill, iç boşluk 3, seçenekler 44 px; seçili dolgu `#7C3AED`.
- Filtre chip: 44 px, padding 16, pill; seçili zemin `#2A1857`, kenar `#7C3AED`, sayı rozeti mor.
- Slider: iz 6 px (`#1E293B`), dolu kısım `#FCD9A0`, düğme 22 px beyaz + 3 px zemin rengi kenar.
- Stepper: 52 px daire, kenar `#2E3B54`.

### Footer
Zemin `#05070D`, üst kenar 1 px. 12 kolonda: marka bloğu 1–6, Sayfalar 9–12 (bağlantılar 2×2).
Dil seçimi footer'da yoktur (yalnızca header ve mobil menü). Altta ölçü çizgisi (uçlarında 9 px tik),
solda 12 px telif "© 2026 TENJIKU SOLUTION — Tüm hakları saklıdır." / "All rights reserved.", sağda "Başa dön".

## 7. Sayfaların içerik sırası

**Ana Sayfa**
1. Header (şeffaf, kaydırınca katı)
2. Hero — masaüstünde tam ekran 3D ev; sol altta (kolon 1–7) H1 "Akıllı yaşam, yeniden tanımlandı.",
   lead, "Kontrol panelini aç" (primary lg) + "Cihazları keşfet" (secondary lg); sağ altta (kolon 9–12)
   Ev/Gece/Kapalı segmenti, mod açıklaması, sürükleme ipucu. Mobilde 3D alan üstte (6:5 oran, 390 px'te
   ≈325 px), metin altında.
3. "Ev, kendi kendine düşünen bir sistem gibi çalışır." — solda başlık (1–5), sağda 2×2 adım (Algıla, Karar ver, Uygula, Yönet).
4. "Dört sistem, tek dil." — dört satır, metin 5 kolon / araç 6 kolon, sırayla yer değiştirir:
   Aydınlatma (salon renderı + parlaklık slider'ı), İklimlendirme (termostat renderı + sürüklenebilir kadran),
   Enerji (elektrik panosu renderı + örnek grafik), Güvenlik (giriş kapısı renderı + sensörler + alarm).
5. CTA paneli — "Evi şimdi siz yönetin." + kat planı.
6. Footer

**Akıllı Cihazlar:** sayfa başlığı → filtre chipleri + sayaç → 8 kolon kart ızgarası (2 sütun)
+ 4 kolon yapışkan detay paneli ("Cihaz detayı" şeridi). Mobilde tek sütun, detay alttan açılan sayfa.

**Kontrol Paneli:** sayfa başlığı + kısa not ("Panel gerçek cihazlara bağlı değildir…") → Ev modu çubuğu (+ sıfırla) → Kat planı (7) + Işıklar (5)
→ Termostat (5) + Cihazlar (7) → Enerji tüketimi (12: istatistikler 3 + grafik 9).

**İletişim:** sayfa başlığı → sol (1–4) "Ne yazabilirsiniz?", zorunlu alan notu → sağ (6–12) form:
Ad soyad + E-posta (yan yana, eşit), Konu, Mesaj, "Mesajı gönder" + sunucu notu. Durumlar: hata özeti, başarı paneli.

**404:** solda dış çizgili "404", başlık ("Aradığınız oda bulunamadı." / "The room you are looking for could not be found."
— yalnızca aktif dil), açıklama, "Ana sayfaya dön"; sağda altı odalı kat planı ve evin dışında kesik çizgili hayali oda.
Test adresi: `/test404` (İngilizce `/en/test404`).

## 8. Katman yapısı ve Layer Comps önerisi

Her artboard (Desktop 1440, Tablet 768, Mobile 390) için:

```
▸ 00 Guides (kilitli, gizli)
▸ 01 Background         (#080B14 düz renk)
▸ 02 Hero Scene         (Smart Object: hero-house-2000.webp) + Scrim (gradient maskesi)
▸ 03 Header             Logo / Nav / Language / Hamburger
▸ 04 Content            her bölüm bir grup: Hero Copy, Systems, Features/Lighting…, CTA
▸ 05 Overlays           Mobile Menu, Device Sheet, Tooltip
▸ 06 Footer
```

Adlandırma: `Bölüm / Bileşen / Durum` (ör. `Button / Primary / Hover`). Renkleri ve metin stillerini
*Libraries* paneline token adlarıyla ekleyin (ör. `color/violet`, `type/h2`).

**Layer Comps:**
| Comp | Görünür katmanlar |
|---|---|
| Home — Ev modu | Hero Scene: `01-desktop-home-fold.png` görünümü |
| Home — Gece modu | `03-desktop-home-night-mode.png` görünümü, segmentte "Gece" seçili |
| Home — Kapalı | Pencereler sönük, segmentte "Kapalı" seçili |
| Mobile — Menü açık | Overlays/Mobile Menu |
| Mobile — Cihaz detayı | Overlays/Device Sheet |
| Contact — Hatalı | Hata özeti + alan hataları |
| Contact — Başarılı | Başarı paneli |
| Buttons — Durumlar | Normal / Hover / Focus / Disabled |

## 9. 3D sahnenin sabit görünümü (Photoshop için)

Photoshop tasarımında 3D sahne yerine sabit render kullanın:

- **Dosya:** `public/images/hero-house-2000.webp` (2000×1250, villa Ev modunda, arayüz metinleri gizli) — bir
  Smart Object olarak yerleştirin, 1440×900 hero'ya *cover* ölçekleyin.
- Gece modu için referans: `docs/screenshots/03-desktop-home-night-mode.png`.
- Kamera: hedef (−1.6, 2.4, 1.6), yön (0.62, 0.34, 0.71); uzaklık en-boy oranına göre 43 (geniş) / 42 (6:5–16:10)
  / 50 (dar), FOV 30°. Masaüstünde görüntü %11 sağa kaydırılır; mobilde villa ortalanır.
- Malzemeler: brüt beton duvar, ahşap lambri üst kat, açık renk çatı döşemeleri, siyah alüminyum doğramalar,
  cam korkuluk, ahşap deck, mozaik havuz, taş zemin; gölgeler ay ışığından (`#D6DCFF`).
- Işık: iç mekân `#FFC583`, saçak spotları ve duvar yıkayıcılar `#FFD9A6`, bahçe aydınlatması `#FFE0B0`,
  havuz ve gece çevre şeridi `#22D3EE`, giriş `#8B5CF6`.
- Hero scrim: alttan yukarı `#080B14` %94 → %55 (yükseklik %28) → %0 (%55); soldan sağa %70 → %0 (%45).

## 10. Referans ekran görüntüleri

| Dosya | İçerik |
|---|---|
| `01-desktop-home-fold.png` | Masaüstü ana sayfa ilk ekran |
| `02-desktop-home-full.png` | Masaüstü ana sayfa tamamı |
| `03-desktop-home-night-mode.png` | 3D sahne Gece modunda |
| `04-desktop-devices.png`, `05-desktop-devices-filtered.png` | Akıllı cihazlar, filtre + detay |
| `06-desktop-dashboard.png` | Kontrol paneli |
| `07-desktop-contact-errors.png`, `08-desktop-contact-success.png` | İletişim durumları |
| `09-desktop-404.png`, `17-mobile-404.png` | 404 (`/test404`, `/en/test404`): tek dil, hayali oda |
| `10-desktop-home-en.png` | İngilizce ana sayfa |
| `11-mobile-home.png`, `12-mobile-menu-open.png` | Mobil ana sayfa, açık menü |
| `13-mobile-devices.png`, `14-mobile-device-detail.png` | Mobil cihazlar ve detay |
| `15-mobile-dashboard.png`, `16-mobile-contact.png` | Mobil panel ve iletişim |
| `18-tablet-home.png` | 768 tablet ana sayfa |
| `19-desktop-dashboard-night-effects.png` | Gece modu: alarm, kilit, perde, masa lambası, ısıtma akışı plan üzerinde |
| `20-desktop-home-thermostat.png` | Termostat renderı üzerinde sürüklenebilir kadran |
| `21-mobile-dashboard-plan.png` | Mobilde kat planı ve oda etiketleri |
| `22-desktop-devices-hover-detail.png` | Kart hover derinliği ve detay panelinde döner tabla |

## 11. Görsel kaynakları

Tüm raster görseller bu projenin kodundan üretildi; stok fotoğraf veya yapay zekâ görsel üretimi yoktur.

| Görsel | Kaynak sahne | Üretim |
|---|---|---|
| `public/images/devices/*.webp` | `render-lab/products.tsx` + `render-lab/kit.tsx` (stüdyo) | `scripts/render-assets.mjs` |
| `public/images/devices/spin/*.webp` | `render-lab/products.tsx` (model −22° … +22° döndürülerek) | `scripts/render-turntables.mjs` |
| `public/images/features/*.webp` | `render-lab/scenes.tsx` | `scripts/render-assets.mjs` |
| `public/images/plan/*.webp` | `render-lab/plan.tsx` | `scripts/render-assets.mjs` |
| `public/images/hero-house-*.webp`, `public/og/*.jpg` | `src/three/Villa.tsx`, sitenin sayfaları | `scripts/make-images.mjs` |
