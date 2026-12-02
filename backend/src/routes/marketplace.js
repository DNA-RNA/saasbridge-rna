import express from 'express';
import { supabase } from '../supabase/client.js';
import { searchIkasProducts, addImageToProduct } from '../integrations/ikas.js';

const router = express.Router();

const MARKETPLACE_GUIDES = {
  trendyol: {
    name: 'Trendyol',
    steps: [
      { step: 1, title: 'Hesap Aç', description: 'partner.trendyol.com adresine git ve "Mağaza Aç" butonuna tıkla.', url: 'https://partner.trendyol.com' },
      { step: 2, title: 'Kimlik Doğrulama', description: 'TC kimlik numarası ve telefon doğrulaması ile kaydı tamamla.' },
      { step: 3, title: 'Kategori Seç', description: 'Satmak istediğin ürün kategorisini belirle. İlk onay 3-5 iş günü sürebilir.' },
      { step: 4, title: 'Ürün Yükle', description: 'Mağaza onaylandıktan sonra ürün listeni oluştur. Görsel kalitesi çok önemli!' },
      { step: 5, title: 'Fiyatlandır', description: 'Trendyol komisyon oranlarını hesaba kat (%8-30 arası kategoriyle değişir).' },
      { step: 6, title: 'İlk Siparişi Al', description: 'Mağazanı aktif et, kampanyalara katılmayı değerlendir.' },
    ],
    commission: '%8-30 (kategoriye göre)',
    setupTime: '3-7 iş günü',
  },
  hepsiburada: {
    name: 'Hepsiburada',
    steps: [
      { step: 1, title: 'Başvur', description: 'satici.hepsiburada.com üzerinden mağaza başvurusu yap.', url: 'https://satici.hepsiburada.com' },
      { step: 2, title: 'Belge Yükle', description: 'Vergi levhası, imza sirküleri ve IBAN bilgilerini yükle.' },
      { step: 3, title: 'Sözleşme', description: 'Satıcı sözleşmesini dijital imzayla onayla.' },
      { step: 4, title: 'Ürün Girişi', description: 'Toplu yükleme (Excel) ya da tek tek ürün ekle.' },
      { step: 5, title: 'Fiyat Ayarla', description: 'HB komisyonları düşük (%5-20). Rekabetçi fiyat belirle.' },
      { step: 6, title: 'Yayınla', description: 'Ürünleri aktif et ve ilk kampanya dönemini bekle.' },
    ],
    commission: '%5-20 (kategoriye göre)',
    setupTime: '5-10 iş günü',
  },
  amazon: {
    name: 'Amazon.com.tr',
    steps: [
      { step: 1, title: 'Satıcı Hesabı', description: 'sellercentral.amazon.com.tr üzerinden kayıt ol.', url: 'https://sellercentral.amazon.com.tr' },
      { step: 2, title: 'İşletme Bilgileri', description: 'Şirket veya şahıs bilgilerini ve vergi numaranı ekle.' },
      { step: 3, title: 'Banka Hesabı', description: 'Türk banka hesabı bilgilerini sisteme gir.' },
      { step: 4, title: 'Ürün Listele', description: 'Mevcut ASIN varsa katıl, yoksa yeni listeleme oluştur.' },
      { step: 5, title: 'FBA veya FBM', description: 'Kendi lojistiğini mi kuracaksın yoksa FBA depolarını mı kullanacaksın karar ver.' },
      { step: 6, title: 'Yayınla', description: 'A+ içerik ve sponsorlu ürün reklamlarıyla görünürlüğünü artır.' },
    ],
    commission: '%8-15 + depolama (FBA)',
    setupTime: '1-3 gün',
  },
};

// GET /api/marketplace/guide/:marketplace
router.get('/guide/:marketplace', (req, res) => {
  const guide = MARKETPLACE_GUIDES[req.params.marketplace];
  if (!guide) {
    return res.status(404).json({ error: 'Pazaryeri bulunamadı' });
  }
  res.json(guide);
});

// GET /api/marketplace/guides — all guides
router.get('/guides', (req, res) => {
  res.json(MARKETPLACE_GUIDES);
});

// POST /api/marketplace/send-to-trendyol — generate TY listing payload
router.post('/send-to-trendyol', (req, res) => {
  const { analysisId, title, description, features, price, categoryId } = req.body;

  const tyPayload = {
    title: title?.substring(0, 100),
    description: description?.substring(0, 30000),
    attributes: features?.map(f => ({ name: f })) || [],
    salePrice: price,
    listPrice: price,
    categoryId: categoryId || null,
    deepLink: `https://partner.trendyol.com/product/create?prefill=${encodeURIComponent(JSON.stringify({
      title: title?.substring(0, 100),
      description: description?.substring(0, 500),
    }))}`,
    partnerCenterUrl: 'https://partner.trendyol.com/product/create',
    instructions: [
      '1. Trendyol Partner Paneline git',
      '2. "Ürün Ekle" sayfasını aç',
      '3. Aşağıdaki hazır içerikleri kopyalayıp yapıştır',
      '4. Görselleri yükle',
      '5. Kategori ve özellikleri seç',
      '6. Fiyatı belirle ve yayınla',
    ],
    readyContent: {
      title,
      description,
      features,
    },
  };

  res.json(tyPayload);
});

// GET /api/marketplace/ikas-products?q=... — search products in dolceev ikas store
router.get('/ikas-products', async (req, res) => {
  const q = req.query.q?.trim();
  if (!q) return res.status(400).json({ error: 'q parametresi zorunlu' });

  try {
    const products = await searchIkasProducts(q);
    res.json(products);
  } catch (err) {
    console.error('[ikas] search error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/marketplace/push-to-ikas — upload generated image to ikas product
// Body: { analysisId, product } where product is the full ikas product object from search
router.post('/push-to-ikas', async (req, res) => {
  const { analysisId, product } = req.body;
  if (!analysisId || !product?.id) {
    return res.status(400).json({ error: 'analysisId ve product zorunlu' });
  }

  try {
    const { data: analysis, error } = await supabase
      .from('analyses')
      .select('generated_image_url, product_name')
      .eq('id', analysisId)
      .single();

    if (error || !analysis) return res.status(404).json({ error: 'Analiz bulunamadı' });
    if (!analysis.generated_image_url) {
      return res.status(400).json({ error: 'Üretilmiş görsel henüz hazır değil' });
    }

    console.log(`[ikas] Adding AI image to product "${product.name}" (${product.id})...`);

    const updatedProduct = await addImageToProduct(product, analysis.generated_image_url);
    console.log(`[ikas] Done. Product: ${updatedProduct.name}`);

    res.json({ success: true, product: updatedProduct });
  } catch (err) {
    console.error('[ikas] push error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

export default router;
