export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  subcategory?: string;
  description: string;
  shortDescription: string;
  price?: string;
  material: string;
  color: string;
  finish: string;
  dimensions: string;
  features: string[];
  specifications: Record<string, string>;
  availability: 'In Stock' | 'Custom Order' | 'Showroom Display' | '2-3 Weeks';
  leadTime: string;
  image: string;
  gallery: string[];
  isFeatured?: boolean;
  isNew?: boolean;
  isBestseller?: boolean;
  published: boolean;
  tags: string[];
  seoTitle?: string;
  seoDescription?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  subcategories: string[];
  displayOrder: number;
}

export interface HomepageSection {
  id: string;
  type:
    | 'hero'
    | 'categories'
    | 'value_props'
    | 'featured_products'
    | 'bestsellers'
    | 'promo_banner'
    | 'testimonials'
    | 'guarantees'
    | 'showroom_banner'
    | 'ai_concierge_banner'
    | 'promo_split'
    | 'location_map'
    | 'studio_3d'
    | 'christmas_3d_banner'
    | 'mattresses'
    | 'custom_text';
  title: string;
  subtitle?: string;
  content?: string;
  image?: string;
  buttonText?: string;
  buttonUrl?: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  enabled: boolean;
  order: number;
}

export interface HeaderNavItem {
  id?: string;
  label: string;
  url: string;
  subItems?: { label: string; url: string }[];
}

export interface HeaderSettings {
  announcementText: string;
  showAnnouncement: boolean;
  logoText: string;
  logoSubtext: string;
  logoImageUrl?: string;
  phoneNumber: string;
  whatsAppNumber: string;
  enableSearch: boolean;
  enableWhatsApp: boolean;
  enableAIChat: boolean;
  navItems: HeaderNavItem[];
}

export interface FooterColumnLink {
  id?: string;
  label: string;
  url: string;
}

export interface FooterColumn {
  id?: string;
  title: string;
  links: FooterColumnLink[];
}

export interface FooterSettings {
  logoText: string;
  logoImageUrl?: string;
  aboutText: string;
  address: string;
  phone: string;
  email: string;
  whatsApp: string;
  hours: string;
  copyright: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    pinterest?: string;
    linkedin?: string;
  };
  footerColumns: FooterColumn[];
}

export interface ThemeSettings {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  bgColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedTextColor?: string;
  buttonBg?: string;
  buttonText?: string;
  borderRadius?: string;
  globalSpacing?: string;
  fontHeading?: string;
  fontBody?: string;
  headingSizeMultiplier?: number;
  bodySizePx?: number;
  buttonRadius?: string;
}

export interface PromoSettings {
  enabled: boolean;
  title: string;
  discountPercent: number;
  badgeText: string;
}

export interface SiteSettings {
  brandName: string;
  domain: string;
  phone: string;
  whatsAppNumber: string;
  email: string;
  showroomAddress: string;
  googleMapsEmbedUrl: string;
  themeColorPrimary: string;
  themeColorAccent: string;
  header: HeaderSettings;
  footer: FooterSettings;
  theme?: ThemeSettings;
  promo?: PromoSettings;
}

export interface AISettings {
  enabled: boolean;
  botName: string;
  welcomeMessage: string;
  systemInstructions: string;
  suggestedQuestions: string[];
  whatsAppCtaText: string;
  modelAlias?: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  productInterest?: string;
  message: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'resolved';
}

export interface PageBlock {
  id: string;
  type: 'section' | 'container' | 'heading' | 'text' | 'image' | 'gallery' | 'button' | 'video' | 'spacer' | 'divider' | 'product_grid' | 'product_carousel' | 'category_grid' | 'banner' | 'showroom' | 'ai_concierge' | 'map' | 'contact';
  content: {
    title?: string;
    subtitle?: string;
    body?: string;
    imageUrl?: string;
    buttonText?: string;
    buttonUrl?: string;
    productCount?: number;
    categoryId?: string;
    sectionType?: string;
  };
  style?: {
    backgroundColor?: string;
    paddingTop?: string;
    paddingBottom?: string;
    alignment?: 'left' | 'center' | 'right';
    width?: 'full' | 'boxed';
  };
  visible: boolean;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  size?: string;
  type?: string;
  createdAt: string;
}

export interface CustomPage {
  id: string;
  title: string;
  slug: string;
  content?: string;
  blocks?: PageBlock[];
  draftBlocks?: PageBlock[];
  seoTitle?: string;
  seoDescription?: string;
  metaDescription?: string;
  published: boolean;
  updatedAt: string;
}

export interface AIMessage {
  role: 'user' | 'model';
  content: string;
  recommendedProductIds?: string[];
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  image: string;
  price: string;
  unitPrice: number;
  quantity: number;
  selectedVariant?: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId?: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  city: string;
  province: string;
  postalCode: string;
  paymentMethod: 'Cash on Delivery';
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccount {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  role: 'customer' | 'admin';
  status: 'active' | 'suspended';
  notes?: string;
  orderCount?: number;
  hasPassword?: boolean;
  createdAt: string;
  updatedAt: string;
}
