import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_CATEGORIES,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_AI_SETTINGS,
  DEFAULT_PAGES
} from './src/data/defaultData.js';
import { Product, Category, HomepageSection, SiteSettings, AISettings, ContactInquiry, CustomPage, MediaItem } from './src/types/index.js';

// Local Dev Preview JSON Data Persistence Path (Not used on Hostinger PHP/MySQL production)
const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface AppStore {
  products: Product[];
  categories: Category[];
  sections: HomepageSection[];
  settings: SiteSettings;
  aiSettings: AISettings;
  pages: CustomPage[];
  inquiries: ContactInquiry[];
  media: MediaItem[];
}

function loadStore(): AppStore {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
      return {
        products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_PRODUCTS,
        categories: Array.isArray(parsed.categories) ? parsed.categories : DEFAULT_CATEGORIES,
        sections: Array.isArray(parsed.sections) ? parsed.sections : DEFAULT_HOMEPAGE_SECTIONS,
        settings: parsed.settings || DEFAULT_SITE_SETTINGS,
        aiSettings: parsed.aiSettings || DEFAULT_AI_SETTINGS,
        pages: Array.isArray(parsed.pages) ? parsed.pages : DEFAULT_PAGES,
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        media: Array.isArray(parsed.media) ? parsed.media : []
      };
    }
  } catch (err) {
    console.error('Error reading store file, initializing default:', err);
  }

  const initialStore: AppStore = {
    products: DEFAULT_PRODUCTS,
    categories: DEFAULT_CATEGORIES,
    sections: DEFAULT_HOMEPAGE_SECTIONS,
    settings: DEFAULT_SITE_SETTINGS,
    aiSettings: DEFAULT_AI_SETTINGS,
    pages: DEFAULT_PAGES,
    inquiries: [],
    media: []
  };

  saveStore(initialStore);
  return initialStore;
}

function saveStore(store: AppStore) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving store file:', err);
  }
}

function timingSafeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin_auth.json');

interface AdminAuthRecord {
  username: string;
  salt: string;
  hash: string;
}

function loadAdminAuthRecord(): AdminAuthRecord | null {
  try {
    if (fs.existsSync(ADMIN_AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf-8'));
      if (parsed?.username && parsed?.salt && parsed?.hash) {
        return parsed as AdminAuthRecord;
      }
    }
  } catch {
    // ignore malformed file
  }
  return null;
}

function saveAdminAuthRecord(username: string, password: string): AdminAuthRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const rec: AdminAuthRecord = { username, salt, hash };
  fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(rec, null, 2), 'utf-8');
  return rec;
}

function verifyPasswordAgainstScrypt(password: string, rec: AdminAuthRecord): boolean {
  const derived = crypto.scryptSync(password, rec.salt, 64);
  const expected = Buffer.from(rec.hash, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

let store = loadStore();
const activeAdminTokens = new Set<string>();

function getBearerToken(req: express.Request): string {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

function isAuthenticatedAdmin(req: express.Request): boolean {
  const token = getBearerToken(req);
  return token.length >= 32 && activeAdminTokens.has(token);
}

function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!isAuthenticatedAdmin(req)) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Valid admin session required' });
  }
  next();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  const apiRouter = express.Router();

  // Health check
  apiRouter.get('/health', (_req, res) => {
    res.json({ status: 'ok', brand: 'NORTH HAVEN', timestamp: new Date().toISOString() });
  });

  // First-Run Admin Password Setup Status
  apiRouter.get('/admin/setup-status', (_req, res) => {
    const envPass = process.env.ADMIN_PASSWORD || '';
    const record = loadAdminAuthRecord();
    res.json({ needsSetup: !envPass && !record });
  });

  // Atomic One-Time First-Run Admin Password Setup
  apiRouter.post('/admin/setup', (req, res) => {
    const envPass = process.env.ADMIN_PASSWORD || '';
    const existingRecord = loadAdminAuthRecord();
    if (envPass || existingRecord) {
      return res.status(403).json({ success: false, error: 'Administrator credentials are already configured.' });
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const username = typeof req.body?.username === 'string' && req.body.username.trim()
      ? req.body.username.trim()
      : 'admin';

    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters.' });
    }

    saveAdminAuthRecord(username, password);
    const token = crypto.randomBytes(32).toString('hex');
    activeAdminTokens.add(token);

    return res.status(201).json({
      success: true,
      token,
      user: { id: 1, username, role: 'admin' }
    });
  });

  // Admin Authentication
  apiRouter.post('/admin/login', (req, res) => {
    const { password, username } = req.body || {};
    const submittedUser = typeof username === 'string' && username.trim() ? username.trim() : 'admin';

    const record = loadAdminAuthRecord();
    if (record) {
      if (
        typeof password === 'string' &&
        submittedUser.toLowerCase() === record.username.toLowerCase() &&
        verifyPasswordAgainstScrypt(password, record)
      ) {
        const token = crypto.randomBytes(32).toString('hex');
        activeAdminTokens.add(token);
        return res.json({
          success: true,
          token,
          user: { id: 1, username: record.username, role: 'admin' }
        });
      }
      return res.status(401).json({ success: false, error: 'Invalid admin credentials' });
    }

    const expectedAdminUser = process.env.ADMIN_USERNAME || 'admin';
    const expectedPassword = process.env.ADMIN_PASSWORD || '';
    if (!expectedPassword) {
      return res.status(401).json({
        success: false,
        error: 'No admin password configured yet. Please complete First-Time Setup.'
      });
    }

    if (
      typeof password === 'string' &&
      submittedUser.toLowerCase() === expectedAdminUser.toLowerCase() &&
      timingSafeCompare(password, expectedPassword)
    ) {
      const token = crypto.randomBytes(32).toString('hex');
      activeAdminTokens.add(token);
      return res.json({
        success: true,
        token,
        user: { id: 1, username: expectedAdminUser, role: 'admin' }
      });
    }

    return res.status(401).json({ success: false, error: 'Invalid admin credentials' });
  });

  apiRouter.post('/admin/change-password', requireAdminAuth, (req, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters.' });
    }

    const record = loadAdminAuthRecord();
    const envPass = process.env.ADMIN_PASSWORD || '';
    const currentValid = record
      ? verifyPasswordAgainstScrypt(currentPassword, record)
      : (envPass.length > 0 && timingSafeCompare(currentPassword, envPass));

    if (!currentValid) {
      return res.status(401).json({ success: false, error: 'Current admin password is incorrect.' });
    }

    saveAdminAuthRecord(record?.username || process.env.ADMIN_USERNAME || 'admin', newPassword);
    return res.json({ success: true });
  });

  apiRouter.get('/admin/verify', requireAdminAuth, (_req, res) => {
    const record = loadAdminAuthRecord();
    res.json({ success: true, user: { id: 1, username: record?.username || process.env.ADMIN_USERNAME || 'admin', role: 'admin' } });
  });

  apiRouter.post('/admin/logout', requireAdminAuth, (req, res) => {
    const token = getBearerToken(req);
    activeAdminTokens.delete(token);
    res.json({ success: true });
  });

  // Site Settings, Header, Footer, Theme
  apiRouter.get('/settings', (_req, res) => {
    res.json(store.settings);
  });

  apiRouter.get('/header', (_req, res) => {
    res.json(store.settings.header || {});
  });

  apiRouter.get('/footer', (_req, res) => {
    res.json(store.settings.footer || {});
  });

  apiRouter.get('/theme', (_req, res) => {
    res.json(store.settings.theme || {});
  });

  apiRouter.put('/settings', requireAdminAuth, (req, res) => {
    store.settings = { ...store.settings, ...req.body };
    saveStore(store);
    res.json({ success: true, settings: store.settings });
  });

  apiRouter.put('/header', requireAdminAuth, (req, res) => {
    store.settings = { ...store.settings, header: req.body };
    saveStore(store);
    res.json({ success: true, settings: store.settings });
  });

  apiRouter.put('/footer', requireAdminAuth, (req, res) => {
    store.settings = { ...store.settings, footer: req.body };
    saveStore(store);
    res.json({ success: true, settings: store.settings });
  });

  apiRouter.put('/theme', requireAdminAuth, (req, res) => {
    store.settings = { ...store.settings, theme: req.body };
    saveStore(store);
    res.json({ success: true, settings: store.settings });
  });

  // Products
  apiRouter.get('/products', (req, res) => {
    const isAdmin = isAuthenticatedAdmin(req);
    const { category, subcategory, search, featured, bestseller, new: isNew } = req.query;
    let filtered = isAdmin ? [...store.products] : store.products.filter(p => p.published !== false);

    if (category) {
      const catLower = String(category).toLowerCase();
      filtered = filtered.filter(p => p.category.toLowerCase() === catLower || p.slug.toLowerCase() === catLower);
    }

    if (subcategory) {
      const subLower = String(subcategory).toLowerCase();
      filtered = filtered.filter(p => p.subcategory && p.subcategory.toLowerCase() === subLower);
    }

    if (featured === 'true') filtered = filtered.filter(p => p.isFeatured);
    if (bestseller === 'true') filtered = filtered.filter(p => p.isBestseller);
    if (isNew === 'true') filtered = filtered.filter(p => p.isNew);

    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }

    res.json(filtered);
  });

  apiRouter.get('/products/:slugOrId', (req, res) => {
    const isAdmin = isAuthenticatedAdmin(req);
    const term = req.params.slugOrId.toLowerCase();
    const product = store.products.find(
      p => (p.id.toLowerCase() === term || p.slug.toLowerCase() === term) && (isAdmin || p.published !== false)
    );
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  });

  apiRouter.post('/products', requireAdminAuth, (req, res) => {
    const newProduct: Product = {
      ...req.body,
      id: req.body.id || `nh-${Date.now()}`,
      slug: req.body.slug || String(req.body.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      published: req.body.published ?? true
    };
    const existingIdx = store.products.findIndex(p => p.id === newProduct.id);
    if (existingIdx !== -1) {
      store.products[existingIdx] = newProduct;
    } else {
      store.products.unshift(newProduct);
    }
    saveStore(store);
    res.status(201).json(newProduct);
  });

  apiRouter.put('/products/:id', requireAdminAuth, (req, res) => {
    const idx = store.products.findIndex(p => p.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    store.products[idx] = { ...store.products[idx], ...req.body, id: req.params.id };
    saveStore(store);
    res.json(store.products[idx]);
  });

  apiRouter.delete('/products/:id', requireAdminAuth, (req, res) => {
    store.products = store.products.filter(p => p.id !== req.params.id);
    saveStore(store);
    res.json({ success: true });
  });

  // Categories
  apiRouter.get('/categories', (_req, res) => {
    res.json([...store.categories].sort((a, b) => a.displayOrder - b.displayOrder));
  });

  apiRouter.post('/categories', requireAdminAuth, (req, res) => {
    if (Array.isArray(req.body)) {
      store.categories = req.body;
    } else {
      const idx = store.categories.findIndex(c => c.id === req.body.id);
      if (idx !== -1) {
        store.categories[idx] = { ...store.categories[idx], ...req.body };
      } else {
        store.categories.push({ ...req.body, id: req.body.id || `cat-${Date.now()}` });
      }
    }
    saveStore(store);
    res.json(store.categories);
  });

  apiRouter.delete('/categories/:id', requireAdminAuth, (req, res) => {
    store.categories = store.categories.filter(c => c.id !== req.params.id);
    saveStore(store);
    res.json({ success: true });
  });

  // Homepage Sections
  apiRouter.get('/sections', (_req, res) => {
    res.json([...store.sections].sort((a, b) => a.order - b.order));
  });

  apiRouter.put('/sections', requireAdminAuth, (req, res) => {
    if (Array.isArray(req.body)) {
      store.sections = req.body;
      saveStore(store);
      res.json(store.sections);
    } else {
      res.status(400).json({ error: 'Expected array of sections' });
    }
  });

  // Custom Pages
  apiRouter.get('/pages', (req, res) => {
    const isAdmin = isAuthenticatedAdmin(req);
    res.json(isAdmin ? store.pages : store.pages.filter(p => p.published));
  });

  apiRouter.get('/pages/:slug', (req, res) => {
    const isAdmin = isAuthenticatedAdmin(req);
    const page = store.pages.find(p => (p.slug === req.params.slug || p.id === req.params.slug) && (isAdmin || p.published));
    if (!page) return res.status(404).json({ error: 'Page not found' });
    res.json(page);
  });

  apiRouter.post('/pages', requireAdminAuth, (req, res) => {
    const pageData = req.body;
    const idx = store.pages.findIndex(p => p.id === pageData.id);
    if (idx !== -1) {
      store.pages[idx] = { ...store.pages[idx], ...pageData, updatedAt: new Date().toISOString() };
    } else {
      store.pages.push({
        ...pageData,
        id: pageData.id || `page-${Date.now()}`,
        slug: pageData.slug || String(pageData.title || 'page').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        updatedAt: new Date().toISOString()
      });
    }
    saveStore(store);
    res.json(store.pages);
  });

  apiRouter.delete('/pages/:id', requireAdminAuth, (req, res) => {
    store.pages = store.pages.filter(p => p.id !== req.params.id && p.slug !== req.params.id);
    saveStore(store);
    res.json({ success: true });
  });

  // Contact / Product Inquiries
  apiRouter.post('/inquiries', (req, res) => {
    if (!req.body?.name || !req.body?.phone) {
      return res.status(400).json({ success: false, error: 'Name and phone number are required' });
    }
    const inquiry: ContactInquiry = {
      id: `inq-${Date.now()}`,
      name: String(req.body.name).trim(),
      email: String(req.body.email || '').trim(),
      phone: String(req.body.phone).trim(),
      productInterest: String(req.body.productInterest || 'General Furniture Inquiry').trim(),
      message: String(req.body.message || '').trim(),
      createdAt: new Date().toISOString(),
      status: 'new'
    };
    store.inquiries.unshift(inquiry);
    saveStore(store);
    res.status(201).json({ success: true, message: 'Inquiry received successfully', inquiry });
  });

  apiRouter.get('/inquiries', requireAdminAuth, (_req, res) => {
    res.json(store.inquiries);
  });

  apiRouter.put('/inquiries/:id', requireAdminAuth, (req, res) => {
    const status = req.body?.status;
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const idx = store.inquiries.findIndex(i => i.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Inquiry not found' });
    store.inquiries[idx] = { ...store.inquiries[idx], status };
    saveStore(store);
    res.json({ success: true, inquiry: store.inquiries[idx] });
  });

  apiRouter.delete('/inquiries/:id', requireAdminAuth, (req, res) => {
    store.inquiries = store.inquiries.filter(i => i.id !== req.params.id);
    saveStore(store);
    res.json({ success: true });
  });

  // AI Concierge Settings
  apiRouter.get('/ai/settings', (_req, res) => {
    res.json(store.aiSettings);
  });

  apiRouter.put('/ai/settings', requireAdminAuth, (req, res) => {
    store.aiSettings = { ...store.aiSettings, ...req.body };
    saveStore(store);
    res.json(store.aiSettings);
  });

  // AI Product Concierge Route (using @google/genai with gemini-4-hydrogen)
  apiRouter.post('/ai/chat', async (req, res) => {
    try {
      const { message, conversationHistory } = req.body;

      if (!message) {
        return res.status(400).json({ error: 'Message parameter is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      const publishedProducts = store.products.filter(p => p.published !== false);

      if (!apiKey) {
        return res.json({
          reply: 'Welcome to North Haven Fine Furniture! Our flagship showroom is located at 120 Norfinch Dr, North York, ON. You can also chat directly with our team on WhatsApp (+1 438-985-7452) for custom orders.',
          recommendedProductIds: publishedProducts.slice(0, 3).map(p => p.id)
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const catalogSummary = publishedProducts.map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        subcategory: p.subcategory,
        material: p.material,
        dimensions: p.dimensions,
        availability: p.availability,
        shortDescription: p.shortDescription
      }));

      const systemPrompt = `${store.aiSettings.systemInstructions}

LIVE NORTH HAVEN PRODUCT CATALOG:
${JSON.stringify(catalogSummary, null, 2)}

INSTRUCTIONS FOR AI:
1. You are North Haven's luxury furniture showroom expert at 120 Norfinch Dr, North York, ON.
2. ONLY recommend real products from the live catalog above.
3. Include specific product names, materials, and exact dimensions in your answer.
4. If asked about prices or stock, mention availability and invite them to click the "BUY NOW -> WHATSAPP" button or call +1 438-985-7452.
5. When recommending products, append an array of recommended product IDs at the very end formatted as: [[RECOMMENDED_IDS: ["nh-101", "nh-103"]]]`;

      const contents: string[] = [];
      if (Array.isArray(conversationHistory)) {
        for (const msg of conversationHistory) {
          contents.push(`${msg.role === 'user' ? 'Customer' : 'North Haven AI'}: ${msg.content}`);
        }
      }
      contents.push(`Customer: ${message}`);

      const configuredAlias = store.aiSettings.modelAlias;
      const modelId = !configuredAlias || configuredAlias === 'gemini-3.6-flash' ? 'gemini-4-hydrogen' : configuredAlias;

      const response = await ai.models.generateContent({
        model: modelId,
        contents: contents.join('\n\n'),
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7
        }
      });

      let text = response.text || '';
      let recommendedProductIds: string[] = [];

      const match = text.match(/\[\[RECOMMENDED_IDS:\s*(\[.*?\])\]\]/);
      if (match) {
        try {
          recommendedProductIds = JSON.parse(match[1]);
        } catch (e) {
          console.error('Failed to parse recommended IDs:', e);
        }
        text = text.replace(/\[\[RECOMMENDED_IDS:\s*\[.*?\]\]\]/, '').trim();
      } else {
        const queryLower = String(message).toLowerCase();
        const matched = publishedProducts.filter(p =>
          queryLower.includes(p.category.toLowerCase()) ||
          queryLower.includes(p.name.toLowerCase()) ||
          (p.tags || []).some(t => queryLower.includes(t.toLowerCase()))
        ).slice(0, 3);
        recommendedProductIds = matched.map(p => p.id);
      }

      res.json({
        reply: text,
        recommendedProductIds
      });
    } catch (err) {
      console.error('AI Concierge error:', err);
      res.status(500).json({
        error: 'AI service temporarily unavailable',
        reply: 'Thank you for contacting North Haven Fine Furniture! Please browse our catalog or contact our North York showroom team on WhatsApp (+1 438-985-7452).'
      });
    }
  });

  // Media Library & Upload Routes
  apiRouter.get('/media', (_req, res) => {
    res.json(store.media);
  });

  apiRouter.post('/upload', requireAdminAuth, (req, res) => {
    const imageData = String(req.body?.image || req.body?.imageData || '');
    const displayName = String(req.body?.fileName || '').trim();
    if (!imageData) {
      return res.status(400).json({ success: false, error: 'No image data provided' });
    }

    const matches = imageData.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
    if (!matches) {
      return res.status(400).json({ success: false, error: 'Unsupported format. Only JPG, PNG, WEBP, and GIF uploads are allowed.' });
    }

    try {
      const ext = matches[1].toLowerCase() === 'jpeg' ? 'jpg' : matches[1].toLowerCase();
      const buffer = Buffer.from(matches[2], 'base64');
      if (buffer.length > 10 * 1024 * 1024) {
        return res.status(413).json({ success: false, error: 'Image exceeds 10MB limit' });
      }

      const dir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const safeName = `nh_img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const filePath = path.join(dir, safeName);
      fs.writeFileSync(filePath, buffer);

      const publicUrl = `/uploads/${safeName}`;
      const sizeKb = `${(buffer.length / 1024).toFixed(1)} KB`;
      const mediaItem: MediaItem = {
        id: `media-${Date.now()}`,
        name: displayName || safeName,
        url: publicUrl,
        size: sizeKb,
        type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
        createdAt: new Date().toISOString()
      };
      store.media.unshift(mediaItem);
      saveStore(store);

      res.status(201).json({ success: true, ...mediaItem, fileName: safeName });
    } catch (e) {
      console.error('Upload error:', e);
      res.status(500).json({ success: false, error: 'Failed to upload image' });
    }
  });

  apiRouter.delete('/media/:id', requireAdminAuth, (req, res) => {
    const target = store.media.find(m => m.id === req.params.id);
    if (target && target.url.startsWith('/uploads/')) {
      const diskPath = path.join(process.cwd(), 'public', 'uploads', path.basename(target.url));
      if (fs.existsSync(diskPath)) {
        fs.unlinkSync(diskPath);
      }
    }
    store.media = store.media.filter(m => m.id !== req.params.id);
    saveStore(store);
    res.json({ success: true });
  });

  // Hostinger Deployment Package Export (PHP API + Canonical MySQL SQL Dump)
  apiRouter.get('/export/hostinger', requireAdminAuth, (_req, res) => {
    let sqlDump = '';
    let phpApiIndex = '';

    try {
      const sqlPath = path.join(process.cwd(), 'database', 'north_haven_production.sql');
      if (fs.existsSync(sqlPath)) {
        sqlDump = fs.readFileSync(sqlPath, 'utf-8');
      }
      const phpPath = path.join(process.cwd(), 'api', 'index.php');
      if (fs.existsSync(phpPath)) {
        phpApiIndex = fs.readFileSync(phpPath, 'utf-8');
      }
    } catch (e) {
      console.error('Error reading export files:', e);
    }

    res.json({
      success: true,
      sqlDump,
      sqlSchemaDump: sqlDump,
      phpApiIndex,
      phpApiSkeleton: phpApiIndex,
      instructions:
        '1. Upload dist/ contents to public_html/.\n2. Import database/north_haven_production.sql in phpMyAdmin.\n3. Upload api/, api.php, and .htaccess to public_html/ and configure api/config.local.php with DB_PASS and GEMINI_API_KEY.'
    });
  });

  app.use('/api', apiRouter);

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.use(express.static(path.join(process.cwd(), 'public')));
  app.use('/uploads', express.static(uploadsDir));

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`North Haven local preview server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
