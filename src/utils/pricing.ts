import { PromoSettings } from '../types';

export const CHRISTMAS_DISCOUNT_RATE = 0.10;
export const CHRISTMAS_DISCOUNT_PERCENT = 10;

export const DEFAULT_PROMO_SETTINGS: PromoSettings = {
  enabled: true,
  title: 'Christmas Offer',
  discountPercent: 10,
  badgeText: 'Christmas Offer · 10% Off'
};

export function resolvePromoSettings(promo?: Partial<PromoSettings> | null): PromoSettings {
  if (!promo) return DEFAULT_PROMO_SETTINGS;
  const pct = Number(promo.discountPercent);
  const clampedPct = Number.isFinite(pct) ? Math.max(0, Math.min(90, Math.round(pct))) : 10;
  const enabled = promo.enabled !== false && clampedPct > 0;
  const title = (promo.title || 'Christmas Offer').trim() || 'Christmas Offer';
  const badgeText =
    (promo.badgeText || `${title} · ${clampedPct}% Off`).trim() || `${title} · ${clampedPct}% Off`;
  return {
    enabled,
    title,
    discountPercent: clampedPct,
    badgeText
  };
}

/**
 * Extracts the first numeric price value from strings like "$1,899", "From $699", "$1,299.50".
 */
export function parseOriginalPrice(priceStr?: string): number {
  if (!priceStr) return 0;
  const match = String(priceStr).match(/[\d,]+(?:\.\d+)?/);
  if (!match) return 0;
  const num = parseFloat(match[0].replace(/,/g, ''));
  return Number.isFinite(num) && num > 0 ? num : 0;
}

/**
 * Applies the active admin-configured discount (defaults to 10% Christmas Offer).
 */
export function getDiscountedUnitPrice(
  priceStr?: string,
  promoOrRate?: Partial<PromoSettings> | number | null
): number {
  const base = parseOriginalPrice(priceStr);
  if (base <= 0) return 0;

  let rate = CHRISTMAS_DISCOUNT_RATE;
  if (typeof promoOrRate === 'number') {
    rate = Math.max(0, Math.min(0.9, promoOrRate));
  } else if (promoOrRate) {
    const resolved = resolvePromoSettings(promoOrRate);
    rate = resolved.enabled ? resolved.discountPercent / 100 : 0;
  }

  if (rate <= 0) return base;
  const raw = base * (1 - rate);
  return Number.isInteger(base) ? Math.round(raw) : Math.round(raw * 100) / 100;
}

export interface FormattedChristmasPrice {
  hasNumericPrice: boolean;
  hasFromPrefix: boolean;
  discountActive: boolean;
  discountPercent: number;
  promoTitle: string;
  badgeText: string;
  originalNum: number;
  discountedNum: number;
  savingsNum: number;
  originalDisplay: string;
  originalDisplayCAD: string;
  discountedDisplay: string;
}

export function formatDollarAmount(num: number): string {
  return Number.isInteger(num)
    ? `$${num.toLocaleString('en-CA')}`
    : `$${num.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCAD(num: number): string {
  return `${formatDollarAmount(num)} CAD`;
}

export function formatChristmasPrice(
  priceStr?: string,
  promo?: Partial<PromoSettings> | null
): FormattedChristmasPrice {
  const resolved = resolvePromoSettings(promo);
  const raw = (priceStr || '').trim();
  const hasFromPrefix = /^from\s+/i.test(raw);
  const originalNum = parseOriginalPrice(raw);

  if (originalNum <= 0) {
    return {
      hasNumericPrice: false,
      hasFromPrefix: false,
      discountActive: resolved.enabled,
      discountPercent: resolved.discountPercent,
      promoTitle: resolved.title,
      badgeText: resolved.badgeText,
      originalNum: 0,
      discountedNum: 0,
      savingsNum: 0,
      originalDisplay: raw || 'Custom Quote (CAD)',
      originalDisplayCAD: raw || 'Custom Quote (CAD)',
      discountedDisplay: resolved.enabled
        ? `${raw || 'Custom Quote'} · ${resolved.discountPercent}% Off`
        : raw || 'Custom Quote (CAD)'
    };
  }

  const discountedNum = getDiscountedUnitPrice(raw, resolved);
  const savingsNum = Math.max(0, Math.round((originalNum - discountedNum) * 100) / 100);
  const prefix = hasFromPrefix ? 'From ' : '';

  return {
    hasNumericPrice: true,
    hasFromPrefix,
    discountActive: resolved.enabled && savingsNum > 0,
    discountPercent: resolved.discountPercent,
    promoTitle: resolved.title,
    badgeText: resolved.badgeText,
    originalNum,
    discountedNum,
    savingsNum,
    originalDisplay: `${prefix}${formatDollarAmount(originalNum)}`,
    originalDisplayCAD: `${prefix}${formatCAD(originalNum)}`,
    discountedDisplay: `${prefix}${formatCAD(discountedNum)}`
  };
}
