// Frontend-only data layer for HELA.
//
// Nothing here talks to a server: the catalogue, orders, messages and settings
// live in the browser (localStorage) and start from the sample data in
// src/data/seed.js. When the real backend is ready, replace the bodies of
// `entities`, `functions` and `integrations` with API calls — the page code
// does not need to change.
//
// Pages import it as `db`, aliased to `base44` so the existing call sites
// (base44.entities.Product.filter(...) etc.) keep working unchanged.
import {
  seedArtisans,
  seedArtisansExtra,
  seedCategories,
  seedProducts,
  seedSettings,
} from '@/data/seed';

const STORAGE_KEY = 'hela_local_db_v1';

const nowIso = () => new Date().toISOString();
const makeId = (prefix) =>
  `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

const withMeta = (record, prefix, createdDate) => ({
  ...record,
  id: record.id || makeId(prefix),
  created_date: createdDate || nowIso(),
  updated_date: nowIso(),
});

const buildSeedData = () => {
  const stamp = (index) => new Date(Date.now() - index * 36e5).toISOString();
  return {
    products: seedProducts.map((product, index) => withMeta(product, 'prod', stamp(index))),
    artisans: [...seedArtisans, ...seedArtisansExtra].map((artisan, index) =>
      withMeta(artisan, 'art', stamp(index))
    ),
    categories: seedCategories.map((category, index) =>
      withMeta(category, 'cat', stamp(index))
    ),
    orders: [],
    orderItems: [],
    inquiries: [],
    settings: [withMeta(seedSettings, 'set')],
  };
};

const writeDb = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or unavailable — data stays in memory for this page */
  }
  return data;
};

const readDb = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (parsed && Array.isArray(parsed.products)) return parsed;
  } catch {
    /* fall through to a fresh store */
  }
  return writeDb(buildSeedData());
};

const matchesValue = (recordValue, expected) => {
  if (expected === undefined) return true;
  if (expected && typeof expected === 'object' && !Array.isArray(expected)) {
    if ('$regex' in expected) {
      return new RegExp(String(expected.$regex), 'i').test(String(recordValue ?? ''));
    }
    if ('$in' in expected) return expected.$in.includes(recordValue);
    if ('$ne' in expected) return recordValue !== expected.$ne;
  }
  return recordValue === expected;
};

const matchesQuery = (record, query = {}) =>
  Object.entries(query || {}).every(([field, value]) => matchesValue(record[field], value));

const sortRecords = (records, sort) => {
  if (!sort) return records;
  const descending = sort.startsWith('-');
  const field = descending ? sort.slice(1) : sort;
  return [...records].sort((a, b) => {
    const left = a[field];
    const right = b[field];
    const comparison =
      typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left ?? '').localeCompare(String(right ?? ''));
    return descending ? -comparison : comparison;
  });
};

const toPage = (records, options = {}) => {
  const sorted = sortRecords(records, options.sort);
  return {
    items: options.limit ? sorted.slice(0, options.limit) : sorted,
    next_cursor: null,
    has_more: false,
  };
};

const table = (key, prefix) => ({
  list: async (options) => toPage(readDb()[key], options),
  filter: async (query, options) =>
    toPage(
      readDb()[key].filter((record) => matchesQuery(record, query)),
      options
    ),
  count: async (query) =>
    readDb()[key].filter((record) => matchesQuery(record, query)).length,
  get: async (id) => readDb()[key].find((record) => record.id === id) || null,
  create: async (data) => {
    const store = readDb();
    const record = withMeta(data, prefix);
    store[key] = [record, ...store[key]];
    writeDb(store);
    return record;
  },
  bulkCreate: async (rows = []) => {
    const store = readDb();
    const records = rows.map((row) => withMeta(row, prefix));
    store[key] = [...records, ...store[key]];
    writeDb(store);
    return records;
  },
  update: async (id, data) => {
    const store = readDb();
    let updated = null;
    store[key] = store[key].map((record) => {
      if (record.id !== id) return record;
      updated = { ...record, ...data, id, updated_date: nowIso() };
      return updated;
    });
    writeDb(store);
    return updated;
  },
  delete: async (id) => {
    const store = readDb();
    store[key] = store[key].filter((record) => record.id !== id);
    writeDb(store);
    return { id };
  },
  deleteMany: async (query) => {
    const store = readDb();
    store[key] = store[key].filter((record) => !matchesQuery(record, query));
    writeDb(store);
    return { ok: true };
  },
});

// --- Order actions (bank transfer flow) -----------------------------------
const readSettings = () => readDb().settings[0] || {};

const placeOrder = ({ items = [], customer = {} } = {}) => {
  const incoming = Array.isArray(items) ? items.slice(0, 30) : [];
  if (!incoming.length) return { error: 'Your cart is empty.' };

  const required = ['full_name', 'email', 'phone', 'address', 'city', 'district'];
  for (const field of required) {
    if (!customer[field] || !String(customer[field]).trim()) {
      return { error: 'Please complete every delivery field.' };
    }
  }
  const email = String(customer.email).trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }

  const store = readDb();
  const lines = [];
  let subtotal = 0;

  for (const item of incoming) {
    const product = store.products.find((entry) => entry.id === item.product_id);
    if (!product || product.status !== 'active') continue;
    const quantity = Math.max(1, Math.min(Number(item.quantity) || 1, 20));
    const available = Number(product.stock) || 0;
    if (available < quantity) {
      return { error: `${product.name} has only ${available} left in stock.` };
    }
    const price = Number(product.price) || 0;
    subtotal += price * quantity;
    lines.push({ product, quantity, price });
  }

  if (!lines.length) return { error: 'Those pieces are no longer available.' };

  const settings = store.settings[0] || {};
  const baseFee = Number(settings.delivery_fee ?? 450);
  const freeOver = Number(settings.free_delivery_over ?? 0);
  const deliveryFee = freeOver > 0 && subtotal >= freeOver ? 0 : baseFee;
  const total = subtotal + deliveryFee;

  const usedNumbers = store.orders.map(
    (order) => parseInt(String(order.order_number).split('-')[1], 10) || 0
  );
  const orderNumber = `HELA-${Math.max(1000, ...usedNumbers) + 1}`;

  const order = withMeta(
    {
      order_number: orderNumber,
      customer_name: String(customer.full_name).trim(),
      email,
      phone: String(customer.phone).trim(),
      address: String(customer.address).trim(),
      city: String(customer.city).trim(),
      district: String(customer.district).trim(),
      notes: customer.notes ? String(customer.notes).slice(0, 1000) : '',
      subtotal,
      delivery_fee: deliveryFee,
      total,
      status: 'pending_payment',
    },
    'ord'
  );

  const orderItems = lines.map(({ product, quantity, price }) =>
    withMeta(
      {
        order_id: order.id,
        order_number: orderNumber,
        product_id: product.id,
        product_name: product.name,
        product_slug: product.slug,
        price,
        quantity,
        image: (product.images || [])[0] || '',
        artisan_name: product.artisan_name || '',
      },
      'item'
    )
  );

  store.products = store.products.map((product) => {
    const line = lines.find((entry) => entry.product.id === product.id);
    if (!line) return product;
    return {
      ...product,
      stock: Math.max(0, (Number(product.stock) || 0) - line.quantity),
      updated_date: nowIso(),
    };
  });
  store.orders = [order, ...store.orders];
  store.orderItems = [...orderItems, ...store.orderItems];
  writeDb(store);

  return { order, settings };
};

const lookupOrder = ({ order_number = '', email = '' } = {}) => {
  const number = String(order_number).trim().toUpperCase();
  const mail = String(email).trim().toLowerCase();
  if (!number || !mail) return { error: 'Enter your order number and email.' };

  const store = readDb();
  const order = store.orders.find(
    (entry) =>
      String(entry.order_number).toUpperCase() === number &&
      String(entry.email).toLowerCase() === mail
  );
  if (!order) return { error: 'No order found with those details.' };

  return {
    order,
    items: store.orderItems.filter((item) => item.order_id === order.id),
    settings: store.settings[0] || {},
  };
};

const submitReceipt = ({ order_number = '', email = '', file_uri = '' } = {}) => {
  const number = String(order_number).trim().toUpperCase();
  const mail = String(email).trim().toLowerCase();
  if (!number || !mail) return { error: 'Enter your order number and email.' };
  if (!file_uri) return { error: 'Attach the bank transfer slip first.' };

  const store = readDb();
  const order = store.orders.find(
    (entry) =>
      String(entry.order_number).toUpperCase() === number &&
      String(entry.email).toLowerCase() === mail
  );
  if (!order) return { error: 'No order found with those details.' };
  if (['cancelled', 'delivered'].includes(order.status)) {
    return { error: 'This order can no longer be updated.' };
  }

  const updated = {
    ...order,
    receipt_file_uri: file_uri,
    status: 'receipt_submitted',
    updated_date: nowIso(),
  };
  store.orders = store.orders.map((entry) => (entry.id === order.id ? updated : entry));
  writeDb(store);
  return { order: updated };
};

const handlers = { placeOrder, lookupOrder, submitReceipt };

// --- Uploads --------------------------------------------------------------
// Files never leave the browser: small files are kept as data URLs, larger
// ones as temporary object URLs for the current session.
const fileCache = new Map();

const fileToStoredUrl = (file) =>
  new Promise((resolve, reject) => {
    if (file.size <= 900_000) {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }
    resolve(URL.createObjectURL(file));
  });

const integrations = {
  Core: {
    UploadPublicFile: async ({ file }) => ({ file_url: await fileToStoredUrl(file) }),
    UploadPrivateFile: async ({ file }) => {
      const uri = `local://private/${makeId('file')}`;
      fileCache.set(uri, URL.createObjectURL(file));
      return { file_uri: uri };
    },
    CreateFileSignedUrl: async ({ file_uri }) => ({
      signed_url: fileCache.get(file_uri) || file_uri,
    }),
  },
};

export const db = {
  entities: {
    Product: table('products', 'prod'),
    Artisan: table('artisans', 'art'),
    Category: table('categories', 'cat'),
    Order: table('orders', 'ord'),
    OrderItem: table('orderItems', 'item'),
    Inquiry: table('inquiries', 'inq'),
    StoreSetting: table('settings', 'set'),
  },
  functions: {
    invoke: async (name, payload = {}) => {
      const handler = handlers[name];
      if (!handler) throw new Error(`Unknown action: ${name}`);
      return { data: handler(payload) };
    },
  },
  integrations,
  readSettings,
};

export default db;