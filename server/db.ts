import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  DEFAULT_AI_SETTINGS,
  DEFAULT_CATEGORIES,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_PAGES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS
} from '../src/data/defaultData.js';
import {
  AISettings,
  Category,
  ContactInquiry,
  CustomPage,
  HomepageSection,
  MediaItem,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  SiteSettings,
  UserAccount
} from '../src/types/index.js';
import {
  normalizeCategoryInput,
  normalizeHomepageSection,
  normalizePageInput,
  normalizeProductInput,
  safeJsonParse
} from './validators.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'north_haven.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA busy_timeout = 5000;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    province TEXT NOT NULL DEFAULT 'ON',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    status TEXT NOT NULL DEFAULT 'active',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    username TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_number TEXT NOT NULL UNIQUE,
    user_id INTEGER,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    delivery_address TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT '',
    province TEXT NOT NULL DEFAULT 'ON',
    postal_code TEXT NOT NULL DEFAULT '',
    payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
    items_json TEXT NOT NULL DEFAULT '[]',
    subtotal REAL NOT NULL DEFAULT 0,
    delivery_fee REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    subcategories_json TEXT NOT NULL DEFAULT '[]',
    display_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    sku TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    subcategory TEXT,
    description TEXT NOT NULL DEFAULT '',
    short_description TEXT NOT NULL DEFAULT '',
    price TEXT,
    material TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT '',
    finish TEXT NOT NULL DEFAULT '',
    dimensions TEXT NOT NULL DEFAULT '',
    features_json TEXT NOT NULL DEFAULT '[]',
    specifications_json TEXT NOT NULL DEFAULT '{}',
    availability TEXT NOT NULL DEFAULT 'In Stock',
    lead_time TEXT NOT NULL DEFAULT 'In Stock',
    image TEXT NOT NULL DEFAULT '',
    gallery_json TEXT NOT NULL DEFAULT '[]',
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_bestseller INTEGER NOT NULL DEFAULT 0,
    is_new INTEGER NOT NULL DEFAULT 0,
    published INTEGER NOT NULL DEFAULT 1,
    tags_json TEXT NOT NULL DEFAULT '[]',
    seo_title TEXT,
    seo_description TEXT,
    sort_index INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS homepage_sections (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    subtitle TEXT,
    content TEXT,
    image TEXT,
    button_text TEXT,
    button_url TEXT,
    secondary_button_text TEXT,
    secondary_button_url TEXT,
    enabled INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pages (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    content TEXT,
    blocks_json TEXT,
    draft_blocks_json TEXT,
    seo_title TEXT,
    seo_description TEXT,
    meta_description TEXT,
    published INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    settings_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ai_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    settings_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    size TEXT,
    type TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL,
    product_interest TEXT NOT NULL DEFAULT 'General Furniture Inquiry',
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ai_conversations (
    id TEXT PRIMARY KEY,
    user_message TEXT NOT NULL,
    ai_reply TEXT NOT NULL,
    recommended_ids_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
  CREATE INDEX IF NOT EXISTS idx_products_published ON products(published);
  CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at);
  CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
`);

// Safe additive migration for existing SQLite databases created prior to customer profile columns
(() => {
  const cols = new Set(
    (db.prepare('PRAGMA table_info(users)').all() as unknown as { name: string }[]).map(c => c.name)
  );
  const additions: [string, string][] = [
    ['name', "TEXT NOT NULL DEFAULT ''"],
    ['email', "TEXT NOT NULL DEFAULT ''"],
    ['phone', "TEXT NOT NULL DEFAULT ''"],
    ['address', "TEXT NOT NULL DEFAULT ''"],
    ['city', "TEXT NOT NULL DEFAULT ''"],
    ['province', "TEXT NOT NULL DEFAULT 'ON'"],
    ['status', "TEXT NOT NULL DEFAULT 'active'"],
    ['notes', "TEXT NOT NULL DEFAULT ''"]
  ];
  for (const [col, def] of additions) {
    if (!cols.has(col)) {
      db.exec(`ALTER TABLE users ADD COLUMN ${col} ${def};`);
    }
  }
})();

export function runInTransaction<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  subcategory: string | null;
  description: string;
  short_description: string;
  price: string | null;
  material: string;
  color: string;
  finish: string;
  dimensions: string;
  features_json: string;
  specifications_json: string;
  availability: string;
  lead_time: string;
  image: string;
  gallery_json: string;
  is_featured: number;
  is_bestseller: number;
  is_new: number;
  published: number;
  tags_json: string;
  seo_title: string | null;
  seo_description: string | null;
}

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    category: row.category,
    subcategory: row.subcategory || undefined,
    description: row.description,
    shortDescription: row.short_description,
    price: row.price || undefined,
    material: row.material,
    color: row.color,
    finish: row.finish,
    dimensions: row.dimensions,
    features: safeJsonParse<string[]>(row.features_json, []),
    specifications: safeJsonParse<Record<string, string>>(row.specifications_json, {}),
    availability: (row.availability as Product['availability']) || 'In Stock',
    leadTime: row.lead_time,
    image: row.image,
    gallery: safeJsonParse<string[]>(row.gallery_json, []),
    isFeatured: Boolean(row.is_featured),
    isNew: Boolean(row.is_new),
    isBestseller: Boolean(row.is_bestseller),
    published: Boolean(row.published),
    tags: safeJsonParse<string[]>(row.tags_json, []),
    seoTitle: row.seo_title || undefined,
    seoDescription: row.seo_description || undefined
  };
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  subcategories_json: string;
  display_order: number;
}

function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: row.image,
    subcategories: safeJsonParse<string[]>(row.subcategories_json, []),
    displayOrder: row.display_order
  };
}

interface SectionRow {
  id: string;
  type: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image: string | null;
  button_text: string | null;
  button_url: string | null;
  secondary_button_text: string | null;
  secondary_button_url: string | null;
  enabled: number;
  sort_order: number;
}

function mapSectionRow(row: SectionRow): HomepageSection {
  return {
    id: row.id,
    type: row.type as HomepageSection['type'],
    title: row.title,
    subtitle: row.subtitle ?? undefined,
    content: row.content ?? undefined,
    image: row.image ?? undefined,
    buttonText: row.button_text ?? undefined,
    buttonUrl: row.button_url ?? undefined,
    secondaryButtonText: row.secondary_button_text ?? undefined,
    secondaryButtonUrl: row.secondary_button_url ?? undefined,
    enabled: Boolean(row.enabled),
    order: row.sort_order
  };
}

interface PageRow {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  blocks_json: string | null;
  draft_blocks_json: string | null;
  seo_title: string | null;
  seo_description: string | null;
  meta_description: string | null;
  published: number;
  updated_at: string;
}

function mapPageRow(row: PageRow): CustomPage {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    content: row.content ?? undefined,
    blocks: row.blocks_json ? safeJsonParse(row.blocks_json, undefined) : undefined,
    draftBlocks: row.draft_blocks_json ? safeJsonParse(row.draft_blocks_json, undefined) : undefined,
    seoTitle: row.seo_title ?? undefined,
    seoDescription: row.seo_description ?? undefined,
    metaDescription: row.meta_description ?? undefined,
    published: Boolean(row.published),
    updatedAt: row.updated_at
  };
}

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  product_interest: string;
  message: string;
  status: string;
  created_at: string;
}

function mapInquiryRow(row: InquiryRow): ContactInquiry {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    productInterest: row.product_interest,
    message: row.message,
    status: (row.status as ContactInquiry['status']) || 'new',
    createdAt: row.created_at
  };
}

const insertProductStmt = db.prepare(`
  INSERT INTO products (
    id, name, slug, sku, category, subcategory, description, short_description,
    price, material, color, finish, dimensions, features_json, specifications_json,
    availability, lead_time, image, gallery_json, is_featured, is_bestseller,
    is_new, published, tags_json, seo_title, seo_description, sort_index, created_at, updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?
  )
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    slug = excluded.slug,
    sku = excluded.sku,
    category = excluded.category,
    subcategory = excluded.subcategory,
    description = excluded.description,
    short_description = excluded.short_description,
    price = excluded.price,
    material = excluded.material,
    color = excluded.color,
    finish = excluded.finish,
    dimensions = excluded.dimensions,
    features_json = excluded.features_json,
    specifications_json = excluded.specifications_json,
    availability = excluded.availability,
    lead_time = excluded.lead_time,
    image = excluded.image,
    gallery_json = excluded.gallery_json,
    is_featured = excluded.is_featured,
    is_bestseller = excluded.is_bestseller,
    is_new = excluded.is_new,
    published = excluded.published,
    tags_json = excluded.tags_json,
    seo_title = excluded.seo_title,
    seo_description = excluded.seo_description,
    updated_at = excluded.updated_at
`);

const insertCategoryStmt = db.prepare(`
  INSERT INTO categories (id, name, slug, description, image, subcategories_json, display_order, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    slug = excluded.slug,
    description = excluded.description,
    image = excluded.image,
    subcategories_json = excluded.subcategories_json,
    display_order = excluded.display_order,
    updated_at = excluded.updated_at
`);

const insertSectionStmt = db.prepare(`
  INSERT INTO homepage_sections (
    id, type, title, subtitle, content, image, button_text, button_url,
    secondary_button_text, secondary_button_url, enabled, sort_order, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    type = excluded.type,
    title = excluded.title,
    subtitle = excluded.subtitle,
    content = excluded.content,
    image = excluded.image,
    button_text = excluded.button_text,
    button_url = excluded.button_url,
    secondary_button_text = excluded.secondary_button_text,
    secondary_button_url = excluded.secondary_button_url,
    enabled = excluded.enabled,
    sort_order = excluded.sort_order,
    updated_at = excluded.updated_at
`);

const insertPageStmt = db.prepare(`
  INSERT INTO pages (
    id, title, slug, content, blocks_json, draft_blocks_json,
    seo_title, seo_description, meta_description, published, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title = excluded.title,
    slug = excluded.slug,
    content = excluded.content,
    blocks_json = excluded.blocks_json,
    draft_blocks_json = excluded.draft_blocks_json,
    seo_title = excluded.seo_title,
    seo_description = excluded.seo_description,
    meta_description = excluded.meta_description,
    published = excluded.published,
    updated_at = excluded.updated_at
`);

function seedInitialDataIfEmpty() {
  const now = new Date().toISOString();
  const catCount = (db.prepare('SELECT COUNT(*) AS count FROM categories').get() as { count: number }).count;
  const prodCount = (db.prepare('SELECT COUNT(*) AS count FROM products').get() as { count: number }).count;
  const secCount = (db.prepare('SELECT COUNT(*) AS count FROM homepage_sections').get() as { count: number }).count;
  const pageCount = (db.prepare('SELECT COUNT(*) AS count FROM pages').get() as { count: number }).count;
  const siteSet = db.prepare('SELECT settings_json FROM site_settings WHERE id = 1').get() as { settings_json?: string } | undefined;
  const aiSet = db.prepare('SELECT settings_json FROM ai_settings WHERE id = 1').get() as { settings_json?: string } | undefined;

  runInTransaction(() => {
    // Seed or upgrade categories when initial or upgrading from pre-catalog DB
    if (catCount === 0 || prodCount < 100) {
      const existingCatIds = new Set(
        (db.prepare('SELECT id FROM categories').all() as unknown as { id: string }[]).map((r) => r.id)
      );
      DEFAULT_CATEGORIES.forEach((cat, idx) => {
        if (!existingCatIds.has(cat.id) || cat.id === 'cat-2') {
          const clean = normalizeCategoryInput(cat, idx);
          insertCategoryStmt.run(
            clean.id,
            clean.name,
            clean.slug,
            clean.description,
            clean.image,
            JSON.stringify(clean.subcategories),
            clean.displayOrder,
            now
          );
        }
      });
    }

    // Seed all 570 products if empty or upgrading from legacy 37-product seed
    if (prodCount === 0 || prodCount < 100) {
      const existingProdIds = new Set(
        (db.prepare('SELECT id FROM products').all() as unknown as { id: string }[]).map((r) => r.id)
      );
      DEFAULT_PRODUCTS.forEach((prod, idx) => {
        if (existingProdIds.has(prod.id)) return;
        const clean = normalizeProductInput(prod);
        insertProductStmt.run(
          clean.id,
          clean.name,
          clean.slug,
          clean.sku,
          clean.category,
          clean.subcategory ?? null,
          clean.description,
          clean.shortDescription,
          clean.price ?? null,
          clean.material,
          clean.color,
          clean.finish,
          clean.dimensions,
          JSON.stringify(clean.features),
          JSON.stringify(clean.specifications),
          clean.availability,
          clean.leadTime,
          clean.image,
          JSON.stringify(clean.gallery),
          clean.isFeatured ? 1 : 0,
          clean.isBestseller ? 1 : 0,
          clean.isNew ? 1 : 0,
          clean.published ? 1 : 0,
          JSON.stringify(clean.tags),
          clean.seoTitle ?? null,
          clean.seoDescription ?? null,
          idx + 1,
          now,
          now
        );
      });
    }

    if (secCount === 0) {
      DEFAULT_HOMEPAGE_SECTIONS.forEach((sec, idx) => {
        const clean = normalizeHomepageSection(sec, idx);
        insertSectionStmt.run(
          clean.id,
          clean.type,
          clean.title,
          clean.subtitle ?? null,
          clean.content ?? null,
          clean.image ?? null,
          clean.buttonText ?? null,
          clean.buttonUrl ?? null,
          clean.secondaryButtonText ?? null,
          clean.secondaryButtonUrl ?? null,
          clean.enabled ? 1 : 0,
          clean.order,
          now
        );
      });
    } else {
      if (prodCount < 100) {
        const hasMattressSec = db.prepare("SELECT id FROM homepage_sections WHERE id = 'sec-mattresses' OR type = 'mattresses'").get();
        if (!hasMattressSec) {
          const mattressSec = DEFAULT_HOMEPAGE_SECTIONS.find((s) => s.id === 'sec-mattresses');
          if (mattressSec) {
            db.prepare('UPDATE homepage_sections SET sort_order = sort_order + 1 WHERE sort_order >= 3').run();
            const clean = normalizeHomepageSection(mattressSec, 2);
            insertSectionStmt.run(
              clean.id,
              clean.type,
              clean.title,
              clean.subtitle ?? null,
              clean.content ?? null,
              clean.image ?? null,
              clean.buttonText ?? null,
              clean.buttonUrl ?? null,
              clean.secondaryButtonText ?? null,
              clean.secondaryButtonUrl ?? null,
              clean.enabled ? 1 : 0,
              clean.order,
              now
            );
          }
        }
      }

      const hasChristmasSec = db
        .prepare("SELECT id FROM homepage_sections WHERE id = 'sec-christmas-3d' OR type = 'christmas_3d_banner'")
        .get();
      if (!hasChristmasSec) {
        const christmasSec = DEFAULT_HOMEPAGE_SECTIONS.find((s) => s.id === 'sec-christmas-3d');
        if (christmasSec) {
          db.prepare('UPDATE homepage_sections SET sort_order = sort_order + 1 WHERE sort_order >= 2').run();
          const clean = normalizeHomepageSection(christmasSec, 1);
          insertSectionStmt.run(
            clean.id,
            clean.type,
            clean.title,
            clean.subtitle ?? null,
            clean.content ?? null,
            clean.image ?? null,
            clean.buttonText ?? null,
            clean.buttonUrl ?? null,
            clean.secondaryButtonText ?? null,
            clean.secondaryButtonUrl ?? null,
            clean.enabled ? 1 : 0,
            clean.order,
            now
          );
        }
      }
    }

    if (pageCount === 0) {
      DEFAULT_PAGES.forEach((page) => {
        const clean = normalizePageInput(page);
        insertPageStmt.run(
          clean.id,
          clean.title,
          clean.slug,
          clean.content ?? null,
          clean.blocks ? JSON.stringify(clean.blocks) : null,
          clean.draftBlocks ? JSON.stringify(clean.draftBlocks) : null,
          clean.seoTitle ?? null,
          clean.seoDescription ?? null,
          clean.metaDescription ?? null,
          clean.published ? 1 : 0,
          clean.updatedAt
        );
      });
    }

    if (!siteSet) {
      db.prepare('INSERT INTO site_settings (id, settings_json, updated_at) VALUES (1, ?, ?)').run(
        JSON.stringify(DEFAULT_SITE_SETTINGS),
        now
      );
    } else {
      const currentSettings = safeJsonParse<SiteSettings>(siteSet.settings_json, DEFAULT_SITE_SETTINGS);
      let changed = false;
      if (!currentSettings.header?.announcementText || currentSettings.header.announcementText.includes('|') || /canada\s*wide/i.test(currentSettings.header.announcementText)) {
        currentSettings.header = { ...currentSettings.header, announcementText: 'Free Delivery GTA' };
        changed = true;
      }
      const NEW_LOGO_URL = '/assets/aistudio/93232c16-a26e-4271-a8f8-1c6e49fb4e04__1__2692e7aa.png';
      if (!currentSettings.header?.logoImageUrl || currentSettings.header.logoImageUrl.includes('image_59b37dc8.png')) {
        currentSettings.header = { ...currentSettings.header, logoImageUrl: NEW_LOGO_URL };
        changed = true;
      }
      if (!currentSettings.footer?.logoImageUrl || currentSettings.footer.logoImageUrl.includes('image_59b37dc8.png')) {
        currentSettings.footer = { ...currentSettings.footer, logoImageUrl: NEW_LOGO_URL };
        changed = true;
      }
      if (!currentSettings.promo) {
        currentSettings.promo = DEFAULT_SITE_SETTINGS.promo;
        changed = true;
      }
      if (changed) {
        db.prepare('UPDATE site_settings SET settings_json = ?, updated_at = ? WHERE id = 1').run(
          JSON.stringify(currentSettings),
          now
        );
      }
    }

    if (!aiSet) {
      db.prepare('INSERT INTO ai_settings (id, settings_json, updated_at) VALUES (1, ?, ?)').run(
        JSON.stringify(DEFAULT_AI_SETTINGS),
        now
      );
    } else {
      const currentAi = safeJsonParse<AISettings>(aiSet.settings_json, DEFAULT_AI_SETTINGS);
      if (currentAi.systemInstructions && /canada[- ]wide/i.test(currentAi.systemInstructions)) {
        currentAi.systemInstructions = currentAi.systemInstructions.replace(/free\s+canada[- ]wide\s+delivery/gi, 'Free Delivery GTA');
        db.prepare('UPDATE ai_settings SET settings_json = ?, updated_at = ? WHERE id = 1').run(
          JSON.stringify(currentAi),
          now
        );
      }
    }

    // Migrate legacy Canada-wide delivery labels in existing SQLite rows to Free Delivery GTA
    db.prepare(`
      UPDATE homepage_sections
      SET
        title = replace(title, 'CANADA WIDE PROMISES', 'GTA DELIVERY PROMISES'),
        content = replace(content, 'Free Delivery Canada Wide', 'Free Delivery GTA'),
        updated_at = ?
      WHERE title LIKE '%CANADA WIDE%' OR content LIKE '%Free Delivery Canada Wide%'
    `).run(now);

    db.prepare(`
      UPDATE products
      SET
        description = replace(replace(description, 'Free Delivery Canada Wide', 'Free Delivery GTA'), 'Free Canada Delivery', 'Free Delivery GTA'),
        lead_time = replace(replace(lead_time, 'Free Delivery Canada Wide', 'Free Delivery GTA'), 'Free Canada Delivery', 'Free Delivery GTA'),
        features_json = replace(features_json, 'Free Delivery Canada Wide', 'Free Delivery GTA'),
        specifications_json = replace(specifications_json, 'Free Delivery Canada Wide', 'Free Delivery GTA'),
        updated_at = ?
      WHERE description LIKE '%Canada%' OR lead_time LIKE '%Canada%' OR features_json LIKE '%Canada Wide%' OR specifications_json LIKE '%Canada Wide%'
    `).run(now);

    db.prepare(`
      UPDATE pages
      SET
        content = replace(replace(replace(content, 'Free Delivery Canada Wide', 'Free Delivery GTA'), 'free delivery Canada wide', 'Free Delivery GTA'), 'Canada-wide deliveries', 'GTA deliveries'),
        seo_description = replace(replace(seo_description, 'Free delivery Canada wide', 'Free delivery GTA'), 'Canada-wide', 'GTA'),
        updated_at = ?
      WHERE content LIKE '%Canada%' OR seo_description LIKE '%Canada%'
    `).run(now);
  });
}

seedInitialDataIfEmpty();

// ---- Public Data Accessors ----

export function getSiteSettings(): SiteSettings {
  const row = db.prepare('SELECT settings_json FROM site_settings WHERE id = 1').get() as { settings_json?: string } | undefined;
  return safeJsonParse<SiteSettings>(row?.settings_json, DEFAULT_SITE_SETTINGS);
}

export function saveSiteSettings(settings: SiteSettings): SiteSettings {
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO site_settings (id, settings_json, updated_at) VALUES (1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at
  `).run(JSON.stringify(settings), now);
  return settings;
}

export function getAISettings(): AISettings {
  const row = db.prepare('SELECT settings_json FROM ai_settings WHERE id = 1').get() as { settings_json?: string } | undefined;
  return safeJsonParse<AISettings>(row?.settings_json, DEFAULT_AI_SETTINGS);
}

export function saveAISettings(settings: AISettings): AISettings {
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO ai_settings (id, settings_json, updated_at) VALUES (1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at
  `).run(JSON.stringify(settings), now);
  return settings;
}

export function listProducts(includeUnpublished: boolean): Product[] {
  const sql = includeUnpublished
    ? 'SELECT * FROM products ORDER BY sort_index ASC, updated_at DESC'
    : 'SELECT * FROM products WHERE published = 1 ORDER BY sort_index ASC, updated_at DESC';
  const rows = db.prepare(sql).all() as unknown as ProductRow[];
  return rows.map(mapProductRow);
}

export function findProductBySlugOrId(slugOrId: string, includeUnpublished: boolean): Product | null {
  const term = slugOrId.toLowerCase();
  const sql = includeUnpublished
    ? 'SELECT * FROM products WHERE LOWER(id) = ? OR LOWER(slug) = ? LIMIT 1'
    : 'SELECT * FROM products WHERE (LOWER(id) = ? OR LOWER(slug) = ?) AND published = 1 LIMIT 1';
  const row = db.prepare(sql).get(term, term) as unknown as ProductRow | undefined;
  return row ? mapProductRow(row) : null;
}

export function upsertProduct(product: Product): Product {
  const now = new Date().toISOString();
  const minSortRow = db.prepare('SELECT COALESCE(MIN(sort_index), 1) - 1 AS next_sort FROM products').get() as { next_sort: number };
  insertProductStmt.run(
    product.id,
    product.name,
    product.slug,
    product.sku,
    product.category,
    product.subcategory ?? null,
    product.description,
    product.shortDescription,
    product.price ?? null,
    product.material,
    product.color,
    product.finish,
    product.dimensions,
    JSON.stringify(product.features),
    JSON.stringify(product.specifications),
    product.availability,
    product.leadTime,
    product.image,
    JSON.stringify(product.gallery),
    product.isFeatured ? 1 : 0,
    product.isBestseller ? 1 : 0,
    product.isNew ? 1 : 0,
    product.published ? 1 : 0,
    JSON.stringify(product.tags),
    product.seoTitle ?? null,
    product.seoDescription ?? null,
    minSortRow.next_sort,
    now,
    now
  );
  return product;
}

export function deleteProductById(id: string): boolean {
  const res = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function listCategories(): Category[] {
  const rows = db.prepare('SELECT * FROM categories ORDER BY display_order ASC, name ASC').all() as unknown as CategoryRow[];
  return rows.map(mapCategoryRow);
}

export function replaceAllCategories(categories: Category[]): Category[] {
  const now = new Date().toISOString();
  runInTransaction(() => {
    db.prepare('DELETE FROM categories').run();
    categories.forEach((cat, idx) => {
      const clean = normalizeCategoryInput(cat, idx);
      insertCategoryStmt.run(
        clean.id,
        clean.name,
        clean.slug,
        clean.description,
        clean.image,
        JSON.stringify(clean.subcategories),
        clean.displayOrder,
        now
      );
    });
  });
  return listCategories();
}

export function upsertCategory(category: Category): Category[] {
  const now = new Date().toISOString();
  const clean = normalizeCategoryInput(category);
  insertCategoryStmt.run(
    clean.id,
    clean.name,
    clean.slug,
    clean.description,
    clean.image,
    JSON.stringify(clean.subcategories),
    clean.displayOrder,
    now
  );
  return listCategories();
}

export function deleteCategoryById(id: string): boolean {
  const res = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function listHomepageSections(): HomepageSection[] {
  const rows = db.prepare('SELECT * FROM homepage_sections ORDER BY sort_order ASC').all() as unknown as SectionRow[];
  return rows.map(mapSectionRow);
}

export function replaceAllHomepageSections(sections: HomepageSection[]): HomepageSection[] {
  const now = new Date().toISOString();
  runInTransaction(() => {
    db.prepare('DELETE FROM homepage_sections').run();
    sections.forEach((sec, idx) => {
      const clean = normalizeHomepageSection(sec, idx);
      insertSectionStmt.run(
        clean.id,
        clean.type,
        clean.title,
        clean.subtitle ?? null,
        clean.content ?? null,
        clean.image ?? null,
        clean.buttonText ?? null,
        clean.buttonUrl ?? null,
        clean.secondaryButtonText ?? null,
        clean.secondaryButtonUrl ?? null,
        clean.enabled ? 1 : 0,
        clean.order,
        now
      );
    });
  });
  return listHomepageSections();
}

export function listPages(includeUnpublished: boolean): CustomPage[] {
  const sql = includeUnpublished
    ? 'SELECT * FROM pages ORDER BY updated_at DESC'
    : 'SELECT * FROM pages WHERE published = 1 ORDER BY updated_at DESC';
  const rows = db.prepare(sql).all() as unknown as PageRow[];
  return rows.map(mapPageRow);
}

export function findPageBySlugOrId(slugOrId: string, includeUnpublished: boolean): CustomPage | null {
  const sql = includeUnpublished
    ? 'SELECT * FROM pages WHERE id = ? OR slug = ? LIMIT 1'
    : 'SELECT * FROM pages WHERE (id = ? OR slug = ?) AND published = 1 LIMIT 1';
  const row = db.prepare(sql).get(slugOrId, slugOrId) as unknown as PageRow | undefined;
  return row ? mapPageRow(row) : null;
}

export function upsertPage(page: CustomPage): CustomPage[] {
  insertPageStmt.run(
    page.id,
    page.title,
    page.slug,
    page.content ?? null,
    page.blocks ? JSON.stringify(page.blocks) : null,
    page.draftBlocks ? JSON.stringify(page.draftBlocks) : null,
    page.seoTitle ?? null,
    page.seoDescription ?? null,
    page.metaDescription ?? null,
    page.published ? 1 : 0,
    page.updatedAt
  );
  return listPages(true);
}

export function deletePageById(idOrSlug: string): boolean {
  const res = db.prepare('DELETE FROM pages WHERE id = ? OR slug = ?').run(idOrSlug, idOrSlug);
  return Number(res.changes) > 0;
}

export function listInquiries(): ContactInquiry[] {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all() as unknown as InquiryRow[];
  return rows.map(mapInquiryRow);
}

export function createInquiry(inquiry: ContactInquiry): ContactInquiry {
  db.prepare(`
    INSERT INTO inquiries (id, name, email, phone, product_interest, message, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    inquiry.id,
    inquiry.name,
    inquiry.email,
    inquiry.phone,
    inquiry.productInterest || 'General Furniture Inquiry',
    inquiry.message,
    inquiry.status,
    inquiry.createdAt,
    inquiry.createdAt
  );
  return inquiry;
}

export function updateInquiryStatusById(id: string, status: ContactInquiry['status']): ContactInquiry | null {
  const now = new Date().toISOString();
  const res = db.prepare('UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
  if (Number(res.changes) === 0) return null;
  const row = db.prepare('SELECT * FROM inquiries WHERE id = ? LIMIT 1').get(id) as unknown as InquiryRow | undefined;
  return row ? mapInquiryRow(row) : null;
}

export function deleteInquiryById(id: string): boolean {
  const res = db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function listMediaItems(): MediaItem[] {
  const rows = db.prepare('SELECT id, name, url, size, type, created_at FROM media ORDER BY created_at DESC').all() as unknown as {
    id: string;
    name: string;
    url: string;
    size: string | null;
    type: string | null;
    created_at: string;
  }[];
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    url: r.url,
    size: r.size ?? undefined,
    type: r.type ?? undefined,
    createdAt: r.created_at
  }));
}

export function insertMediaItem(item: MediaItem): MediaItem {
  db.prepare('INSERT INTO media (id, name, url, size, type, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    item.id,
    item.name,
    item.url,
    item.size ?? null,
    item.type ?? null,
    item.createdAt
  );
  return item;
}

export function findMediaItemById(id: string): MediaItem | null {
  const row = db.prepare('SELECT id, name, url, size, type, created_at FROM media WHERE id = ? LIMIT 1').get(id) as {
    id: string;
    name: string;
    url: string;
    size: string | null;
    type: string | null;
    created_at: string;
  } | undefined;
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    url: row.url,
    size: row.size ?? undefined,
    type: row.type ?? undefined,
    createdAt: row.created_at
  };
}

export function deleteMediaItemById(id: string): boolean {
  const res = db.prepare('DELETE FROM media WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function logAIConversation(userMessage: string, aiReply: string, recommendedIds: string[]) {
  try {
    db.prepare(`
      INSERT INTO ai_conversations (id, user_message, ai_reply, recommended_ids_json, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      `ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userMessage.slice(0, 2000),
      aiReply.slice(0, 8000),
      JSON.stringify(recommendedIds),
      new Date().toISOString()
    );
  } catch (err) {
    console.warn('Could not log AI conversation:', err);
  }
}

interface OrderRow {
  id: string;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_address: string;
  city: string;
  province: string;
  postal_code: string;
  payment_method: string;
  items_json: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

function mapOrderRow(row: OrderRow): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id ?? null,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email || '',
    deliveryAddress: row.delivery_address,
    city: row.city || '',
    province: row.province || 'ON',
    postalCode: row.postal_code || '',
    paymentMethod: 'Cash on Delivery',
    items: safeJsonParse<OrderItem[]>(row.items_json, []),
    subtotal: Number(row.subtotal) || 0,
    deliveryFee: Number(row.delivery_fee) || 0,
    total: Number(row.total) || 0,
    status: (row.status as OrderStatus) || 'pending',
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function listOrders(): Order[] {
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as unknown as OrderRow[];
  return rows.map(mapOrderRow);
}

export function listOrdersByUserId(userId: number): Order[] {
  const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId) as unknown as OrderRow[];
  return rows.map(mapOrderRow);
}

export function findOrderById(id: string): Order | null {
  const row = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ? LIMIT 1').get(id, id) as unknown as OrderRow | undefined;
  return row ? mapOrderRow(row) : null;
}

export function createOrderRecord(order: Order): Order {
  db.prepare(`
    INSERT INTO orders (
      id, order_number, user_id, customer_name, customer_phone, customer_email,
      delivery_address, city, province, postal_code, payment_method,
      items_json, subtotal, delivery_fee, total, status, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    order.id,
    order.orderNumber,
    order.userId ?? null,
    order.customerName,
    order.customerPhone,
    order.customerEmail || '',
    order.deliveryAddress,
    order.city || '',
    order.province || 'ON',
    order.postalCode || '',
    order.paymentMethod,
    JSON.stringify(order.items),
    order.subtotal,
    order.deliveryFee,
    order.total,
    order.status,
    order.notes || '',
    order.createdAt,
    order.updatedAt
  );
  return order;
}

export function updateOrderRecord(
  id: string,
  patch: Partial<{
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryAddress: string;
    city: string;
    province: string;
    postalCode: string;
    status: OrderStatus;
    notes: string;
    items: OrderItem[];
  }>
): Order | null {
  const existing = findOrderById(id);
  if (!existing) return null;
  const now = new Date().toISOString();
  const nextItems =
    Array.isArray(patch.items) && patch.items.length > 0 ? patch.items : existing.items;
  const nextSubtotal = Array.isArray(patch.items) && patch.items.length > 0
    ? nextItems.reduce((sum, i) => sum + (Number(i.unitPrice) || 0) * Math.max(1, Number(i.quantity) || 1), 0)
    : existing.subtotal;
  const nextDeliveryFee = Array.isArray(patch.items) && patch.items.length > 0 ? 0 : existing.deliveryFee;
  const nextTotal = Array.isArray(patch.items) && patch.items.length > 0
    ? nextSubtotal + nextDeliveryFee
    : existing.total;

  db.prepare(`
    UPDATE orders SET
      customer_name = ?,
      customer_phone = ?,
      customer_email = ?,
      delivery_address = ?,
      city = ?,
      province = ?,
      postal_code = ?,
      items_json = ?,
      subtotal = ?,
      delivery_fee = ?,
      total = ?,
      status = ?,
      notes = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    patch.customerName ?? existing.customerName,
    patch.customerPhone ?? existing.customerPhone,
    patch.customerEmail ?? existing.customerEmail,
    patch.deliveryAddress ?? existing.deliveryAddress,
    patch.city ?? existing.city,
    patch.province ?? existing.province,
    patch.postalCode ?? existing.postalCode,
    JSON.stringify(nextItems),
    nextSubtotal,
    nextDeliveryFee,
    nextTotal,
    patch.status ?? existing.status,
    patch.notes ?? existing.notes ?? '',
    now,
    existing.id
  );
  return findOrderById(existing.id);
}

export function deleteOrderById(id: string): boolean {
  const res = db.prepare('DELETE FROM orders WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

export function listAllUsers(): UserAccount[] {
  const rows = db.prepare(`
    SELECT
      u.id, u.username, u.name, u.email, u.phone, u.address, u.city, u.province,
      u.role, u.status, u.notes, u.created_at, u.updated_at,
      CASE WHEN u.password_hash != '' THEN 1 ELSE 0 END AS has_password,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count
    FROM users u
    ORDER BY CASE WHEN u.role = 'admin' THEN 0 ELSE 1 END, u.created_at DESC
  `).all() as unknown as Array<{
    id: number;
    username: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    province: string;
    role: string;
    status: string;
    notes: string;
    created_at: string;
    updated_at: string;
    has_password: number;
    order_count: number;
  }>;

  return rows.map(r => ({
    id: r.id,
    name: r.name || r.username,
    username: r.username,
    email: r.email || '',
    phone: r.phone || '',
    address: r.address || '',
    city: r.city || '',
    province: r.province || 'ON',
    role: (r.role === 'admin' ? 'admin' : 'customer'),
    status: (r.status === 'suspended' ? 'suspended' : 'active'),
    notes: r.notes || undefined,
    orderCount: Number(r.order_count) || 0,
    hasPassword: Boolean(r.has_password),
    createdAt: r.created_at,
    updatedAt: r.updated_at
  }));
}

export function getDatabaseSummary() {
  const countTable = (table: string) =>
    (db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as { count: number }).count;

  const dbStat = fs.existsSync(DB_PATH) ? fs.statSync(DB_PATH) : null;

  return {
    engine: 'SQLite (node:sqlite WAL)',
    fileSizeBytes: dbStat ? dbStat.size : 0,
    tables: {
      products: countTable('products'),
      categories: countTable('categories'),
      homepageSections: countTable('homepage_sections'),
      pages: countTable('pages'),
      media: countTable('media'),
      inquiries: countTable('inquiries'),
      orders: countTable('orders'),
      aiConversations: countTable('ai_conversations'),
      users: countTable('users'),
      activeSessions: countTable('admin_sessions')
    }
  };
}

export function exportFullDatabaseBackup() {
  return {
    exportedAt: new Date().toISOString(),
    brand: 'NORTH HAVEN Fine Furniture',
    engine: 'SQLite',
    products: listProducts(true),
    categories: listCategories(),
    sections: listHomepageSections(),
    pages: listPages(true),
    settings: getSiteSettings(),
    aiSettings: getAISettings(),
    media: listMediaItems(),
    inquiries: listInquiries(),
    orders: listOrders(),
    users: listAllUsers()
  };
}

export function closeDatabase() {
  try {
    db.close();
  } catch {
    // ignore close errors during shutdown
  }
}
