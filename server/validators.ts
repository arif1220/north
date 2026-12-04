import {
  AISettings,
  Category,
  ContactInquiry,
  CustomPage,
  HomepageSection,
  MediaItem,
  Product,
  SiteSettings
} from '../src/types/index.js';

export function slugify(value: string, fallback = 'item'): string {
  const cleaned = String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return cleaned || fallback;
}

export function sanitizeText(value: unknown, maxLength = 5000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

/**
 * Allows only relative paths (/...) and http(s) URLs.
 * Rejects javascript:, vbscript:, file:, or arbitrary data: URIs.
 */
export function sanitizeSafeUrl(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Allow simple relative route strings like #contact or tel:+1... or mailto:
    if (/^(#|tel:|mailto:)/i.test(trimmed)) {
      return trimmed;
    }
  }
  return fallback;
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const VALID_AVAILABILITIES = new Set<Product['availability']>([
  'In Stock',
  'Custom Order',
  'Showroom Display',
  '2-3 Weeks'
]);

export function normalizeProductInput(input: Partial<Product>, existing?: Product): Product {
  const name = sanitizeText(input.name ?? existing?.name, 200) || 'Untitled Product';
  const id = sanitizeText(input.id ?? existing?.id, 100) || `nh-${Date.now()}`;
  const slug = slugify(input.slug ?? existing?.slug ?? name, id);
  const availability = VALID_AVAILABILITIES.has(input.availability as Product['availability'])
    ? (input.availability as Product['availability'])
    : (existing?.availability ?? 'In Stock');

  const rawGallery = Array.isArray(input.gallery)
    ? input.gallery.map(item => sanitizeSafeUrl(item)).filter(Boolean)
    : (existing?.gallery ?? []);

  const primaryImage = sanitizeSafeUrl(input.image ?? existing?.image, '') || rawGallery[0] || '/assets/images/category_living_1786538800153.jpg';

  const features = Array.isArray(input.features)
    ? input.features.map(f => sanitizeText(f, 300)).filter(Boolean)
    : (existing?.features ?? []);

  const tags = Array.isArray(input.tags)
    ? input.tags.map(t => sanitizeText(t, 80)).filter(Boolean)
    : (existing?.tags ?? []);

  const specifications: Record<string, string> = {};
  const sourceSpecs = input.specifications && typeof input.specifications === 'object' && !Array.isArray(input.specifications)
    ? input.specifications
    : (existing?.specifications ?? {});
  for (const [k, v] of Object.entries(sourceSpecs)) {
    const cleanKey = sanitizeText(k, 100);
    const cleanVal = sanitizeText(v, 300);
    if (cleanKey && cleanVal) {
      specifications[cleanKey] = cleanVal;
    }
  }

  return {
    id,
    name,
    slug,
    sku: sanitizeText(input.sku ?? existing?.sku, 80) || id.toUpperCase(),
    category: sanitizeText(input.category ?? existing?.category, 120) || 'Sofas & Sectionals',
    subcategory: sanitizeText(input.subcategory ?? existing?.subcategory, 120) || undefined,
    description: sanitizeText(input.description ?? existing?.description, 10000),
    shortDescription: sanitizeText(input.shortDescription ?? existing?.shortDescription, 600),
    price: sanitizeText(input.price ?? existing?.price, 60) || undefined,
    material: sanitizeText(input.material ?? existing?.material, 300),
    color: sanitizeText(input.color ?? existing?.color, 200),
    finish: sanitizeText(input.finish ?? existing?.finish, 200),
    dimensions: sanitizeText(input.dimensions ?? existing?.dimensions, 250),
    features,
    specifications,
    availability,
    leadTime: sanitizeText(input.leadTime ?? existing?.leadTime, 120) || 'In Stock',
    image: primaryImage,
    gallery: rawGallery.length > 0 ? rawGallery : [primaryImage],
    isFeatured: Boolean(input.isFeatured ?? existing?.isFeatured ?? false),
    isNew: Boolean(input.isNew ?? existing?.isNew ?? false),
    isBestseller: Boolean(input.isBestseller ?? existing?.isBestseller ?? false),
    published: input.published !== undefined ? Boolean(input.published) : (existing?.published ?? true),
    tags,
    seoTitle: sanitizeText(input.seoTitle ?? existing?.seoTitle, 160) || undefined,
    seoDescription: sanitizeText(input.seoDescription ?? existing?.seoDescription, 320) || undefined
  };
}

export function normalizeCategoryInput(input: Partial<Category>, idx = 0): Category {
  const name = sanitizeText(input.name, 140) || 'Category';
  const id = sanitizeText(input.id, 100) || `cat-${Date.now()}-${idx}`;
  return {
    id,
    name,
    slug: slugify(input.slug || name, id),
    description: sanitizeText(input.description, 1500),
    image: sanitizeSafeUrl(input.image, '/assets/images/category_living_1786538800153.jpg'),
    subcategories: Array.isArray(input.subcategories)
      ? input.subcategories.map(s => sanitizeText(s, 100)).filter(Boolean)
      : [],
    displayOrder: Number.isFinite(Number(input.displayOrder)) ? Number(input.displayOrder) : idx + 1
  };
}

export function normalizeHomepageSection(input: Partial<HomepageSection>, idx = 0): HomepageSection {
  return {
    id: sanitizeText(input.id, 100) || `sec-${Date.now()}-${idx}`,
    type: input.type || 'custom_text',
    title: sanitizeText(input.title, 250),
    subtitle: input.subtitle !== undefined ? sanitizeText(input.subtitle, 500) : undefined,
    content: input.content !== undefined ? sanitizeText(input.content, 5000) : undefined,
    image: input.image !== undefined ? sanitizeSafeUrl(input.image) : undefined,
    buttonText: input.buttonText !== undefined ? sanitizeText(input.buttonText, 100) : undefined,
    buttonUrl: input.buttonUrl !== undefined ? sanitizeSafeUrl(input.buttonUrl) : undefined,
    secondaryButtonText: input.secondaryButtonText !== undefined ? sanitizeText(input.secondaryButtonText, 100) : undefined,
    secondaryButtonUrl: input.secondaryButtonUrl !== undefined ? sanitizeSafeUrl(input.secondaryButtonUrl) : undefined,
    enabled: input.enabled !== undefined ? Boolean(input.enabled) : true,
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : idx + 1
  };
}

export function normalizePageInput(input: Partial<CustomPage>, existing?: CustomPage): CustomPage {
  const title = sanitizeText(input.title ?? existing?.title, 200) || 'Custom Page';
  const id = sanitizeText(input.id ?? existing?.id, 100) || `page-${Date.now()}`;
  return {
    id,
    title,
    slug: slugify(input.slug ?? existing?.slug ?? title, id),
    content: input.content !== undefined ? sanitizeText(input.content, 40000) : existing?.content,
    blocks: Array.isArray(input.blocks) ? input.blocks : existing?.blocks,
    draftBlocks: Array.isArray(input.draftBlocks) ? input.draftBlocks : existing?.draftBlocks,
    seoTitle: sanitizeText(input.seoTitle ?? existing?.seoTitle, 160) || undefined,
    seoDescription: sanitizeText(input.seoDescription ?? existing?.seoDescription, 320) || undefined,
    metaDescription: sanitizeText(input.metaDescription ?? existing?.metaDescription, 320) || undefined,
    published: input.published !== undefined ? Boolean(input.published) : (existing?.published ?? true),
    updatedAt: new Date().toISOString()
  };
}

export function normalizeInquiryInput(input: Partial<ContactInquiry>): ContactInquiry | null {
  const name = sanitizeText(input.name, 140);
  const phone = sanitizeText(input.phone, 60);
  if (!name || !phone) return null;

  return {
    id: `inq-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name,
    email: sanitizeText(input.email, 160),
    phone,
    productInterest: sanitizeText(input.productInterest, 200) || 'General Furniture Inquiry',
    message: sanitizeText(input.message, 4000),
    createdAt: new Date().toISOString(),
    status: 'new'
  };
}

export function sanitizeSiteSettings(current: SiteSettings, incoming: Partial<SiteSettings>): SiteSettings {
  const merged: SiteSettings = {
    ...current,
    ...incoming,
    header: {
      ...current.header,
      ...(incoming.header || {})
    },
    footer: {
      ...current.footer,
      ...(incoming.footer || {}),
      socialLinks: {
        ...current.footer.socialLinks,
        ...(incoming.footer?.socialLinks || {})
      }
    },
    theme: {
      ...(current.theme || {}),
      ...(incoming.theme || {})
    }
  };
  if (merged.googleMapsEmbedUrl) {
    merged.googleMapsEmbedUrl = sanitizeSafeUrl(merged.googleMapsEmbedUrl, current.googleMapsEmbedUrl);
  }
  return merged;
}

export function sanitizeAISettings(current: AISettings, incoming: Partial<AISettings>): AISettings {
  return {
    ...current,
    ...incoming,
    botName: sanitizeText(incoming.botName ?? current.botName, 120) || current.botName,
    welcomeMessage: sanitizeText(incoming.welcomeMessage ?? current.welcomeMessage, 1000) || current.welcomeMessage,
    systemInstructions: sanitizeText(incoming.systemInstructions ?? current.systemInstructions, 6000) || current.systemInstructions,
    suggestedQuestions: Array.isArray(incoming.suggestedQuestions)
      ? incoming.suggestedQuestions.map(q => sanitizeText(q, 240)).filter(Boolean)
      : current.suggestedQuestions,
    whatsAppCtaText: sanitizeText(incoming.whatsAppCtaText ?? current.whatsAppCtaText, 160) || current.whatsAppCtaText
  };
}

export function isValidMediaItem(item: unknown): item is MediaItem {
  return Boolean(item && typeof item === 'object' && 'id' in item && 'url' in item);
}
