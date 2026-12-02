import axios from 'axios';
import { load } from 'cheerio';

const TOKEN = process.env.SCRAPEDO_TOKEN;
const BASE = 'https://api.scrape.do/';

// Wiro receives the raw HTML for analysis.
async function fetchHtml(url) {
  const { data } = await axios.get(BASE, {
    params: {
      token: TOKEN,
      url,
      render: 'true',
      geoCode: 'TR',
      super: 'true',
    },
    timeout: 90000,
    headers: { 'Accept-Encoding': 'gzip' },
  });
  return data;
}

export async function scrapeProductPage(url) {
  const marketplace = detectMarketplace(url);
  const html = await fetchHtml(url);
  const $ = load(html);

  return {
    marketplace,
    sourceUrl: url,
    html,
    title: $('meta[property="og:title"]').attr('content')?.trim()
      || $('meta[name="twitter:title"]').attr('content')?.trim()
      || $('title').first().text().trim(),
    image: extractOgImage(html),
  };
}

// Source #2+: fetch competitor search pages (Scrape.do request #2 and #3)
export async function scrapeCompetitorPages(productName, excludeMarketplace) {
  const targets = getTargets(excludeMarketplace, productName).slice(0, 2);

  const results = await Promise.allSettled(
    targets.map(async ({ marketplace, searchUrl }) => {
      const html = await fetchHtml(searchUrl);
      return { marketplace, url: searchUrl, html };
    })
  );


  return results
    .filter(r => r.status === 'fulfilled')
    .map(r => r.value);
}

function detectMarketplace(url) {
  if (url.includes('trendyol.com')) return 'trendyol';
  if (url.includes('hepsiburada.com')) return 'hepsiburada';
  if (url.includes('amazon.com.tr')) return 'amazon';
  if (url.includes('n11.com')) return 'n11';
  if (url.includes('pttavm.com')) return 'pttavm';
  if (url.includes('pazarama.com')) return 'pazarama';
  if (url.includes('mediamarkt.com.tr')) return 'mediamarkt';
  if (url.includes('toyzzshop.com')) return 'toyzz';
  if (url.includes('petlebi.com')) return 'petlebi';
  if (url.includes('arzum.com.tr')) return 'arzum';
  if (url.includes('kitapyurdu.com')) return 'kitapyurdu';
  if (url.includes('decathlon.com.tr')) return 'decathlon';
  if (url.includes('vatanbilgisayar.com')) return 'vatan';
  return 'other';
}

function getTargets(excludeMarketplace, productName) {
  const q = encodeURIComponent(productName);
  return [
    { marketplace: 'trendyol', searchUrl: `https://www.trendyol.com/sr?q=${q}` },
    { marketplace: 'hepsiburada', searchUrl: `https://www.hepsiburada.com/ara?q=${q}` },
    { marketplace: 'amazon', searchUrl: `https://www.amazon.com.tr/s?k=${q}` },
    { marketplace: 'n11', searchUrl: `https://www.n11.com/arama?q=${q}` },
    { marketplace: 'pazarama', searchUrl: `https://www.pazarama.com/search?q=${q}` },
  ].filter(t => t.marketplace !== excludeMarketplace);
}

// Extract product image — tries og:image, twitter:image, JSON-LD, then first product img
function extractOgImage(html) {
  if (!html) return null;

  // og:image (her iki sırada da çalışır)
  const og = html.match(/property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
    || html.match(/content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
  if (og?.[1] && og[1].startsWith('http')) return og[1];

  // twitter:image
  const tw = html.match(/name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i)
    || html.match(/content=["']([^"']+)["'][^>]*name=["']twitter:image["']/i);
  if (tw?.[1] && tw[1].startsWith('http')) return tw[1];

  // JSON-LD image
  const jl = html.match(/"image"\s*:\s*"(https?:[^"]+)"/);
  if (jl?.[1]) return jl[1];

  // Trendyol CDN image
  const ty = html.match(/https:\/\/cdn\.dsmcdn\.com\/[^"'\s]+\.jpg/);
  if (ty?.[0]) return ty[0];

  // HB image
  const hb = html.match(/https:\/\/productimages\.hepsiburada\.net\/[^"'\s]+/);
  if (hb?.[0]) return hb[0];

  return null;
}
