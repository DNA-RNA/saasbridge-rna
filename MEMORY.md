# SaasBridge — Proje Memory

> Bu dosya repodaki tüm geliştiricilerin (Rana + ekip) ortak belleğidir.
> Her oturumda önce bu dosyayı oku, sonra çalış. Değişiklik yapınca güncelle.

## Proje Özeti

**SaasBridge** — Bir ürün linki alan, o ürünün webdeki fiyat/stok/müşteri sinyallerini **canlı** toplayıp satışa hazır içerik üreten AI ajan platformu.

Hedef kullanıcı: Pazaryerinde (Trendyol, HB, Amazon TR, N11, Pazarama) aktif mağazası olan ya da açmak isteyen satıcılar.

---

## Tech Stack

| Katman | Teknoloji |
|--------|-----------|
| Backend | Node.js 22 + Express (ESM) |
| DB | Supabase (PostgreSQL) |
| Frontend | React + Vite + Tailwind CSS |
| Deploy | Vercel (monorepo) |
| Agent | Wiro AI (llm.wiro.ai) |
| Scraping | Scrape.do |
| Görsel/Video | fal.ai |

---

## Sponsor API Rolleri (ZORUNLU — Demo'da hepsi aktif olmalı)

### 🤖 Wiro AI
- **Rol:** Ham HTML alır, TÜM veriyi çıkarır + pazar analizi + satış içeriği üretir. Cheerio YOK.
- **Endpoint:** `POST https://llm.wiro.ai/v1/chat/completions` (OpenAI-uyumlu)
- **Auth:** `Bearer KEY:SECRET` (key:secret birleşik format)
- **Model:** `deepseek/v4-1-flash` (`response_format: { type: 'json_object' }`)
- **Env:** `WIRO_API_KEY`, `WIRO_API_SECRET`, `WIRO_BASE_URL=https://llm.wiro.ai`, `WIRO_MODEL=deepseek/v4-1-flash`
- **Dosya:** `backend/src/agents/wiro.js`
- **ÖNEMLİ:** `api.wiro.ai` değil `llm.wiro.ai` — fark önemli!

### 🕷 Scrape.do
- **Rol:** En az 2 kaynaktan canlı HTML çekimi. Parse etme — ham HTML Wiro'ya gidiyor.
- **Endpoint:** `GET https://api.scrape.do/`
- **Params:** `token`, `url`, `render=true`, `geoCode=TR`, **`super=true`** (ZORUNLU — HB/TY bloklar)
- **Env:** `SCRAPEDO_TOKEN`
- **Dosya:** `backend/src/scrapers/scrapedo.js`
- **ÖNEMLİ:** `super=true` olmadan HB ve TY 502 döner!

### 🎨 fal.ai
- **Rol:** AI ürün görseli (`flux/schnell`) + tanıtım videosu (`stable-video-diffusion`)
- **SDK:** `@fal-ai/client` v1.11 — sonuç `result.data.images[0].url` şeklinde (`.data` wrapper)
- **Env:** `FAL_KEY=key_id:key_secret`
- **Dosya:** `backend/src/generators/fal.js`
- **Video model:** `fal-ai/stable-video-diffusion` (SVD) — WAN'dan çok daha hızlı (~30-60s)
- **ÖNEMLİ:** Video job hemen başlatılmalı (og:image alındıktan sonra, Wiro'dan önce)

---

## Ana Akış

```
Kullanıcı input (link)
  → Backend /api/analyze (async)
    1. Scrape.do: kaynak sayfa HTML + og:image (super=true)
    2. fal.ai: startVideoGeneration() — hemen başlat, beklemeden devam
    3. Scrape.do: 2 rakip marketplace arama sayfası HTML
    4. Wiro AI: ham HTML'leri ver → JSON çıktı (fiyat/stok/analiz/içerik/imagePrompt)
    5. Supabase: ara durum kaydet (status: generating)
    6. fal.ai: generateProductImage() — Wiro'nun imagePrompt'uyla
    7. Supabase: final kaydet (status: completed)
  → Frontend: her 2sn polling → dashboard canlı güncelle
```

---

## Dizin Yapısı

```
saasbridge/
├── MEMORY.md                    ← Bu dosya (her geliştiricinin Claude'u okur)
├── AGENTS.md                    ← Teknik kurulum + API detayları
├── backend/
│   ├── src/
│   │   ├── routes/analyze.js    ← Ana akış (processAnalysis fonksiyonu)
│   │   ├── agents/wiro.js       ← Wiro entegrasyonu + preparePageText()
│   │   ├── scrapers/scrapedo.js ← Scrape.do (super=true, detectMarketplace)
│   │   ├── generators/fal.js    ← fal.ai image + video
│   │   └── supabase/client.js   ← DB client
│   ├── .env                     ← Tüm key'ler (repoda var, dikkatli ol)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx         ← URL input + geçmiş analizler
│   │   │   └── Analysis.jsx     ← Polling dashboard
│   │   ├── components/Dashboard/
│   │   │   ├── ScoreCard.jsx    ← Satış skoru + 3 eksen breakdown
│   │   │   ├── ProductInfo.jsx  ← Fiyat, stok, puan
│   │   │   ├── PazarKarti.jsx   ← Fiyat aralığı bar + tüm marketplace fiyatları
│   │   │   ├── CompetitorTable.jsx ← Rakip fiyat tablosu
│   │   │   ├── CustomerSignals.jsx ← topPraises/topComplaints/frequentQuestions + kaynak linkleri
│   │   │   ├── ContentSection.jsx  ← Satış kiti (başlık/açıklama/özellikler/FAQ)
│   │   │   └── VideoSection.jsx    ← fal.ai görsel + video
│   │   └── lib/
│   │       ├── api.js           ← Backend API çağrıları
│   │       └── pdf.js           ← html2canvas + jsPDF export
│   └── .env                     ← VITE_API_URL=http://localhost:3001
├── supabase/
│   └── migrations/              ← DB migration dosyaları
└── vercel.json                  ← Monorepo deploy config
```

---

## Supabase Tablosu: `analyses`

Ana sütunlar:
- `id` (uuid), `status` (pending→scraping→analyzing→generating→completed|error)
- `query`, `query_type`, `source_url`, `source_marketplace`
- `product_name`, `product_image`, `generated_image_url`, `fal_video_request_id`
- `current_price`, `original_price`, `discount_percent`, `stock_status`
- `rating`, `review_count`, `sales_count`, `favorite_count`
- `sell_score`, `sell_recommendation`, `score_breakdown` (JSONB)
- `competitor_data` (JSONB array)
- `ai_analysis` (JSONB: `{marketPosition, priceRange: {min,max,sourcePrice,position}, sourceUrls}`)
- `customer_signals` (JSONB: `{topPraises: [{feature, sourceUrl}], topComplaints: [{issue, sourceUrl}], frequentQuestions: [{question, answer}]}`)
- `generated_content` (JSONB: `{optimizedTitle, shortDescription, keyFeatures, faqAnswer, pricingAdvice, competitorAdvantage}`)

Schema: `backend/supabase-schema.sql`  
**NOT:** `gen_random_uuid()` kullan, `uuid_generate_v4()` ÇALIŞMAZ.

---

## Desteklenen Marketplaceler

`detectMarketplace()` ve renk haritası şunları tanır:
`trendyol`, `hepsiburada`, `amazon`, `n11`, `pazarama`, `pttavm`, `mediamarkt`, `toyzz`, `petlebi`, `arzum`, `kitapyurdu`, `decathlon`, `vatan`

Rakip arama hedefleri: trendyol, hepsiburada, amazon, n11, pazarama (kaynak hariç 2 tanesi alınır)

---

## Demo Kriterleri (Hackathon — BTM Istanbul, 2 Aralık 2026)

- Sahnede rastgele ürün linkleri test edilir
- 3 dakika süre — video üretimini **hemen** başlat (og:image gelince)
- Canlı progress göster: pending→scraping→analyzing→generating→completed
- Kayıtlı/mock data yasak — her şey fresh scrape

### Test Ürünleri (öncelikli)
1. Stanley Classic Termos 1L — Hepsiburada ✅ TEST EDİLDİ, ÇALIŞIYOR
2. Philips Airfryer XXL HD9270/70 — Trendyol ✅ TEST EDİLDİ
3. Apple AirPods Pro 2 — Hepsiburada
4. La Roche-Posay SPF50+ — Trendyol
5. LEGO Classic 10698 — Toyzz Shop
6. Logitech MX Master 3S — Amazon.com.tr
7. Arzum Okka Minio — arzum.com.tr
8. Royal Canin Sterilised 37 2kg — Petlebi
9. Sony DualSense PS5 — MediaMarkt

---

## ikas Entegrasyonu (dolceev.myikas.com)

Analiz tamamlandıktan sonra dashboard'da "Mağazana Gönder" bölümü çıkar.

**ikas akışı:**
1. Kullanıcı "ikas Mağazam var" seçer → dolceev.myikas.com
2. `GET /api/marketplace/ikas-products?q=...` → ürün arar (GraphQL `listProduct`)
3. Ürün seçtikten sonra "Görseli Ekle" butonuna basar
4. `POST /api/marketplace/push-to-ikas` → fal.ai görselini ikas CDN'e yükler (`createUploadUrl` mutation + PUT) → `saveProduct` mutation ile ürüne ekler

**Gerekli env değişkeni:** `IKAS_API_TOKEN` (dolceev admin → Settings → Developers → API Keys)

**Dosyalar:**
- `backend/src/integrations/ikas.js` — GraphQL client, upload, saveProduct
- `backend/src/routes/marketplace.js` — `/ikas-products` ve `/push-to-ikas` endpoint'leri
- `frontend/src/components/Dashboard/MarketplaceAction.jsx` — platform seçimi, ürün arama, push UI

---

## Bilinen Sorunlar & Çözümleri

| Sorun | Çözüm |
|-------|-------|
| Scrape.do 502 on HB/TY | `super=true` param ekle |
| Fiyat null | Ham HTML'de `"price":"VALUE"` regex ile tüm HTML taranıyor (3000 char limit yoktu) |
| fal image null | SDK result `result.data.images[0].url` — `.data` wrapper var |
| Video 2-3 dk | WAN model → SVD (`stable-video-diffusion`) geçildi, ~30-60s |
| Competitor 1 | `super=true` ile artık 2 competitor çekiliyor |
| Wiro price=null | `preparePageText()` raw HTML üzerinde price regex çalıştırıyor |

---

## Son Güncelleme: 2026-12-02 (Rana + Claude)
