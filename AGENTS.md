# SaasBridge — Agent & Geliştirici Rehberi

## Hızlı Başlangıç

```bash
nvm use 22        # Node 22 zorunlu

# Backend
cd backend
cp .env.example .env   # API key'leri doldur
npm install
npm run dev        # http://localhost:3001

# Frontend (ayrı terminal)
cd frontend
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

## Ortam Değişkenleri (backend/.env)

| Değişken | Kaynak | Notlar |
|----------|--------|--------|
| `SUPABASE_URL` | Supabase proje ayarları | |
| `SUPABASE_ANON_KEY` | Supabase proje ayarları | |
| `SCRAPEDO_TOKEN` | scrape.do dashboard | |
| `WIRO_API_KEY` | wiro.ai dashboard | |
| `FAL_KEY` | fal.ai dashboard | format: `key_id:key_secret` |

## Supabase Kurulum

1. Supabase'de yeni proje aç
2. SQL editöründe `backend/supabase-schema.sql` çalıştır
3. Project URL ve anon key'i .env'e koy

## API Endpoint'leri

| Endpoint | Method | Açıklama |
|----------|--------|----------|
| `/api/health` | GET | Sağlık kontrolü |
| `/api/analyze` | POST | Yeni analiz başlat (`{query, queryType}`) |
| `/api/analyze/:id` | GET | Analiz durumu/sonucu (polling için) |
| `/api/analyze` | GET | Son 20 analiz listesi |
| `/api/search` | GET | Keyword arama (`?q=...`) |
| `/api/video/status/:id` | GET | fal.ai video durumu |
| `/api/marketplace/guide/:mp` | GET | Mağaza açma rehberi |
| `/api/marketplace/send-to-trendyol` | POST | TY listeleme içeriği üret |

## Vercel Deploy

```bash
npm i -g vercel
vercel login
vercel env add SUPABASE_URL
vercel env add SUPABASE_ANON_KEY
vercel env add SCRAPEDO_TOKEN
vercel env add WIRO_API_KEY
vercel env add FAL_KEY
vercel deploy --prod
```

## Demo Hazırlık Checklist

- [ ] Tüm 9 test ürünü linkleri dene (bkz. MEMORY.md)
- [ ] Video üretimi hemen başlamalı — fal job ID loglanıyor mu kontrol et
- [ ] Progress tracker'ın gerçek zamanlı güncellendiğini doğrula
- [ ] PDF export çalışıyor mu test et
- [ ] Marketplace action: TY gönder + rehber modları
- [ ] Scrape.do: en az 2 kaynaktan veri geliyor mu?

## Sponsor API Akışı (Demo için kritik)

```
1. URL submit → backend/src/routes/analyze.js
2. scrapeProductPage() → Scrape.do (kaynak sayfa)       ← Scrape.do #1
3. startVideoGeneration() → fal.ai (hemen başlar)        ← fal.ai
4. scrapeCompetitorSearch() → Scrape.do (rakipler)       ← Scrape.do #2
5. runProductAnalysis() → Wiro AI (analiz + içerik)      ← Wiro
6. generateProductImage() → fal.ai (görsel)              ← fal.ai
```
