import fetch from 'node-fetch';

const STORE_URL     = process.env.IKAS_STORE_URL   || 'https://dolceev.myikas.com';
const CLIENT_ID     = process.env.IKAS_CLIENT_ID;
const CLIENT_SECRET = process.env.IKAS_CLIENT_SECRET;

const TOKEN_URL = `${STORE_URL}/api/admin/oauth/token`;
const GQL_V2    = 'https://api.myikas.com/api/v2/admin/graphql';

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

async function gql(query, variables = {}) {
  const token = await getToken();
  const res = await fetch(GQL_V2, {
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

// Create a new product in ikas with the AI-generated image
export async function createIkasProduct({ name, description, price, imageUrl }) {
  const sku = `sb_${Date.now()}`;

  const data = await gql(`
    mutation CreateProduct($input: CreateProductInput!) {
      createProduct(input: $input) {
        id
        name
        variants { id images { imageId } }
      }
    }
  `, {
    input: {
      name,
      type: 'PHYSICAL',
      variants: [{
        sku,
        isActive: true,
        prices: [{ sellPrice: price || 0 }],
        images: imageUrl ? [{ imageUrl, order: 1, isMain: true }] : [],
      }],
    },
  });

  return data.createProduct;
}
