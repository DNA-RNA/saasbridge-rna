# SaasBridge — Proje Memory

> Bu dosya repodaki tüm geliştiricilerin (Rana + ekip) ortak belleğidir.
> Her oturumda önce bu dosyayı oku, sonra çalış. Değişiklik yapınca güncelle.

## Proje Özeti

**SaasBridge** — Bir ürün linki veya anahtar kelime alan, o ürünün webdeki fiyat/stok/müşteri sinyallerini **canlı** toplayıp satışa hazır içerik üreten AI ajan platformu.

Hedef kullanıcı: Pazaryerinde (Trendyol, HB, Amazon TR) aktif mağazası olan ya da açmak isteyen satıcılar.

Referans: [satisanaliz.com](https://satisanaliz.com) — benzer konsept, bizimki daha kapsamlı + AI içerik üretimi.

---

## Tech Stack

| Katman | Teknoloji |
|--------|-----------|
| Backend | Node.js + Express |
| DB | Supabase (PostgreSQL) |
| Frontend | React + Vite + Tailwind CSS |
| Deploy | Vercel (monorepo) |
| Agent | Wiro AI |
| Scraping | Scrape.do |
| Görsel/Video | fal.ai |

---

## Sponsor API Rolleri (ZORUNLU — Demo'da hepsi aktif olmalı)

### 🤖 Wiro AI
- **Rol:** Ana ajan orkestrasyonu. Ürün analizi, piyasa konumlandırma, satış içeriği üretimi.
- **Endpoint:** `https://api.wiro.ai/v1/agent/run` (veya güncel docs'a göre)
- **Env:** `WIRO_API_KEY`
- **Dosya:** `backend/src/agents/wiro.js`

### 🕷 Scrape.do
- **Rol:** En az 2 kaynaktan canlı fiyat/stok/yorum çekimi. Önbellek yok — her analiz fresh scrape.
- **Endpoint:** `https://api.scrape.do/`
- **Env:** `SCRAPEDO_TOKEN`
- **Dosya:** `backend/src/scrapers/scrapedo.js`

### 🎨 fal.ai
- **Rol:** Ürün görseli enhance + tanıtım videosu üretimi.
- **Env:** `FAL_KEY`
- **Dosya:** `backend/src/generators/fal.js`
- **ÖNEMLİ:** Video üretimi 2-3 dk sürer. Demo başlar başlamaz başlatılmalı.

---

## Ana Akış

```
Kullanıcı input (link | keyword)
  → Backend /api/analyze
    → [Paralel]
      ├── Scrape.do: kaynak sayfa scrape (fiyat/stok/resim/yorumlar)
      ├── Scrape.do: rakip marketplace'de aynı ürün arama + fiyat
      ├── fal.ai: ürün görseli → video (uzun sürer, hemen başlat)
    → Wiro AI: toplanan veriyi analiz et → içgörü + satış skoru + ürün açıklaması
  → Supabase: kaydet
  → Frontend: polling ile canlı güncelle
```

---

## Dizin Yapısı

```
saasbridge/
├── MEMORY.md                    ← Bu dosya
├── backend/
│   ├── src/
│   │   ├── routes/              ← Express route'ları
│   │   ├── agents/wiro.js       ← Wiro entegrasyonu
│   │   ├── scrapers/            ← Scrape.do + parser'lar
│   │   ├── generators/fal.js    ← fal.ai entegrasyonu
│   │   └── supabase/client.js   ← DB client
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/          ← UI bileşenleri
│   │   ├── pages/               ← Home, Analysis
│   │   ├── hooks/               ← useAnalysis, usePolling
│   │   └── lib/                 ← api.js, pdf.js
│   └── package.json
└── vercel.json                  ← Monorepo deploy config
```

---

## Supabase Tabloları

- **`analyses`** — Ana analiz kayıtları (status, scores, competitor_data, generated_content)
- **`users`** — Kullanıcı tercihleri (marketplace tipi, mağaza durumu)

Schema dosyası: `backend/supabase-schema.sql`

---

## Demo Kriterleri (Hackathon)

- Sahnede rastgele seçilen ürün linkleri test edilir (aşağıdaki 9 ürün)
- 3 dakika süre — video üretimini **hemen** başlat
- Canlı progress göster ekranda
- Kayıtlı/mock data yasak — her şey fresh scrape

### Test Ürünleri
1. Apple AirPods Pro 2 — Hepsiburada
2. Philips Airfryer XXL HD9650/90 — Trendyol
3. La Roche-Posay SPF50+ — Trendyol
4. LEGO Classic 10698 — Toyzz Shop
5. Logitech MX Master 3S — Amazon.com.tr
6. Arzum Okka Minio — arzum.com.tr
7. Royal Canin Sterilised 37 2kg — Petlebi
8. Sony DualSense PS5 — MediaMarkt
9. Stanley Classic Termos 1L — Hepsiburada

---

## Geliştirici Notları

- Backend portu: `3001`
- Frontend portu: `5173` (dev)
- API base URL env: `VITE_API_URL=http://localhost:3001`
- PDF export: `jspdf` + `html2canvas`
- Marketplace action: TY aktif mağaza varsa listing gönder; yoksa adım adım rehber göster

---

## Son Güncelleme: 2026-12-02 (Rana + Claude)
