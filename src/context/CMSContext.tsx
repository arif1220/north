import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  Product,
  Category,
  HomepageSection,
  SiteSettings,
  AISettings,
  ContactInquiry,
  CustomPage,
  MediaItem,
  HeaderSettings,
  FooterSettings,
  ThemeSettings,
  Order,
  OrderStatus,
  UserAccount
} from '../types';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_CATEGORIES,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_AI_SETTINGS,
  DEFAULT_PAGES,
  DEFAULT_THEME_SETTINGS
} from '../data/defaultData';

interface CMSContextType {
  products: Product[];
  categories: Category[];
  sections: HomepageSection[];
  settings: SiteSettings;
  headerSettings: HeaderSettings;
  footerSettings: FooterSettings;
  themeSettings: ThemeSettings;
  aiSettings: AISettings;
  pages: CustomPage[];
  inquiries: ContactInquiry[];
  mediaItems: MediaItem[];
  isAdminLoggedIn: boolean;
  loading: boolean;
  checkAdminSetupStatus: () => Promise<boolean>;
  setupAdminPassword: (password: string, username?: string) => Promise<{ success: boolean; error?: string }>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  loginAdmin: (password: string, username?: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  updateSettings: (newSettings: SiteSettings) => Promise<void>;
  updateHeaderSettings: (newHeader: HeaderSettings) => Promise<void>;
  updateFooterSettings: (newFooter: FooterSettings) => Promise<void>;
  updateThemeSettings: (newTheme: ThemeSettings) => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateSections: (sections: HomepageSection[]) => Promise<void>;
  savePage: (page: CustomPage) => Promise<void>;
  deletePage: (id: string) => Promise<void>;
  submitInquiry: (inquiry: Partial<ContactInquiry>) => Promise<boolean>;
  updateInquiryStatus: (id: string, status: ContactInquiry['status']) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
  updateAISettings: (newAISettings: AISettings) => Promise<void>;
  askAIConcierge: (message: string, history?: { role: 'user' | 'model'; content: string }[]) => Promise<{ reply: string; recommendedProductIds?: string[] }>;
  uploadImage: (base64Image: string, fileName?: string) => Promise<MediaItem>;
  addMediaItem: (item: MediaItem) => Promise<void>;
  deleteMediaItem: (id: string) => Promise<void>;
  getDatabaseStatus: () => Promise<{ engine: string; fileSizeBytes: number; tables: Record<string, number> }>;
  downloadDatabaseBackup: () => Promise<{ exportedAt: string; [key: string]: unknown }>;
  orders: Order[];
  users: UserAccount[];
  currentCustomer: UserAccount | null;
  customerOrders: Order[];
  submitOrder: (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    deliveryAddress: string;
    city: string;
    province?: string;
    postalCode?: string;
    notes?: string;
    items: Order['items'];
  }) => Promise<{ success: boolean; order?: Order; error?: string }>;
  createOrderAdmin: (payload: Partial<Order> & { items: Order['items'] }) => Promise<Order>;
  updateOrderAdmin: (id: string, patch: Partial<Order> & { status?: OrderStatus }) => Promise<Order>;
  deleteOrderAdmin: (id: string) => Promise<void>;
  registerCustomerAccount: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    address?: string;
    city?: string;
    province?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  loginCustomer: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  updateCustomerAccount: (payload: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    province?: string;
    newPassword?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logoutCustomer: () => Promise<void>;
  createUserAdmin: (payload: {
    name: string;
    username?: string;
    email: string;
    phone: string;
    password: string;
    address?: string;
    city?: string;
    province?: string;
    role?: 'customer' | 'admin';
    status?: 'active' | 'suspended';
    notes?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  updateUserAdmin: (
    id: number,
    payload: {
      name?: string;
      username?: string;
      email?: string;
      phone?: string;
      password?: string;
      address?: string;
      city?: string;
      province?: string;
      role?: 'customer' | 'admin';
      status?: 'active' | 'suspended';
      notes?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  deleteUserAdmin: (id: number) => Promise<{ success: boolean; error?: string }>;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

async function safeFetchJson(url: string, headers?: Record<string, string>) {
  try {
    const res = await fetch(url, headers ? { headers } : undefined);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      return await res.json();
    }
  } catch (err) {
    console.warn(`Fetch error for ${url}:`, err);
  }
  return null;
}

function mergeSiteSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_SITE_SETTINGS;
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...raw,
    header: {
      ...DEFAULT_SITE_SETTINGS.header,
      ...(raw.header || {}),
      navItems: Array.isArray(raw.header?.navItems) && raw.header.navItems.length > 0
        ? raw.header.navItems
        : DEFAULT_SITE_SETTINGS.header.navItems
    },
    footer: {
      ...DEFAULT_SITE_SETTINGS.footer,
      ...(raw.footer || {}),
      socialLinks: {
        ...DEFAULT_SITE_SETTINGS.footer.socialLinks,
        ...(raw.footer?.socialLinks || {})
      },
      footerColumns: Array.isArray(raw.footer?.footerColumns) && raw.footer.footerColumns.length > 0
        ? raw.footer.footerColumns
        : DEFAULT_SITE_SETTINGS.footer.footerColumns
    },
    theme: {
      ...DEFAULT_THEME_SETTINGS,
      ...(raw.theme || {})
    },
    promo: {
      ...(DEFAULT_SITE_SETTINGS.promo || {
        enabled: true,
        title: 'Christmas Offer',
        discountPercent: 10,
        badgeText: 'Christmas Offer · 10% Off'
      }),
      ...(raw.promo || {})
    }
  };
}

export const CMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [sections, setSections] = useState<HomepageSection[]>(DEFAULT_HOMEPAGE_SECTIONS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [aiSettings, setAiSettings] = useState<AISettings>(DEFAULT_AI_SETTINGS);
  const [pages, setPages] = useState<CustomPage[]>(DEFAULT_PAGES);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [currentCustomer, setCurrentCustomer] = useState<UserAccount | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Admin & Customer session Bearer tokens kept strictly in JS/React memory (zero localStorage/sessionStorage)
  const adminTokenRef = useRef<string>('');
  const customerTokenRef = useRef<string>('');

  const getAuthHeaders = useCallback((json = true): Record<string, string> => {
    const token = adminTokenRef.current;
    const headers: Record<string, string> = {};
    if (json) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  }, []);

  const handleUnauthorized = useCallback(() => {
    adminTokenRef.current = '';
    setIsAdminLoggedIn(false);
  }, []);

  const loadAdminProtectedData = useCallback(async (token: string) => {
    const authHeaders = { Authorization: `Bearer ${token}` };
    const [resInq, resMedia, resProd, resPages, resOrders, resUsers] = await Promise.all([
      safeFetchJson('/api/inquiries', authHeaders),
      safeFetchJson('/api/media', authHeaders),
      safeFetchJson('/api/products', authHeaders),
      safeFetchJson('/api/pages', authHeaders),
      safeFetchJson('/api/orders', authHeaders),
      safeFetchJson('/api/admin/users', authHeaders)
    ]);

    if (Array.isArray(resInq)) setInquiries(resInq);
    if (Array.isArray(resMedia)) setMediaItems(resMedia);
    if (Array.isArray(resProd) && resProd.length > 0) setProducts(resProd);
    if (Array.isArray(resPages) && resPages.length > 0) setPages(resPages);
    if (Array.isArray(resOrders)) setOrders(resOrders);
    if (Array.isArray(resUsers)) setUsers(resUsers);
  }, []);

  // Apply theme CSS custom properties whenever settings.theme changes
  useEffect(() => {
    const theme = settings.theme || DEFAULT_THEME_SETTINGS;
    const root = document.documentElement;
    if (theme.primaryColor) root.style.setProperty('--nh-primary', theme.primaryColor);
    if (theme.accentColor) root.style.setProperty('--nh-accent', theme.accentColor);
    if (theme.bgColor) root.style.setProperty('--nh-bg', theme.bgColor);
    if (theme.surfaceColor) root.style.setProperty('--nh-surface', theme.surfaceColor);
    if (theme.textColor) root.style.setProperty('--nh-text', theme.textColor);
    if (theme.buttonBg) root.style.setProperty('--nh-btn-bg', theme.buttonBg);
    if (theme.buttonText) root.style.setProperty('--nh-btn-text', theme.buttonText);
    if (theme.borderRadius) root.style.setProperty('--nh-radius', theme.borderRadius);
    if (theme.fontHeading) root.style.setProperty('--nh-font-heading', theme.fontHeading);
    if (theme.fontBody) root.style.setProperty('--nh-font-body', theme.fontBody);
  }, [settings.theme]);

  // Initial Public Data Fetch
  useEffect(() => {
    let active = true;

    async function loadCMSData() {
      try {
        setLoading(true);
        const [resSet, resProd, resCat, resSec, resPages, resAI, resMedia] = await Promise.all([
          safeFetchJson('/api/settings'),
          safeFetchJson('/api/products'),
          safeFetchJson('/api/categories'),
          safeFetchJson('/api/sections'),
          safeFetchJson('/api/pages'),
          safeFetchJson('/api/ai/settings'),
          safeFetchJson('/api/media')
        ]);

        if (!active) return;

        if (resSet) setSettings(mergeSiteSettings(resSet));
        if (Array.isArray(resProd) && resProd.length > 0) setProducts(resProd);
        if (Array.isArray(resCat) && resCat.length > 0) setCategories(resCat);
        if (Array.isArray(resSec) && resSec.length > 0) setSections(resSec);
        if (Array.isArray(resPages) && resPages.length > 0) setPages(resPages);
        if (resAI && resAI.botName) setAiSettings({ ...DEFAULT_AI_SETTINGS, ...resAI });
        if (Array.isArray(resMedia)) setMediaItems(resMedia);
      } catch (err) {
        console.error('Failed to load API data:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCMSData();
    return () => {
      active = false;
    };
  }, []);

  const authorizedFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...getAuthHeaders(!(options.body instanceof FormData)),
        ...(options.headers || {})
      }
    });

    if (res.status === 401 || res.status === 403) {
      handleUnauthorized();
      throw new Error('Administrator session expired. Please sign in again.');
    }

    if (!res.ok) {
      let msg = `Request failed (${res.status})`;
      try {
        const data = await res.json();
        if (data?.error) msg = data.error;
      } catch {
        // ignore JSON parse failure
      }
      throw new Error(msg);
    }

    return res;
  }, [getAuthHeaders, handleUnauthorized]);

  const checkAdminSetupStatus = async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/setup-status');
      if (res.ok) {
        const data = await res.json();
        return Boolean(data?.needsSetup);
      }
    } catch {
      // ignore setup probe failures
    }
    return false;
  };

  const setupAdminPassword = async (password: string, username = 'admin'): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        adminTokenRef.current = data.token;
        setIsAdminLoggedIn(true);
        await loadAdminProtectedData(data.token);
        return { success: true };
      }
      return { success: false, error: data?.error || 'Could not configure admin password.' };
    } catch {
      return { success: false, error: 'Unable to reach server to complete admin setup.' };
    }
  };

  const changeAdminPassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await authorizedFetch('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      return { success: Boolean(data?.success), error: data?.error };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to update password.' };
    }
  };

  const loginAdmin = async (password: string, username = 'admin'): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        adminTokenRef.current = data.token;
        setIsAdminLoggedIn(true);
        await loadAdminProtectedData(data.token);
        return true;
      }
    } catch (e) {
      console.error('Login error:', e);
    }
    return false;
  };

  const logoutAdmin = async () => {
    const token = adminTokenRef.current;
    handleUnauthorized();
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {
        // ignore network errors on logout
      }
    }
  };

  const updateSettings = async (newSettings: SiteSettings) => {
    const merged = mergeSiteSettings(newSettings);
    await authorizedFetch('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(merged)
    });
    setSettings(merged);
  };

  const updateHeaderSettings = async (newHeader: HeaderSettings) => {
    const updated: SiteSettings = {
      ...settings,
      phone: newHeader.phoneNumber || settings.phone,
      whatsAppNumber: newHeader.whatsAppNumber || settings.whatsAppNumber,
      header: { ...settings.header, ...newHeader }
    };
    await authorizedFetch('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(updated)
    });
    setSettings(updated);
  };

  const updateFooterSettings = async (newFooter: FooterSettings) => {
    const updated: SiteSettings = {
      ...settings,
      showroomAddress: newFooter.address || settings.showroomAddress,
      phone: newFooter.phone || settings.phone,
      email: newFooter.email || settings.email,
      whatsAppNumber: newFooter.whatsApp || settings.whatsAppNumber,
      footer: { ...settings.footer, ...newFooter }
    };
    await authorizedFetch('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(updated)
    });
    setSettings(updated);
  };

  const updateThemeSettings = async (newTheme: ThemeSettings) => {
    const updated: SiteSettings = {
      ...settings,
      themeColorPrimary: newTheme.primaryColor || settings.themeColorPrimary,
      themeColorAccent: newTheme.accentColor || settings.themeColorAccent,
      theme: { ...DEFAULT_THEME_SETTINGS, ...(settings.theme || {}), ...newTheme }
    };
    await authorizedFetch('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(updated)
    });
    setSettings(updated);
  };

  const saveProduct = async (product: Product) => {
    const existingIndex = products.findIndex(p => p.id === product.id);
    if (existingIndex !== -1) {
      await authorizedFetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: 'PUT',
        body: JSON.stringify(product)
      });
      const updated = [...products];
      updated[existingIndex] = product;
      setProducts(updated);
    } else {
      await authorizedFetch('/api/products', {
        method: 'POST',
        body: JSON.stringify(product)
      });
      setProducts([product, ...products]);
    }
  };

  const deleteProduct = async (id: string) => {
    await authorizedFetch(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
    setProducts(products.filter(p => p.id !== id));
  };

  const saveCategory = async (category: Category) => {
    const idx = categories.findIndex(c => c.id === category.id);
    const updated = idx !== -1
      ? categories.map((c, i) => (i === idx ? category : c))
      : [...categories, category];

    await authorizedFetch('/api/categories', {
      method: 'POST',
      body: JSON.stringify(updated)
    });
    setCategories(updated);
  };

  const deleteCategory = async (id: string) => {
    await authorizedFetch(`/api/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    setCategories(categories.filter(c => c.id !== id));
  };

  const updateSections = async (newSections: HomepageSection[]) => {
    await authorizedFetch('/api/sections', {
      method: 'PUT',
      body: JSON.stringify(newSections)
    });
    setSections(newSections);
  };

  const savePage = async (page: CustomPage) => {
    await authorizedFetch('/api/pages', {
      method: 'POST',
      body: JSON.stringify(page)
    });
    const idx = pages.findIndex(p => p.id === page.id);
    if (idx !== -1) {
      setPages(pages.map((p, i) => (i === idx ? page : p)));
    } else {
      setPages([...pages, page]);
    }
  };

  const deletePage = async (id: string) => {
    await authorizedFetch(`/api/pages/${encodeURIComponent(id)}`, { method: 'DELETE' });
    setPages(pages.filter(p => p.id !== id));
  };

  const submitInquiry = async (inquiryData: Partial<ContactInquiry>): Promise<boolean> => {
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiryData)
      });
      return res.ok;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateInquiryStatus = async (id: string, status: ContactInquiry['status']) => {
    await authorizedFetch(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    setInquiries(inquiries.map(inq => (inq.id === id ? { ...inq, status } : inq)));
  };

  const deleteInquiry = async (id: string) => {
    await authorizedFetch(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    setInquiries(inquiries.filter(inq => inq.id !== id));
  };

  const updateAISettings = async (newAiSettings: AISettings) => {
    await authorizedFetch('/api/ai/settings', {
      method: 'PUT',
      body: JSON.stringify(newAiSettings)
    });
    setAiSettings(newAiSettings);
  };

  const askAIConcierge = async (message: string, history?: { role: 'user' | 'model'; content: string }[]) => {
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, conversationHistory: history })
      });
      const data = await res.json();
      return {
        reply: data.reply || 'Our AI assistant is ready to help you at North Haven!',
        recommendedProductIds: data.recommendedProductIds || []
      };
    } catch (e) {
      console.error('AI Concierge call error:', e);
      return {
        reply: 'Welcome to North Haven Fine Furniture! Add any piece to your Cart to book on our website with Cash on Delivery, or contact WhatsApp Customer Support (+1 438-985-7452) for product questions.',
        recommendedProductIds: products.slice(0, 2).map(p => p.id)
      };
    }
  };

  const uploadImage = async (base64Image: string, fileName?: string): Promise<MediaItem> => {
    const res = await authorizedFetch('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ image: base64Image, fileName })
    });
    const data = await res.json();
    const item: MediaItem = {
      id: data.id || `media-${Date.now()}`,
      name: data.name || fileName || data.fileName || 'Uploaded Image',
      url: data.url,
      size: data.size || 'Uploaded',
      type: data.type || 'image/jpeg',
      createdAt: data.createdAt || new Date().toISOString()
    };
    setMediaItems(prev => [item, ...prev]);
    return item;
  };

  const addMediaItem = async (item: MediaItem) => {
    setMediaItems(prev => [item, ...prev]);
  };

  const deleteMediaItem = async (id: string) => {
    await authorizedFetch(`/api/media/${encodeURIComponent(id)}`, { method: 'DELETE' });
    setMediaItems(mediaItems.filter(m => m.id !== id));
  };

  const getDatabaseStatus = async () => {
    const res = await authorizedFetch('/api/backup/status');
    return await res.json();
  };

  const downloadDatabaseBackup = async () => {
    const res = await authorizedFetch('/api/backup/export');
    const data = await res.json();
    return data.backup || data;
  };

  // ---- Cash on Delivery Orders ----
  const submitOrder: CMSContextType['submitOrder'] = async (payload) => {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customerTokenRef.current) {
        headers['Authorization'] = `Bearer ${customerTokenRef.current}`;
      }
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data?.order) {
        if (customerTokenRef.current) {
          setCustomerOrders(prev => [data.order, ...prev]);
        }
        return { success: true, order: data.order };
      }
      return { success: false, error: data?.error || 'Could not place order.' };
    } catch {
      return { success: false, error: 'Unable to reach server to place order.' };
    }
  };

  const createOrderAdmin: CMSContextType['createOrderAdmin'] = async (payload) => {
    const res = await authorizedFetch('/api/admin/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data?.order) {
      setOrders(prev => [data.order, ...prev]);
      return data.order;
    }
    throw new Error('Failed to create order');
  };

  const updateOrderAdmin: CMSContextType['updateOrderAdmin'] = async (id, patch) => {
    const res = await authorizedFetch(`/api/orders/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(patch)
    });
    const data = await res.json();
    if (data?.order) {
      setOrders(prev => prev.map(o => (o.id === data.order.id ? data.order : o)));
      return data.order;
    }
    throw new Error('Failed to update order');
  };

  const deleteOrderAdmin: CMSContextType['deleteOrderAdmin'] = async (id) => {
    await authorizedFetch(`/api/orders/${encodeURIComponent(id)}`, { method: 'DELETE' });
    setOrders(prev => prev.filter(o => o.id !== id));
  };

  // ---- Customer Accounts ----
  const registerCustomerAccount: CMSContextType['registerCustomerAccount'] = async (payload) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data?.success && data.token) {
        customerTokenRef.current = data.token;
        setCurrentCustomer(data.user);
        setCustomerOrders([]);
        return { success: true };
      }
      return { success: false, error: data?.error || 'Registration failed.' };
    } catch {
      return { success: false, error: 'Unable to connect to server.' };
    }
  };

  const loginCustomer: CMSContextType['loginCustomer'] = async (identifier, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json();
      if (res.ok && data?.success && data.token) {
        customerTokenRef.current = data.token;
        setCurrentCustomer(data.user);
        const me = await safeFetchJson('/api/auth/me', { Authorization: `Bearer ${data.token}` });
        if (me?.orders && Array.isArray(me.orders)) {
          setCustomerOrders(me.orders);
        }
        return { success: true };
      }
      return { success: false, error: data?.error || 'Invalid credentials.' };
    } catch {
      return { success: false, error: 'Unable to connect to server.' };
    }
  };

  const updateCustomerAccount: CMSContextType['updateCustomerAccount'] = async (payload) => {
    if (!customerTokenRef.current) return { success: false, error: 'Not signed in.' };
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerTokenRef.current}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data?.user) {
        setCurrentCustomer(data.user);
        return { success: true };
      }
      return { success: false, error: data?.error || 'Update failed.' };
    } catch {
      return { success: false, error: 'Unable to connect to server.' };
    }
  };

  const logoutCustomer = async () => {
    const token = customerTokenRef.current;
    customerTokenRef.current = '';
    setCurrentCustomer(null);
    setCustomerOrders([]);
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {
        // ignore logout error
      }
    }
  };

  // ---- Admin Users Management ----
  const createUserAdmin: CMSContextType['createUserAdmin'] = async (payload) => {
    try {
      const res = await authorizedFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (Array.isArray(data?.users)) setUsers(data.users);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Could not create user.' };
    }
  };

  const updateUserAdmin: CMSContextType['updateUserAdmin'] = async (id, payload) => {
    try {
      const res = await authorizedFetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (Array.isArray(data?.users)) setUsers(data.users);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Could not update user.' };
    }
  };

  const deleteUserAdmin: CMSContextType['deleteUserAdmin'] = async (id) => {
    try {
      await authorizedFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      setUsers(prev => prev.filter(u => u.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Could not delete user.' };
    }
  };

  return (
    <CMSContext.Provider
      value={{
        products,
        categories,
        sections,
        settings,
        headerSettings: settings.header,
        footerSettings: settings.footer,
        themeSettings: settings.theme || DEFAULT_THEME_SETTINGS,
        aiSettings,
        pages,
        inquiries,
        mediaItems,
        isAdminLoggedIn,
        loading,
        checkAdminSetupStatus,
        setupAdminPassword,
        changeAdminPassword,
        loginAdmin,
        logoutAdmin,
        updateSettings,
        updateHeaderSettings,
        updateFooterSettings,
        updateThemeSettings,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
        updateSections,
        savePage,
        deletePage,
        submitInquiry,
        updateInquiryStatus,
        deleteInquiry,
        updateAISettings,
        askAIConcierge,
        uploadImage,
        addMediaItem,
        deleteMediaItem,
        getDatabaseStatus,
        downloadDatabaseBackup,
        orders,
        users,
        currentCustomer,
        customerOrders,
        submitOrder,
        createOrderAdmin,
        updateOrderAdmin,
        deleteOrderAdmin,
        registerCustomerAccount,
        loginCustomer,
        updateCustomerAccount,
        logoutCustomer,
        createUserAdmin,
        updateUserAdmin,
        deleteUserAdmin
      }}
    >
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) throw new Error('useCMS must be used within CMSProvider');
  return context;
};
