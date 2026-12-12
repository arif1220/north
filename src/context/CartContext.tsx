import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '../types';
import { useCMS } from './CMSContext';
import {
  getDiscountedUnitPrice,
  parseOriginalPrice,
  resolvePromoSettings
} from '../utils/pricing';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalCount: number;
  originalSubtotal: number;
  christmasSavings: number;
  discountPercent: number;
  promoTitle: string;
  promoActive: boolean;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'nh_shopping_cart_v1';

export function parsePriceNumber(priceStr?: string): number {
  return getDiscountedUnitPrice(priceStr);
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings } = useCMS();
  const resolvedPromo = resolvePromoSettings(settings.promo);

  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const addToCart = (product: Product, quantity = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        return prev.map(i =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setItems(prev => prev.filter(i => i.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems(prev =>
      prev.map(i => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const originalSubtotal = items.reduce(
    (sum, item) => sum + parseOriginalPrice(item.product.price) * item.quantity,
    0
  );
  const subtotal = items.reduce(
    (sum, item) => sum + getDiscountedUnitPrice(item.product.price, resolvedPromo) * item.quantity,
    0
  );
  const christmasSavings = Math.max(0, Math.round((originalSubtotal - subtotal) * 100) / 100);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalCount,
        originalSubtotal,
        christmasSavings,
        discountPercent: resolvedPromo.enabled ? resolvedPromo.discountPercent : 0,
        promoTitle: resolvedPromo.title,
        promoActive: resolvedPromo.enabled,
        subtotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
