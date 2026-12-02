import express from 'express';
import axios from 'axios';
import * as cheerio from 'cheerio';

const router = express.Router();

const SCRAPEDO_TOKEN = process.env.SCRAPEDO_TOKEN;

const MARKETPLACES = [
  {
    id: 'trendyol',
    name: 'Trendyol',
    searchUrl: (q) => `https://www.trendyol.com/sr?q=${encodeURIComponent(q)}`,
    color: '#F27A1A',
    logo: 'https://cdn.dsmcdn.com/web/logo/ty-logo-new.png',
  },
  {
    id: 'hepsiburada',
    name: 'Hepsiburada',
    searchUrl: (q) => `https://www.hepsiburada.com/ara?q=${encodeURIComponent(q)}`,
    color: '#FF6000',
    logo: 'https://images.hepsiburada.net/assets/shared/images/hepsiburada_logo.svg',
  },
  {
    id: 'amazon',
    name: 'Amazon.com.tr',
    searchUrl: (q) => `https://www.amazon.com.tr/s?k=${encodeURIComponent(q)}`,
    color: '#FF9900',
    logo: 'https://www.amazon.com.tr/favicon.ico',
  },
];

// GET /api/search?q=keyword
router.get('/', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'q parametresi zorunlu' });

  const results = await Promise.allSettled(
    MARKETPLACES.map(async (mp) => {
      const html = await scrapeWithScrapedo(mp.searchUrl(q));
      const products = parseMarketplaceSearch(html, mp.id, mp.name);
      return {
        marketplace: mp.id,
        marketplaceName: mp.name,
        color: mp.color,
        products: products.slice(0, 6),
      };
    })
  );

  const grouped = results
    .filter(r => r.status === 'fulfilled' && r.value.products.length > 0)
    .map(r => r.value);

  res.json({ query: q, grouped });
});

async function scrapeWithScrapedo(url) {
  const response = await axios.get('https://api.scrape.do/', {
    params: { token: SCRAPEDO_TOKEN, url, render: 'true', geoCode: 'TR' },
    timeout: 60000,
  });
  return response.data;
}

function parseMarketplaceSearch(html, marketplace, marketplaceName) {
  const $ = cheerio.load(html);
  const items = [];

  const configs = {
    trendyol: {
      container: '[class*="p-card-wrppr"], [class*="product-down"]',
      name: '[class*="prdct-desc-cntnr-name"], [class*="product-name"]',
      price: '[class*="prc-box-dsc"], [class*="prc-dsc"]',
      image: 'img',
      link: 'a',
      rating: '[class*="pr-rnr-sm-p"], [class*="rating"]',
      reviews: '[class*="pr-rnr-com-count"], [class*="count"]',
    },
    hepsiburada: {
      container: '[class*="product-list"] li, [data-test-id*="product"]',
      name: '[class*="product-name"]',
      price: '[class*="price"]',
      image: 'img',
      link: 'a[href*="/"]',
      rating: '[class*="rating"]',
      reviews: '[class*="review"]',
    },
    amazon: {
      container: '[data-component-type="s-search-result"]',
      name: 'h2 span',
      price: '.a-price-whole',
      image: 'img.s-image',
      link: 'h2 a',
      rating: '.a-icon-alt',
      reviews: '.a-size-small',
    },
  };

  const cfg = configs[marketplace];
  if (!cfg) return items;

  const baseUrls = {
    trendyol: 'https://www.trendyol.com',
    hepsiburada: 'https://www.hepsiburada.com',
    amazon: 'https://www.amazon.com.tr',
  };

  $(cfg.container).each((_, el) => {
    if (items.length >= 8) return false;

    const name = $(el).find(cfg.name).first().text().trim();
    if (!name || name.length < 3) return;

    const priceRaw = $(el).find(cfg.price).first().text().trim();
    const price = parsePrice(priceRaw);
    const image = $(el).find(cfg.image).first().attr('src') ||
      $(el).find(cfg.image).first().attr('data-src');
    const relLink = $(el).find(cfg.link).first().attr('href');
    const ratingRaw = $(el).find(cfg.rating).first().text().trim();
    const reviewsRaw = $(el).find(cfg.reviews).first().text().trim();

    const url = relLink
      ? relLink.startsWith('http') ? relLink : `${baseUrls[marketplace]}${relLink}`
      : null;

    items.push({
      name: name.substring(0, 100),
      price,
      image,
      url,
      rating: parseFloat(ratingRaw) || null,
      reviewCount: parseNumber(reviewsRaw),
      marketplace,
      marketplaceName,
    });
  });

  return items;
}

function parsePrice(text) {
  if (!text) return null;
  const cleaned = text.replace(/[^\d,\.]/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function parseNumber(text) {
  if (!text) return null;
  const cleaned = text.replace(/[^\d]/g, '');
  const num = parseInt(cleaned);
  return isNaN(num) ? null : num;
}

export default router;
