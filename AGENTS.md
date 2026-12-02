# SaasBridge — Agent & Geliştirici Rehberi

## Hızlı Başlangıç

```bash
nvm use 22        # Node 22 ZORUNLU (Supabase JS v2 Node 22+ ister)

# Backend
cd backend
npm install
npm run dev        # http://localhost:3001

# Frontend (ayrı terminal)
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Ortam Değişkenleri

### backend/.env
```
SUPABASE_URL=https://cswmlidryenwiwjuxuox.supabase.co
SUPABASE_ANON_KEY=sb_publishable_XqyiEkEibT9nT8U9TyXJfg_cpoc2m-h

SCRAPEDO_TOKEN=12c03eb893814ef2a013939ade8d7d10617631409bc

WIRO_API_KEY=v245nwzfwkkc99cvug4k3nni1hpivgzk
WIRO_API_SECRET=cb726c762264ce4583f453c9a35060c3b46ef2b5008949ae4f168011a711abb3
WIRO_BASE_URL=https://llm.wiro.ai
WIRO_MODEL=deepseek/v4-1-flash

FAL_KEY=fal_sk_3ccf9f9c59264515b200b08d5ef11429:11788d17912725908b42eef4b99ffc28

PORT=3001
FRONTEND_URL=http://localhost:5173
```

### frontend/.env
```
VITE_API_URL=http://localhost:3001
```

## Supabase Kurulum

Schema zaten uygulandı. Sıfırdan kurulum:
```bash
# supabase/migrations/20261202000000_initial_schema.sql dosyasını çalıştır
supabase login
supabase link --project-ref cswmlidryenwiwjuxuox
supabase db push
```
**NOT:** `gen_random_uuid()` kullan, `uuid_generate_v4()` Supabase'de çalışmaz.

## API Endpoint'leri

| Endpoint | Method | Açıklama |
|----------|--------|----------|
| `/api/health` | GET | Sağlık kontrolü |
| `/api/analyze` | POST | Yeni analiz başlat (`{query, queryType}`) |
| `/api/analyze/:id` | GET | Analiz durumu/sonucu (polling) |
| `/api/analyze` | GET | Son 20 analiz listesi |
| `/api/video/status/:id` | GET | fal.ai video durumu |
| `/api/marketplace/ikas-products?q=...` | GET | dolceev ikas'ta ürün ara |
| `/api/marketplace/push-to-ikas` | POST | AI görseli ikas ürününe yükle (`{analysisId, productId, currentImages}`) |

## Kritik API Notları

### Scrape.do
```js
// super=true ZORUNLU — olmadan HB/TY 502 döner (ROTATION_FAILED)
params: { token, url, render: 'true', geoCode: 'TR', super: 'true' }
```

### Wiro AI
```js
// llm.wiro.ai — api.wiro.ai ÇALIŞMAZ
// Auth: Bearer KEY:SECRET (iki parça birleşik)
// Model: deepseek/v4-1-flash (json_object format destekler)
POST https://llm.wiro.ai/v1/chat/completions
Authorization: Bearer v245nwzfwkkc99cvug4k3nni1hpivgzk:cb726c762264ce4583f453c9a35060c3b46ef2b5008949ae4f168011a711abb3
```

### ikas (dolceev.myikas.com)
```js
// OAuth2: POST https://dolceev.myikas.com/api/admin/oauth/token
//         body: { grant_type: 'client_credentials', client_id, client_secret }
//         → access_token (Bearer, in-memory cache)
// GraphQL: https://dolceev.myikas.com/api/admin/graphql
// Env: IKAS_CLIENT_ID, IKAS_CLIENT_SECRET, IKAS_STORE_URL=https://dolceev.myikas.com
// Dosya: backend/src/integrations/ikas.js
// Akış: getAccessToken() → searchIkasProducts() → uploadImageFromUrl() → addImageToProduct()
```

### fal.ai
```js
// SDK result wrapper: result.data.images[0].url (not result.images[0].url)
// Video model: stable-video-diffusion (hızlı ~30-60s, WAN 2-3dk'yı geçti)
// Image model: fal-ai/flux/schnell
fal.config({ credentials: process.env.FAL_KEY });
```

## Sponsor API Akışı (Demo için kritik)

```
1. URL submit → backend/src/routes/analyze.js → processAnalysis()
2. scrapeProductPage()     → Scrape.do (kaynak sayfa, super=true)   ← Scrape.do #1
3. startVideoGeneration()  → fal.ai queue submit (hemen, beklemeden) ← fal.ai
4. scrapeCompetitorPages() → Scrape.do (2 rakip arama sayfası)       ← Scrape.do #2+
5. analyzeWithWiro()       → llm.wiro.ai (ham HTML → full JSON)      ← Wiro
6. generateProductImage()  → fal.ai flux/schnell                     ← fal.ai
```

## Wiro JSON Çıktı Yapısı

Wiro şu alanları döndürür — frontend'in beklediği JSONB şeması:
```json
{
  "product": { "name", "currentPrice", "originalPrice", "stockStatus", "rating", "reviewCount" },
  "sellScore": 0-100,
  "sellRecommendation": "sat|satma|dikkatli_ol",
  "scoreBreakdown": { "competition": {score,label,note}, "profitMargin", "demand" },
  "priceRange": { "min", "max", "sourcePrice", "position": "low|mid|high" },
  "competitors": [{ "marketplace", "name", "price", "url" }],
  "customerInsights": {
    "topPraises": [{ "feature", "sourceUrl" }],
    "topComplaints": [{ "issue", "sourceUrl" }],
    "frequentQuestions": [{ "question", "answer" }]
  },
  "salesContent": { "optimizedTitle", "shortDescription", "topFeatures", "faqAnswer", "pricingAdvice", "competitorAdvantage" },
  "imagePrompt": "English prompt for fal.ai"
}
```

## Frontend Dashboard Bileşenleri

| Bileşen | Veri kaynağı | Açıklama |
|---------|-------------|---------|
| `ScoreCard` | `sell_score`, `score_breakdown` | Trafik ışığı + 3 eksen bar |
| `ProductInfo` | `current_price`, `stock_status`, `rating` | Ürün özeti |
| `PazarKarti` | `ai_analysis.priceRange`, `competitor_data` | Fiyat aralığı bar + marketplace fiyatları |
| `CompetitorTable` | `competitor_data` | Rakip fiyat tablosu |
| `CustomerSignals` | `customer_signals` | topPraises/topComplaints + kaynak linkleri + FAQ |
| `ContentSection` | `generated_content` | Satış kiti: başlık, açıklama, özellikler, FAQ cevap |
| `VideoSection` | `generated_image_url`, video polling | fal.ai görsel + video |

## Demo Hazırlık Checklist

- [ ] Backend: `nvm use 22 && node src/index.js`
- [ ] Frontend: `nvm use 22 && npm run dev`
- [ ] Test: Stanley Termos HB URL → analiz başlat → ~2-3dk'da tamamlanmalı
- [ ] Fiyat çekildi mi? (`current_price` null olmamalı)
- [ ] Video job başladı mı? (`fal_video_request_id` loglanıyor mu?)
- [ ] Competitor 2 adet geldi mi? (`Got 2 competitor page(s)`)
- [ ] AI görsel üretildi mi? (`generated_image_url` var mı?)
- [ ] PDF export çalışıyor mu? (MarketplaceAction popup KALDIRILDI)

## Vercel Deploy

```bash
vercel login
# Her env değişkeni için:
vercel env add SUPABASE_URL
vercel env add SUPABASE_ANON_KEY
vercel env add SCRAPEDO_TOKEN
vercel env add WIRO_API_KEY
vercel env add WIRO_API_SECRET
vercel env add WIRO_BASE_URL
vercel env add WIRO_MODEL
vercel env add FAL_KEY
vercel deploy --prod
```
