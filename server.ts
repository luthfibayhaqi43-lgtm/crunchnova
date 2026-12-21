import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { APP_CONFIG } from './appConfig.js';
import crypto from 'crypto';
import fs from 'node:fs';

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

interface DatabaseSchema {
  users: any[];
  products: any[];
  orders: any[];
  customOrders: any[];
}

function ensureDb(seed: DatabaseSchema): DatabaseSchema {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    saveDb(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : seed.users,
      products: Array.isArray(parsed.products) ? parsed.products : seed.products,
      orders: Array.isArray(parsed.orders) ? parsed.orders : seed.orders,
      customOrders: Array.isArray(parsed.customOrders) ? parsed.customOrders : seed.customOrders,
    };
  } catch {
    saveDb(seed);
    return seed;
  }
}

function saveDb(data: DatabaseSchema) {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
type UserRole = 'user' | 'admin';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

const hashPassword = (password: string, salt = crypto.randomBytes(16).toString('hex')) => {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

const verifyPassword = (password: string, stored: string) => {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
};

const authUsers: AuthUser[] = [
  {
    id: 'usr-admin',
    name: 'Admin Crunchova',
    email: 'admin@crunchova.id',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
  },
  {
    id: 'usr-demo',
    name: 'Budi Santoso',
    email: 'budi@crunchova.id',
    passwordHash: hashPassword('user123'),
    role: 'user',
  },
];

const sessions = new Map<string, { userId: string; expiresAt: number }>();

const getSessionUser = (req: express.Request): AuthUser | null => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  const sess = sessions.get(token);
  if (!sess || sess.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return authUsers.find((u) => u.id === sess.userId) || null;
};

const requireAuth: express.RequestHandler = (req, res, next) => {
  const user = getSessionUser(req);
  if (!user) return res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
  (req as any).authUser = user;
  next();
};

const requireAdmin: express.RequestHandler = (req, res, next) => {
  const user = getSessionUser(req);
  if (!user) return res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
  if (user.role !== 'admin') return res.status(403).json({ error: 'Akses khusus admin.' });
  (req as any).authUser = user;
  next();
};

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nama, email, dan password wajib diisi.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (authUsers.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: 'Email sudah terdaftar.' });
  }
  const newUser: AuthUser = {
    id: `usr-${Date.now()}`,
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(String(password)),
    role: 'user',
  };
  authUsers.push(newUser);
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { userId: newUser.id, expiresAt: Date.now() + 1000 * 60 * 60 * 24 });
  return res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = authUsers.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
    return res.status(401).json({ error: 'Email atau password salah.' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { userId: user.id, expiresAt: Date.now() + 1000 * 60 * 60 * 24 });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user: AuthUser = (req as any).authUser;
  return res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (token) sessions.delete(token);
  return res.json({ ok: true });
});

// Initialize Gemini API client
const apiKey = (process.env.GEMINI_API_KEY || '').trim();
const ai = new GoogleGenAI({ apiKey });

// In-memory data store for prototype demo (simulating database / persistence)
let appState = {
  products: [...APP_CONFIG.products],
  orders: [
    {
      id: "ORD-9281",
      customerName: "Budi Santoso",
      whatsapp: "081234567891",
      address: "Jl. Sudirman No. 45, Bandar Lampung",
      items: [
        { productId: "prod-1", name: "Keripik Singkong Balado Mandailing", price: 25000, quantity: 2 }
      ],
      totalAmount: 55000, // including 5000 shipping
      shippingCost: 5000,
      paymentMethod: "BCA Transfer",
      paymentProof: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=600&auto=format&fit=crop",
      status: "Selesai",
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ],
  customOrders: [
    {
      id: "CUST-4412",
      customerName: "Siti Rahma",
      whatsapp: "085678901234",
      baseSnack: "Makaroni Kering",
      flavorLevel: "Level 4 (Pedas Banget)",
      toppings: ["Keju Cheddar", "Daun Jeruk Ekstra"],
      jarSize: "Jar 250ml (180g)",
      notes: "Untuk oleh-oleh keluarga di Jakarta, mohon dikemas rapi dengan bubblewrap.",
      referenceImage: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600&auto=format&fit=crop",
      estimatedPrice: 38000,
      status: "Dikonfirmasi Admin",
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ],
  users: [
    { id: "usr-1", name: "Admin Crunchova", email: "admin@crunchovasnack.id", role: "admin" },
    { id: "usr-2", name: "Budi Santoso", email: "budi@gmail.com", role: "customer" },
    { id: "usr-3", name: "Siti Rahma", email: "siti@gmail.com", role: "customer" }
  ],
  reviews: [
    { id: "rev-1", productId: "prod-1", customerName: "Rian Utama", rating: 5, comment: "Keripiknya beneran renyah dan bumbu balado mandailingnya nendang banget!", date: "2026-12-18" },
    { id: "rev-2", productId: "prod-2", customerName: "Dewi Lestari", rating: 5, comment: "Makaroni keju daun jeruknya juara, sekali ngemil susah berhenti.", date: "2026-12-17" }
  ]
};
const initialAppState = { ...appState };
const loadedDb = ensureDb({
  users: Array.isArray((initialAppState as any).users) ? (initialAppState as any).users : [],
  products: Array.isArray((initialAppState as any).products) ? (initialAppState as any).products : [],
  orders: Array.isArray((initialAppState as any).orders) ? (initialAppState as any).orders : [],
  customOrders: Array.isArray((initialAppState as any).customOrders) ? (initialAppState as any).customOrders : [],
});

appState = {
  ...appState,
  users: loadedDb.users,
  products: loadedDb.products,
  orders: loadedDb.orders,
  customOrders: loadedDb.customOrders,
};

function persistAppState() {
  saveDb({
    users: Array.isArray((appState as any).users) ? (appState as any).users : [],
    products: Array.isArray((appState as any).products) ? (appState as any).products : [],
    orders: Array.isArray((appState as any).orders) ? (appState as any).orders : [],
    customOrders: Array.isArray((appState as any).customOrders) ? (appState as any).customOrders : [],
  });
}

// API Routes
app.get('/api/config', (req, res) => {
  res.json(APP_CONFIG);
});

app.get('/api/state', (req, res) => {
  res.json(appState);
});

// Products CRUD
app.post('/api/products', requireAdmin, (req, res) => {
  const newProduct = {
    id: `prod-${Date.now()}`,
    ...req.body,
    rating: 5.0,
    reviewsCount: 0
  };
  appState.products.push(newProduct);
  res.json({ success: true, product: newProduct });
});

app.put('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const index = appState.products.findIndex(p => p.id === id);
  if (index !== -1) {
    appState.products[index] = { ...appState.products[index], ...req.body };
    res.json({ success: true, product: appState.products[index] });
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  appState.products = appState.products.filter(p => p.id !== id);
  res.json({ success: true });
});

// Orders & Custom Orders
app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    ...req.body,
    status: "Menunggu Konfirmasi",
    createdAt: new Date().toISOString()
  };
  appState.orders.unshift(newOrder);
  persistAppState();
  res.json({ success: true, order: newOrder });
});

app.put('/api/orders/:id/status', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const order = appState.orders.find(o => o.id === id);
  if (order) {
    order.status = status;
    persistAppState();
    res.json({ success: true, order });
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

app.put('/api/custom-orders/:id', requireAdmin, (req, res) => {
  const newCustom = {
    id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
    ...req.body,
    estimatedPrice: req.body.estimatedPrice || 35000,
    status: "Menunggu Estimasi",
    createdAt: new Date().toISOString()
  };
  appState.customOrders.unshift(newCustom);
  persistAppState();
  res.json({ success: true, customOrder: newCustom });
});

app.put('/api/custom-orders/:id', (req, res) => {
  const { id } = req.params;
  const { status, estimatedPrice } = req.body;
  const customOrder = appState.customOrders.find(c => c.id === id);
  if (customOrder) {
    if (status) customOrder.status = status;
    if (estimatedPrice !== undefined) customOrder.estimatedPrice = estimatedPrice;
    persistAppState();
    res.json({ success: true, customOrder });
  } else {
    res.status(404).json({ error: "Custom order not found" });
  }
});

// Reviews
app.post('/api/reviews', (req, res) => {
  const newReview = {
    id: `rev-${Date.now()}`,
    ...req.body,
    date: new Date().toISOString().split('T')[0]
  };
  appState.reviews.push(newReview);
  
  // Update product average rating
  const prodReviews = appState.reviews.filter(r => r.productId === req.body.productId);
  const avgRating = prodReviews.reduce((acc, r) => acc + r.rating, 0) / prodReviews.length;
  const prod = appState.products.find(p => p.id === req.body.productId);
  if (prod) {
    prod.rating = Number(avgRating.toFixed(1));
    prod.reviewsCount = prodReviews.length;
    persistAppState();
  }
  
  res.json({ success: true, review: newReview });
});

// AI Recommendation Endpoint using @google/genai
app.post('/api/recommendation', async (req, res) => {
  try {
    const { message, history, userPreference } = req.body;
    const userPrompt = message || userPreference || "Halo";

    console.log(`[AI API] Request received. Query: "${userPrompt.substring(0, 50)}...", API Key present: ${!!apiKey}`);

    if (!apiKey) {
      console.log("[AI API] Status: FALLBACK (GEMINI_API_KEY missing)");
      return res.json(generateSmartFallback(userPrompt, appState.products, "GEMINI_API_KEY is not configured"));
    }

    const systemInstruction = `Anda adalah Pakar & Konsultan Rasa Senior untuk "${APP_CONFIG.brandName}", sebuah UMKM camilan artisan terkemuka (${APP_CONFIG.businessType}). Tagline: "${APP_CONFIG.tagline}". 
Daftar produk lengkap beserta harga, ukuran, kategori, dan stok kami:
${JSON.stringify(appState.products, null, 2)}

Tugas Anda adalah menjawab pertanyaan spesifik dari pengguna secara ramah, sopan, antusias, dan sangat profesional dalam bahasa Indonesia. 
- Jika pengguna bertanya harga ("harganya berapa", "berapa", "harga"), berikan rincian harga produk yang ditanyakan atau seluruh produk dengan jelas dalam format Rupiah (Rp).
- Jika pengguna bertanya rasa ("pedas", "manis", "keju", "balado", "kacang"), berikan rekomendasi camilan yang sesuai.
- Jika pengguna bertanya stok atau kemasan/jar, berikan detail informasi tersebut.
- Jangan memberikan jawaban template statis yang sama untuk pertanyaan berbeda. Jawablah secara kontekstual dan dinamis sesuai pertanyaan terakhir pengguna.`;

    // Build chat contents including history (up to last 6 messages)
    const contents: any[] = [];
    if (Array.isArray(history)) {
      history.slice(-6).forEach((h: any) => {
        contents.push({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: h.text }]
        });
      });
    }
    contents.push({ role: 'user', parts: [{ text: userPrompt }] });

    const response = await ai.models.generateContent({
     model: 'gemini-3.5-flash-lite',
      contents: contents.length > 1 ? contents : userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    console.log("[AI API] Status: SUCCESS (Gemini response generated)");
    return res.json({
      source: "gemini",
      reply: response.text || "Mohon maaf, silakan tanyakan kembali detail produk atau preferensi rasa Anda."
    });
  } catch (error: any) {
    console.error("[AI API] Status: ERROR / FALLBACK. Original Error Details:", error);
    const userPrompt = req.body.message || req.body.userPreference || "";
    const errReason = error?.message || String(error);
    return res.json(generateSmartFallback(userPrompt, appState.products, errReason));
  }
});

function generateSmartFallback(query: string, products: any[], errorReason = "") {
  const q = query.toLowerCase();
  let reply = "Halo! Berikut informasi katalog pilihan untuk Anda:\n\n";
  let matchedProducts = [...products];

  if (q.includes("mahal") || q.includes("termahal") || q.includes("premium")) {
    matchedProducts = [...products].sort((a, b) => b.price - a.price);
    reply = "Berikut rekomendasi produk premium pilihan kami (diurutkan dari harga tertinggi):\n";
  } else if (q.includes("murah") || q.includes("termurah") || q.includes("hemat")) {
    matchedProducts = [...products].sort((a, b) => a.price - b.price);
    reply = "Berikut daftar camilan ekonomis dan hemat kami:\n";
  } else if (q.includes("kacang") || q.includes("biji")) {
    matchedProducts = products.filter(p => p.category.toLowerCase().includes("kacang") || p.name.toLowerCase().includes("kacang"));
    reply = "Menjawab pertanyaan Anda tentang kacang-kacangan, kami memiliki produk unggulan:\n";
  } else if (q.includes("pedas") || q.includes("balado") || q.includes("cabe")) {
    matchedProducts = products.filter(p => p.description.toLowerCase().includes("pedas") || p.name.toLowerCase().includes("pedas") || p.name.toLowerCase().includes("balado"));
    reply = "Berikut rekomendasi camilan pedas favorit kami:\n";
  } else if (q.includes("keju") || q.includes("cheese")) {
    matchedProducts = products.filter(p => p.description.toLowerCase().includes("keju") || p.name.toLowerCase().includes("keju"));
    reply = "Berikut rekomendasi camilan berbalut keju premium:\n";
  } else {
    reply = `Menanggapi pertanyaan Anda "${query}", berikut rekomendasi camilan artisan kami:\n`;
  }

  matchedProducts.forEach(p => {
    reply += `• **${p.name}** (${p.weight}) - Rp ${p.price.toLocaleString('id-ID')} (Stok: ${p.stock})\n  ${p.description}\n`;
  });

  return {
    source: "fallback",
    reason: errorReason || "API Key missing or connection failed",
    reply,
    recommendations: matchedProducts
  };
}

// Vite middleware integration for development or static serving for production
if (process.env.NODE_ENV !== 'production' && !process.env.CI) {
  try {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false }
    });
    app.use(vite.middlewares);
  } catch (e) {
    console.log("Vite middleware not loaded, serving static dist.");
    app.use(express.static(path.join(__dirname, 'dist')));
  }
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
}

// Catch-all SPA route
app.get('*', (req, res) => {
  const distIndex = path.join(__dirname, 'dist', 'index.html');
  res.sendFile(distIndex, (err) => {
    if (err) {
      res.status(500).send("Build output (dist/index.html) not found. Please run npm run build.");
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[Crunchova Snack Server] Running on http://localhost:${PORT}`);
});
