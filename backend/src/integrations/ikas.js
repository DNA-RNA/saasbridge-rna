import fetch from 'node-fetch';

const STORE_URL   = process.env.IKAS_STORE_URL   || 'https://dolceev.myikas.com';
const CLIENT_ID   = process.env.IKAS_CLIENT_ID;
const CLIENT_SECRET = process.env.IKAS_CLIENT_SECRET;

const TOKEN_URL = `${STORE_URL}/api/admin/oauth/token`;
const GQL_V1    = 'https://api.myikas.com/api/v1/admin/graphql';
const GQL_V2    = 'https://api.myikas.com/api/v2/admin/graphql';

// In-memory token cache — reuse until 60s before expiry
let _token = null;
let _tokenExpiry = 0;

async function getToken() {
  if (_token && Date.now() < _tokenExpiry) return _token;

  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('IKAS_CLIENT_ID veya IKAS_CLIENT_SECRET env değişkeni tanımlı değil');
  }

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ikas token alınamadı (HTTP ${res.status}): ${text}`);
  }

  const json = await res.json();
  _token = json.access_token;
  _tokenExpiry = Date.now() + (json.expires_in - 60) * 1000;
  return _token;
}

async function gql(endpoint, query, variables = {}) {
  const token = await getToken();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) throw new Error(`ikas GraphQL HTTP ${res.status}: ${await res.text()}`);

  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data;
}

// Search products by name — returns [{id, name, type, variants, salesChannels}]
export async function searchIkasProducts(searchQuery) {
  const data = await gql(GQL_V1, `
    query ListProduct($q: String, $pg: PaginationInput) {
      listProduct(name: $q, pagination: $pg) {
        data {
          id
          name
          type
          salesChannels { id }
          variants {
            id sku isActive
            prices { sellPrice discountPrice }
            images { imageId fileName order isMain }
          }
        }
        count
      }
    }
  `, {
    q: searchQuery,
    pg: { page: 1, limit: 10 },
  });

  return data.listProduct?.data || [];
}

// Upload an external image URL to ikas via a temporary staging product.
// Returns { imageId, tempProductId } — caller should delete the temp product when done.
async function uploadImageUrl(imageUrl, salesChannelId) {
  const data = await gql(GQL_V2, `
    mutation CreateProduct($input: CreateProductInput!) {
      createProduct(input: $input) {
        id
        variants { id images { imageId } }
      }
    }
  `, {
    input: {
      name: '__sb_img_staging__',
      type: 'PHYSICAL',
      salesChannels: [{ id: salesChannelId, status: 'PASSIVE' }],
      variants: [{
        sku: `__sb_${Date.now()}__`,
        isActive: true,
        prices: [{ sellPrice: 1 }],
        images: [{ imageUrl, order: 1, isMain: true }],
      }],
    },
  });

  const tempProductId = data.createProduct.id;
  const imageId = data.createProduct.variants[0]?.images[0]?.imageId;
  if (!imageId) throw new Error('ikas görsel ID alınamadı');
  return { imageId, tempProductId };
}

async function deleteTempProduct(tempProductId) {
  try {
    await gql(GQL_V1, `
      mutation DeleteProductList($ids: [String!]!) {
        deleteProductList(idList: $ids)
      }
    `, { ids: [tempProductId] });
  } catch (err) {
    console.warn(`[ikas] Temp ürün silinemedi (${tempProductId}):`, err.message);
  }
}

// Add the fal.ai generated image to an existing ikas product's first variant.
// product: { id, name, type, salesChannels, variants } — full object from searchIkasProducts
export async function addImageToProduct(product, generatedImageUrl) {
  const salesChannelId = product.salesChannels?.[0]?.id;
  if (!salesChannelId) throw new Error('Ürünün satış kanalı bulunamadı');

  // Step 1: Upload external URL to ikas CDN via staging product → get imageId
  const { imageId, tempProductId } = await uploadImageUrl(generatedImageUrl, salesChannelId);
  console.log(`[ikas] Image uploaded, imageId=${imageId}, tempProduct=${tempProductId}`);

  // Step 2: Update the target product — prepend new image before existing ones
  const salesChannelIds = product.salesChannels.map((sc) => sc.id);

  const updatedVariants = product.variants.map((v, vi) => {
    const existingImages = (v.images || []).map((img, i) => ({
      imageId: img.imageId,
      fileName: img.fileName || '',
      order: i + 2,  // shift existing images back by 1
      isMain: img.isMain,
    }));

    const newImages = vi === 0
      ? [{ imageId, fileName: '', order: 1, isMain: false }, ...existingImages]
      : existingImages;

    return {
      id: v.id,
      sku: v.sku,
      isActive: v.isActive,
      prices: v.prices.map((p) => ({ sellPrice: p.sellPrice, discountPrice: p.discountPrice || undefined })),
      images: newImages,
    };
  });

  const result = await gql(GQL_V1, `
    mutation SaveProduct($input: ProductInput!) {
      saveProduct(input: $input) {
        id name
        variants { id images { imageId fileName order isMain } }
      }
    }
  `, {
    input: {
      id: product.id,
      name: product.name,
      type: product.type,
      salesChannelIds,
      variants: updatedVariants,
    },
  });

  // Step 3: Clean up temp staging product
  await deleteTempProduct(tempProductId);

  return result.saveProduct;
}
