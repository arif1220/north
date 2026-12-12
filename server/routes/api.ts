import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { GoogleGenAI } from '@google/genai';
import {
  authenticateAdmin,
  authenticateCustomer,
  checkAuthRateLimit,
  claimFirstAdmin,
  clearAuthRateLimit,
  createUserByAdmin,
  deleteUserByAdmin,
  getAuthenticatedSession,
  getCustomerSession,
  hasConfiguredAdmin,
  isAuthenticatedAdmin,
  registerCustomer,
  requireAdminAuth,
  revokeAdminSession,
  updateAdminPassword,
  updateCustomerProfile,
  updateUserByAdmin
} from '../auth.js';
import {
  createInquiry,
  createOrderRecord,
  deleteCategoryById,
  deleteInquiryById,
  deleteMediaItemById,
  deleteOrderById,
  deletePageById,
  deleteProductById,
  exportFullDatabaseBackup,
  findMediaItemById,
  findOrderById,
  findPageBySlugOrId,
  findProductBySlugOrId,
  getAISettings,
  getDatabaseSummary,
  getSiteSettings,
  insertMediaItem,
  listAllUsers,
  listCategories,
  listHomepageSections,
  listInquiries,
  listMediaItems,
  listOrders,
  listOrdersByUserId,
  listPages,
  listProducts,
  logAIConversation,
  replaceAllCategories,
  replaceAllHomepageSections,
  saveAISettings,
  saveSiteSettings,
  updateInquiryStatusById,
  updateOrderRecord,
  upsertCategory,
  upsertPage,
  upsertProduct
} from '../db.js';
import {
  normalizeCategoryInput,
  normalizeHomepageSection,
  normalizeInquiryInput,
  normalizeOrderInput,
  normalizePageInput,
  normalizeProductInput,
  parseNumericPrice,
  sanitizeAISettings,
  sanitizeSafeUrl,
  sanitizeSiteSettings,
  sanitizeText,
  VALID_ORDER_STATUSES
} from '../validators.js';
import { MediaItem, OrderItem, OrderStatus } from '../../src/types/index.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

export function createApiRouter() {
  const router = express.Router();

  // Health & System Status
  router.get('/health', (_req, res) => {
    try {
      const summary = getDatabaseSummary();
      res.json({
        status: 'ok',
        brand: 'NORTH HAVEN',
        engine: summary.engine,
        products: summary.tables.products,
        categories: summary.tables.categories,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error('Health check failed:', err);
      res.status(500).json({ status: 'error', error: 'Database unavailable' });
    }
  });

  // ---- Admin Auth Routes ----
  router.get('/admin/setup-status', (_req, res) => {
    res.json({ needsSetup: !hasConfiguredAdmin() });
  });

  router.post('/admin/setup', (req, res) => {
    if (!checkAuthRateLimit(req)) {
      return res.status(429).json({ success: false, error: 'Too many authentication attempts. Please wait a few minutes.' });
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const username = typeof req.body?.username === 'string' && req.body.username.trim()
      ? req.body.username.trim()
      : 'admin';

    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters.' });
    }

    try {
      const { user, token } = claimFirstAdmin(username, password);
      clearAuthRateLimit(req);
      return res.status(201).json({ success: true, token, user });
    } catch (err: any) {
      if (err?.message === 'ALREADY_CONFIGURED') {
        return res.status(403).json({ success: false, error: 'Administrator credentials are already configured.' });
      }
      console.error('Admin setup error:', err);
      return res.status(500).json({ success: false, error: 'Could not complete administrator setup.' });
    }
  });

  router.post('/admin/login', (req, res) => {
    if (!checkAuthRateLimit(req)) {
      return res.status(429).json({ success: false, error: 'Too many login attempts. Please try again shortly.' });
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const username = typeof req.body?.username === 'string' ? req.body.username : 'admin';

    if (!hasConfiguredAdmin()) {
      return res.status(401).json({
        success: false,
        error: 'No admin password configured yet. Please complete First-Time Setup.'
      });
    }

    const result = authenticateAdmin(username, password);
    if (!result) {
      return res.status(401).json({ success: false, error: 'Invalid admin credentials' });
    }

    clearAuthRateLimit(req);
    return res.json({ success: true, token: result.token, user: result.user });
  });

  router.post('/admin/change-password', requireAdminAuth, (req, res) => {
    const session = getAuthenticatedSession(req);
    if (!session) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters.' });
    }

    const result = updateAdminPassword(session.userId, currentPassword, newPassword);
    if (!result.success) {
      return res.status(400).json({ success: false, error: 'error' in result ? result.error : 'Registration failed.' });
    }

    return res.json({ success: true });
  });

  router.get('/admin/verify', requireAdminAuth, (req, res) => {
    const session = getAuthenticatedSession(req);
    res.json({
      success: true,
      user: session ? { id: session.userId, username: session.username, role: session.role } : null
    });
  });

  router.post('/admin/logout', requireAdminAuth, (req, res) => {
    revokeAdminSession(req);
    res.json({ success: true });
  });

  // ---- Customer Account Auth ----
  router.post('/auth/register', (req, res) => {
    if (!checkAuthRateLimit(req)) {
      return res.status(429).json({ success: false, error: 'Too many requests. Please wait a few minutes.' });
    }
    const result = registerCustomer({
      name: String(req.body?.name || ''),
      email: String(req.body?.email || ''),
      phone: String(req.body?.phone || ''),
      password: String(req.body?.password || ''),
      address: typeof req.body?.address === 'string' ? req.body.address : '',
      city: typeof req.body?.city === 'string' ? req.body.city : '',
      province: typeof req.body?.province === 'string' ? req.body.province : 'ON'
    });
    if (!result.success) {
      return res.status(400).json({ success: false, error: 'error' in result ? result.error : 'Could not create user.' });
    }
    clearAuthRateLimit(req);
    return res.status(201).json({ success: true, user: result.user, token: result.token });
  });

  router.post('/auth/login', (req, res) => {
    if (!checkAuthRateLimit(req)) {
      return res.status(429).json({ success: false, error: 'Too many login attempts. Please try again shortly.' });
    }
    const identifier = String(req.body?.identifier || req.body?.email || req.body?.username || '');
    const password = String(req.body?.password || '');
    const result = authenticateCustomer(identifier, password);
    if (!result) {
      return res.status(401).json({ success: false, error: 'Invalid email, phone, or password.' });
    }
    clearAuthRateLimit(req);
    return res.json({ success: true, user: result.user, token: result.token });
  });

  router.get('/auth/me', (req, res) => {
    const customer = getCustomerSession(req);
    if (!customer) {
      return res.status(401).json({ success: false, error: 'Not signed in' });
    }
    const orders = listOrdersByUserId(customer.id);
    return res.json({ success: true, user: customer, orders });
  });

  router.put('/auth/me', (req, res) => {
    const customer = getCustomerSession(req);
    if (!customer) {
      return res.status(401).json({ success: false, error: 'Not signed in' });
    }
    const updated = updateCustomerProfile(customer.id, req.body || {});
    return res.json({ success: true, user: updated });
  });

  router.post('/auth/logout', (req, res) => {
    revokeAdminSession(req);
    return res.json({ success: true });
  });

  // ---- Admin Users Management ----
  router.get('/admin/users', requireAdminAuth, (_req, res) => {
    res.json(listAllUsers());
  });

  router.post('/admin/users', requireAdminAuth, (req, res) => {
    const result = createUserByAdmin(req.body || {});
    if (!result.success) {
      return res.status(400).json({ success: false, error: 'error' in result ? result.error : 'Could not create user.' });
    }
    return res.status(201).json({ success: true, user: result.user, users: result.users });
  });

  router.put('/admin/users/:id', requireAdminAuth, (req, res) => {
    const session = getAuthenticatedSession(req);
    const targetId = Number(req.params.id);
    if (!Number.isFinite(targetId)) {
      return res.status(400).json({ success: false, error: 'Invalid user ID' });
    }
    try {
      const result = updateUserByAdmin(targetId, req.body || {}, session?.userId || -1);
      if (!result.success) {
        return res.status(400).json({ success: false, error: 'error' in result ? result.error : 'Could not update user.' });
      }
      return res.json({ success: true, user: result.user, users: result.users });
    } catch (err: any) {
      if (err?.message === 'PASSWORD_TOO_SHORT') {
        return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
      }
      return res.status(500).json({ success: false, error: 'Failed to update user.' });
    }
  });

  router.delete('/admin/users/:id', requireAdminAuth, (req, res) => {
    const session = getAuthenticatedSession(req);
    const targetId = Number(req.params.id);
    if (!Number.isFinite(targetId)) {
      return res.status(400).json({ success: false, error: 'Invalid user ID' });
    }
    const result = deleteUserByAdmin(targetId, session?.userId || -1);
    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error || 'Failed to delete user.' });
    }
    return res.json({ success: true });
  });

  // ---- Website Orders (Cash on Delivery) ----
  router.post('/orders', (req, res) => {
    const customer = getCustomerSession(req);
    const order = normalizeOrderInput(req.body || {}, customer?.id ?? null);
    if (!order) {
      return res.status(400).json({
        success: false,
        error: 'Full name, phone number, delivery address, and at least one cart item are required.'
      });
    }
    createOrderRecord(order);
    return res.status(201).json({ success: true, order });
  });

  router.get('/orders', requireAdminAuth, (_req, res) => {
    res.json(listOrders());
  });

  router.post('/admin/orders', requireAdminAuth, (req, res) => {
    const userId = req.body?.userId ? Number(req.body.userId) : null;
    const order = normalizeOrderInput(req.body || {}, Number.isFinite(userId) ? userId : null);
    if (!order) {
      return res.status(400).json({
        success: false,
        error: 'Customer name, phone, delivery address, and at least one item are required.'
      });
    }
    createOrderRecord(order);
    return res.status(201).json({ success: true, order });
  });

  router.put('/orders/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id);
    const existing = findOrderById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    const nextStatus = req.body?.status;
    if (nextStatus !== undefined && !VALID_ORDER_STATUSES.has(nextStatus as OrderStatus)) {
      return res.status(400).json({ success: false, error: 'Invalid order status' });
    }

    let sanitizedItems: OrderItem[] | undefined;
    if (Array.isArray(req.body?.items)) {
      sanitizedItems = [];
      for (const raw of req.body.items) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, unknown>;
        const name = sanitizeText(item.name, 200);
        if (!name) continue;
        const qty = Math.max(1, Math.min(99, Math.floor(Number(item.quantity) || 1)));
        const unitPrice = parseNumericPrice(
          (item.unitPrice as number | string | undefined) ?? (item.price as string | undefined)
        );
        sanitizedItems.push({
          productId: sanitizeText(item.productId, 100) || `custom-${sanitizedItems.length + 1}`,
          name,
          sku: sanitizeText(item.sku, 80) || 'NH-ITEM',
          image: sanitizeSafeUrl(item.image, '/assets/images/hero_luna_sectional_1796358996933.jpg'),
          price: sanitizeText(item.price, 60) || (unitPrice > 0 ? `$${unitPrice.toLocaleString()}` : '$0'),
          unitPrice,
          quantity: qty,
          selectedVariant: sanitizeText(item.selectedVariant, 120) || undefined
        });
      }
      if (sanitizedItems.length === 0) {
        return res.status(400).json({ success: false, error: 'Order must contain at least one item' });
      }
    }

    const updated = updateOrderRecord(existing.id, {
      customerName: typeof req.body?.customerName === 'string' ? sanitizeText(req.body.customerName, 140) : undefined,
      customerPhone: typeof req.body?.customerPhone === 'string' ? sanitizeText(req.body.customerPhone, 60) : undefined,
      customerEmail: typeof req.body?.customerEmail === 'string' ? sanitizeText(req.body.customerEmail, 160) : undefined,
      deliveryAddress: typeof req.body?.deliveryAddress === 'string' ? sanitizeText(req.body.deliveryAddress, 300) : undefined,
      city: typeof req.body?.city === 'string' ? sanitizeText(req.body.city, 120) : undefined,
      province: typeof req.body?.province === 'string' ? sanitizeText(req.body.province, 60) : undefined,
      postalCode: typeof req.body?.postalCode === 'string' ? sanitizeText(req.body.postalCode, 30) : undefined,
      status: nextStatus as OrderStatus | undefined,
      notes: typeof req.body?.notes === 'string' ? sanitizeText(req.body.notes, 1000) : undefined,
      items: sanitizedItems
    });
    return res.json({ success: true, order: updated });
  });

  router.delete('/orders/:id', requireAdminAuth, (req, res) => {
    deleteOrderById(String(req.params.id));
    res.json({ success: true });
  });

  // ---- Site Settings, Header, Footer, Theme ----
  router.get('/settings', (_req, res) => {
    res.json(getSiteSettings());
  });

  router.get('/header', (_req, res) => {
    res.json(getSiteSettings().header || {});
  });

  router.get('/footer', (_req, res) => {
    res.json(getSiteSettings().footer || {});
  });

  router.get('/theme', (_req, res) => {
    res.json(getSiteSettings().theme || {});
  });

  router.put('/settings', requireAdminAuth, (req, res) => {
    const updated = saveSiteSettings(sanitizeSiteSettings(getSiteSettings(), req.body || {}));
    res.json({ success: true, settings: updated });
  });

  router.put('/header', requireAdminAuth, (req, res) => {
    const current = getSiteSettings();
    const updated = saveSiteSettings(sanitizeSiteSettings(current, { header: req.body || {} }));
    res.json({ success: true, settings: updated });
  });

  router.put('/footer', requireAdminAuth, (req, res) => {
    const current = getSiteSettings();
    const updated = saveSiteSettings(sanitizeSiteSettings(current, { footer: req.body || {} }));
    res.json({ success: true, settings: updated });
  });

  router.put('/theme', requireAdminAuth, (req, res) => {
    const current = getSiteSettings();
    const updated = saveSiteSettings(sanitizeSiteSettings(current, { theme: req.body || {} }));
    res.json({ success: true, settings: updated });
  });

  // ---- Products ----
  router.get('/products', (req, res) => {
    const isAdmin = isAuthenticatedAdmin(req);
    const { category, subcategory, search, featured, bestseller, new: isNew } = req.query;
    let filtered = listProducts(isAdmin);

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

  router.get('/products/:slugOrId', (req, res) => {
    const isAdmin = isAuthenticatedAdmin(req);
    const product = findProductBySlugOrId(String(req.params.slugOrId || ''), isAdmin);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  });

  router.post('/products', requireAdminAuth, (req, res) => {
    const existing = req.body?.id ? findProductBySlugOrId(String(req.body.id), true) ?? undefined : undefined;
    const product = normalizeProductInput(req.body || {}, existing);
    upsertProduct(product);
    res.status(201).json(product);
  });

  router.put('/products/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id);
    const existing = findProductBySlugOrId(id, true);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const updated = normalizeProductInput({ ...(req.body || {}), id }, existing);
    upsertProduct(updated);
    res.json(updated);
  });

  router.delete('/products/:id', requireAdminAuth, (req, res) => {
    deleteProductById(String(req.params.id));
    res.json({ success: true });
  });

  // ---- Categories ----
  router.get('/categories', (_req, res) => {
    res.json(listCategories());
  });

  router.post('/categories', requireAdminAuth, (req, res) => {
    if (Array.isArray(req.body)) {
      const updated = replaceAllCategories(req.body.map((c, idx) => normalizeCategoryInput(c, idx)));
      return res.json(updated);
    }
    const clean = normalizeCategoryInput(req.body || {});
    const updated = upsertCategory(clean);
    return res.json(updated);
  });

  router.delete('/categories/:id', requireAdminAuth, (req, res) => {
    deleteCategoryById(String(req.params.id));
    res.json({ success: true });
  });

  // ---- Homepage Sections ----
  router.get('/sections', (_req, res) => {
    res.json(listHomepageSections());
  });

  router.put('/sections', requireAdminAuth, (req, res) => {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Expected array of sections' });
    }
    const updated = replaceAllHomepageSections(req.body.map((s, idx) => normalizeHomepageSection(s, idx)));
    return res.json(updated);
  });

  // ---- Custom Pages ----
  router.get('/pages', (req, res) => {
    res.json(listPages(isAuthenticatedAdmin(req)));
  });

  router.get('/pages/:slug', (req, res) => {
    const page = findPageBySlugOrId(String(req.params.slug), isAuthenticatedAdmin(req));
    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }
    res.json(page);
  });

  router.post('/pages', requireAdminAuth, (req, res) => {
    const existing = req.body?.id ? findPageBySlugOrId(String(req.body.id), true) ?? undefined : undefined;
    const clean = normalizePageInput(req.body || {}, existing);
    const pages = upsertPage(clean);
    res.json(pages);
  });

  router.delete('/pages/:id', requireAdminAuth, (req, res) => {
    deletePageById(String(req.params.id));
    res.json({ success: true });
  });

  // ---- Inquiries ----
  router.post('/inquiries', (req, res) => {
    const inquiry = normalizeInquiryInput(req.body || {});
    if (!inquiry) {
      return res.status(400).json({ success: false, error: 'Name and phone number are required' });
    }
    createInquiry(inquiry);
    res.status(201).json({ success: true, message: 'Inquiry received successfully', inquiry });
  });

  router.get('/inquiries', requireAdminAuth, (_req, res) => {
    res.json(listInquiries());
  });

  router.put('/inquiries/:id', requireAdminAuth, (req, res) => {
    const status = req.body?.status;
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const updated = updateInquiryStatusById(String(req.params.id), status);
    if (!updated) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    res.json({ success: true, inquiry: updated });
  });

  router.delete('/inquiries/:id', requireAdminAuth, (req, res) => {
    deleteInquiryById(String(req.params.id));
    res.json({ success: true });
  });

  // ---- AI Concierge ----
  router.get('/ai/settings', (_req, res) => {
    res.json(getAISettings());
  });

  router.put('/ai/settings', requireAdminAuth, (req, res) => {
    const updated = saveAISettings(sanitizeAISettings(getAISettings(), req.body || {}));
    res.json(updated);
  });

  router.post('/ai/chat', async (req, res) => {
    try {
      const userMessage = sanitizeText(req.body?.message, 2000);
      const conversationHistory = Array.isArray(req.body?.conversationHistory) ? req.body.conversationHistory : [];

      if (!userMessage) {
        return res.status(400).json({ error: 'Message parameter is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      const publishedProducts = listProducts(false);
      const aiConfig = getAISettings();

      if (!apiKey) {
        const fallbackIds = publishedProducts.slice(0, 3).map(p => p.id);
        const fallbackReply =
          'Welcome to North Haven Fine Furniture! Add any furniture or mattress to your website Cart to book with Cash on Delivery (Free Delivery Canada Wide). For Customer Support only, reach our team on WhatsApp (+1 438-985-7452) or visit 120 Norfinch Dr, North York.';
        logAIConversation(userMessage, fallbackReply, fallbackIds);
        return res.json({ reply: fallbackReply, recommendedProductIds: fallbackIds });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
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

      const systemPrompt = `${aiConfig.systemInstructions}

LIVE NORTH HAVEN PRODUCT CATALOG:
${JSON.stringify(catalogSummary, null, 2)}

INSTRUCTIONS FOR AI:
1. You are North Haven's luxury furniture showroom expert at 120 Norfinch Dr, North York, ON.
2. ONLY recommend real products from the live catalog above.
3. Include specific product names, materials, and exact dimensions in your answer.
4. Orders are booked strictly on our website via "Add to Cart" -> "Book Order · Cash on Delivery" with Free Delivery Canada Wide. WhatsApp (+1 438-985-7452) is strictly for Customer Support only—never instruct customers to place orders on WhatsApp.
5. When recommending products, append an array of recommended product IDs at the very end formatted as: [[RECOMMENDED_IDS: ["nh-101", "nh-103"]]]`;

      const contents: string[] = [];
      for (const msg of conversationHistory.slice(-12)) {
        if (msg && typeof msg.content === 'string') {
          contents.push(`${msg.role === 'user' ? 'Customer' : 'North Haven AI'}: ${sanitizeText(msg.content, 2000)}`);
        }
      }
      contents.push(`Customer: ${userMessage}`);

      const configuredAlias = aiConfig.modelAlias;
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
          const parsedIds = JSON.parse(match[1]);
          if (Array.isArray(parsedIds)) {
            recommendedProductIds = parsedIds.filter(id => typeof id === 'string');
          }
        } catch (err) {
          console.error('Failed to parse recommended IDs:', err);
        }
        text = text.replace(/\[\[RECOMMENDED_IDS:\s*\[.*?\]\]\]/, '').trim();
      } else {
        const queryLower = userMessage.toLowerCase();
        recommendedProductIds = publishedProducts
          .filter(
            p =>
              queryLower.includes(p.category.toLowerCase()) ||
              queryLower.includes(p.name.toLowerCase()) ||
              (p.tags || []).some(t => queryLower.includes(t.toLowerCase()))
          )
          .slice(0, 3)
          .map(p => p.id);
      }

      logAIConversation(userMessage, text, recommendedProductIds);
      res.json({ reply: text, recommendedProductIds });
    } catch (err) {
      console.error('AI Concierge error:', err);
      res.status(500).json({
        error: 'AI service temporarily unavailable',
        reply: 'Thank you for contacting North Haven Fine Furniture! You can book any piece directly on our website with Cash on Delivery, or reach WhatsApp Customer Support (+1 438-985-7452) for assistance.'
      });
    }
  });

  // ---- Media Library & Confined File Uploads ----
  router.get('/media', (_req, res) => {
    res.json(listMediaItems());
  });

  router.post('/upload', requireAdminAuth, (req, res) => {
    const imageData = String(req.body?.image || req.body?.imageData || '');
    const displayName = sanitizeText(req.body?.fileName, 140);
    if (!imageData) {
      return res.status(400).json({ success: false, error: 'No image data provided' });
    }

    const matches = imageData.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
    if (!matches) {
      return res.status(400).json({
        success: false,
        error: 'Unsupported format. Only JPG, PNG, WEBP, and GIF uploads are allowed.'
      });
    }

    try {
      const ext = matches[1].toLowerCase() === 'jpeg' ? 'jpg' : matches[1].toLowerCase();
      const buffer = Buffer.from(matches[2], 'base64');
      if (buffer.length > 10 * 1024 * 1024) {
        return res.status(413).json({ success: false, error: 'Image exceeds 10MB limit' });
      }

      if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      }

      const safeName = `nh_img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const resolvedPath = path.resolve(UPLOADS_DIR, safeName);
      if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
        return res.status(400).json({ success: false, error: 'Invalid upload destination' });
      }

      fs.writeFileSync(resolvedPath, buffer);

      const mediaItem: MediaItem = {
        id: `media-${Date.now()}`,
        name: displayName || safeName,
        url: `/uploads/${safeName}`,
        size: `${(buffer.length / 1024).toFixed(1)} KB`,
        type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
        createdAt: new Date().toISOString()
      };
      insertMediaItem(mediaItem);

      res.status(201).json({ success: true, ...mediaItem, fileName: safeName });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({ success: false, error: 'Failed to upload image' });
    }
  });

  router.delete('/media/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id);
    const target = findMediaItemById(id);
    if (target && target.url.startsWith('/uploads/')) {
      const safeFile = path.basename(target.url);
      const resolvedPath = path.resolve(UPLOADS_DIR, safeFile);
      if (resolvedPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }
    }
    deleteMediaItemById(id);
    res.json({ success: true });
  });

  // ---- SQLite Database Summary & Full JSON Backup ----
  router.get('/backup/status', requireAdminAuth, (_req, res) => {
    res.json({ success: true, ...getDatabaseSummary() });
  });

  router.get('/backup/export', requireAdminAuth, (_req, res) => {
    res.json({ success: true, backup: exportFullDatabaseBackup() });
  });

  return router;
}
