import axios from 'axios';

const WIRO_API_KEY = process.env.WIRO_API_KEY;
const WIRO_API_SECRET = process.env.WIRO_API_SECRET;
// llm.wiro.ai = OpenAI-compatible LLM gateway, signature auth = key:secret
const WIRO_BASE_URL = process.env.WIRO_BASE_URL || 'https://llm.wiro.ai';
const WIRO_MODEL = process.env.WIRO_MODEL || 'deepseek/v4-1-flash';
const WIRO_CREDENTIAL = WIRO_API_SECRET
  ? `${WIRO_API_KEY}:${WIRO_API_SECRET}`
  : WIRO_API_KEY;

// Wiro is the orchestrator:
// receives simplified page text from Scrape.do, extracts ALL data,
// analyzes market position, generates sales content — one call.
export async function analyzeWithWiro({ sourceHtml, sourceUrl, competitorPages }) {
  const sourceText = preparePageText(sourceHtml, sourceUrl);
  const competitorText = prepareCompetitorText(competitorPages);

  const userMessage = `
Sen Türk e-ticaret pazarında uzman bir AI analiz ajansısın.
Aşağıdaki sayfa içerikleri Scrape.do ile canlı olarak çekildi.

---
## KAYNAK ÜRÜN SAYFASI
URL: ${sourceUrl}

${sourceText}

---
## RAKİP SAYFALAR (en az 2 kaynak)
${competitorText}

---
Yukarıdaki içeriklerden TÜM verileri çıkar ve analiz et.
Fiyat, stok, puan ve yorumları sayfanın ham metninden bul.
Sadece şu JSON'u döndür, başka hiçbir şey yazma:

{
  "product": {
    "name": "ürün tam adı",
    "currentPrice": SAYI_veya_null,
    "originalPrice": SAYI_veya_null,
    "stockStatus": "in_stock | low_stock | out_of_stock | unknown",
    "rating": SAYI_veya_null,
    "reviewCount": SAYI_veya_null,
    "salesCount": "metin_veya_null",
    "favoriteCount": "metin_veya_null"
  },
  "sellScore": 0_ile_100,
  "sellRecommendation": "sat | satma | dikkatli_ol",
  "scoreBreakdown": {
    "competition": { "score": 0_100, "label": "Çok İyi/İyi/Orta/Zayıf", "note": "tek cümle" },
    "profitMargin":{ "score": 0_100, "label": "Çok İyi/İyi/Orta/Zayıf", "note": "tek cümle" },
    "demand":      { "score": 0_100, "label": "Çok İyi/İyi/Orta/Zayıf", "note": "tek cümle" }
  },
  "marketPosition": "Bu ürün piyasada nerede duruyor (2-3 cümle)",
  "priceRange": {
    "min": en_düşük_fiyat_tüm_kaynaklar,
    "max": en_yüksek_fiyat_tüm_kaynaklar,
    "sourcePrice": kaynak_sayfadaki_fiyat,
    "position": "low | mid | high"
  },
  "competitors": [
    { "marketplace": "trendyol|hepsiburada|amazon|...", "name": "ürün adı", "price": SAYI_veya_null, "url": "url" }
  ],
  "customerInsights": {
    "topPraises": [
      { "feature": "en çok övülen özellik 1", "sourceUrl": "${sourceUrl}" },
      { "feature": "en çok övülen özellik 2", "sourceUrl": "${sourceUrl}" },
      { "feature": "en çok övülen özellik 3", "sourceUrl": "${sourceUrl}" }
    ],
    "topComplaints": [
      { "issue": "en çok şikayet edilen konu 1", "sourceUrl": "${sourceUrl}" },
      { "issue": "en çok şikayet edilen konu 2", "sourceUrl": "${sourceUrl}" },
      { "issue": "en çok şikayet edilen konu 3", "sourceUrl": "${sourceUrl}" }
    ],
    "frequentQuestions": [
      { "question": "satın almadan önce en çok sorulan soru 1", "answer": "kısa cevap" },
      { "question": "satın almadan önce en çok sorulan soru 2", "answer": "kısa cevap" }
    ]
  },
  "salesContent": {
    "optimizedTitle": "müşteri sesine göre güçlü başlık (60-80 karakter)",
    "shortDescription": "müşteri sesine göre 2-3 cümle kısa açıklama",
    "topFeatures": ["özellik 1", "özellik 2", "özellik 3", "özellik 4", "özellik 5"],
    "faqAnswer": "en sık sorulan soruya detaylı cevap",
    "pricingAdvice": "rakiplere göre fiyatlandırma önerisi",
    "competitorAdvantage": "rakiplerden nasıl ayrışmalı"
  },
  "sourceUrls": {
    "mainProduct": "${sourceUrl}",
    "competitors": []
  },
  "imagePrompt": "Professional studio photo of [product], lifestyle usage scene, clean background, e-commerce quality (English, for fal.ai)"
}`;

  const response = await axios.post(
    `${WIRO_BASE_URL}/v1/chat/completions`,
    {
      model: WIRO_MODEL,
      messages: [
        {
          role: 'system',
          content: 'Sen e-ticaret analiz uzmanısın. Verilen sayfa içeriklerinden veri çıkarır, pazar analizi yapar ve satış içeriği üretirsin. YALNIZCA geçerli JSON döndür.',
        },
        { role: 'user', content: userMessage },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 4000,
    },
    {
      headers: {
        Authorization: `Bearer ${WIRO_CREDENTIAL}`,
        'Content-Type': 'application/json',
      },
      timeout: 90000,
    }
  );

  const content = response.data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Wiro boş yanıt döndürdü');
  return JSON.parse(content);
}

// Convert raw HTML to clean text — Wiro extracts data from this
function preparePageText(html, url) {
  if (!html) return 'İçerik alınamadı.';

  // 1. JSON-LD product schema (en güvenilir fiyat kaynağı)
  const jsonLdBlocks = [];
  const jsonLdRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = jsonLdRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const type = String(parsed['@type'] || '');
      if (['Product', 'ItemPage', 'WebPage'].some(t => type.includes(t))) {
        jsonLdBlocks.push(JSON.stringify(parsed, null, 2));
      }
    } catch {}
  }

  // 2. Fiyat / stok verisi — tüm HTML üzerinde çalıştır
  //    (Trendyol, HB, Amazon fiyatı Redux/Next state script'lerine gömer;
  //     script blok sınırı yerine raw HTML regex ile yakala)
  const priceHints = [];
  const rawPriceMatches = html.match(/"(?:price|salePrice|prc|listPrice|originalPrice|discountedPrice|currentPrice|finalPrice|campaignPrice)"\s*:\s*"?([\d.,]+)"?/gi);
  if (rawPriceMatches) priceHints.push(...rawPriceMatches.slice(0, 10));
  const stockRaw = html.match(/"(?:inStock|available|stockCount|quantity)"\s*:\s*"?([^",}\s]{1,20})"?/i);
  if (stockRaw) priceHints.push(`stock: ${stockRaw[0]}`);

  // 3. Meta etiketler
  const metaTags = [];
  const metaRegex = /<meta[^>]+(property|name|itemprop)=["']([^"']+)["'][^>]+content=["']([^"']+)["'][^>]*>/gi;
  while ((match = metaRegex.exec(html)) !== null) {
    const key = match[2];
    const val = match[3];
    if (['og:title','og:description','og:price:amount','product:price:amount',
         'twitter:title','description'].some(k => key.startsWith(k))) {
      metaTags.push(`${key}: ${val}`);
    }
  }

  // 4. Temiz sayfa metni
  const bodyText = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<header[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#\d+;/g, ' ')
    .trim()
    .substring(0, 5000);

  const parts = [];
  if (jsonLdBlocks.length)
    parts.push(`### YAPISAL VERİ (JSON-LD)\n${jsonLdBlocks.slice(0,2).join('\n').substring(0, 3000)}`);
  if (priceHints.length)
    parts.push(`### FİYAT / STOK SİNYALLERİ (script)\n${priceHints.join(', ')}`);
  if (metaTags.length)
    parts.push(`### META ETİKETLER\n${metaTags.join('\n')}`);
  parts.push(`### SAYFA METNİ\n${bodyText}`);

  return parts.join('\n\n');
}

function prepareCompetitorText(competitorPages) {
  if (!competitorPages?.length) return 'Rakip sayfa çekilemedi.';

  return competitorPages.map(({ marketplace, url, html }) => {
    const text = preparePageText(html, url);
    return `### ${marketplace.toUpperCase()} (${url})\n${text.substring(0, 2500)}`;
  }).join('\n\n---\n\n');
}
