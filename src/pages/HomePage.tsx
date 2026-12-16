import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useCMS } from '../context/CMSContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { BrandedProductImage } from '../components/BrandedProductImage';
import { ShowroomSection } from '../components/ShowroomSection';
import { ContentSlideCarousel } from '../components/ContentSlideCarousel';
import { SEOHead } from '../components/SEOHead';
import { formatChristmasPrice } from '../utils/pricing';
import {
  ArrowRight,
  Truck,
  Moon,
  ShieldCheck,
  CreditCard,
  Award,
  Wrench,
  Leaf,
  Headphones,
  RotateCcw,
  Star,
  Bot,
  MessageSquare,
  ShoppingCart,
  Box,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Product } from '../types';

const Furniture3DViewer = lazy(() =>
  import('../components/Furniture3DViewer').then((m) => ({ default: m.Furniture3DViewer }))
);

const Christmas3DBanner = lazy(() =>
  import('../components/Christmas3DBanner').then((m) => ({ default: m.Christmas3DBanner }))
);

interface HomePageProps {
  onOpenAIChat?: () => void;
}

const VALUE_PROPS = [
  {
    icon: Award,
    title: 'PREMIUM QUALITY',
    description: 'Crafted with the finest materials for lasting comfort.'
  },
  {
    icon: Wrench,
    title: 'EXPERTLY CRAFTED',
    description: 'Designed with precision, built to perfection.'
  },
  {
    icon: Leaf,
    title: 'SUSTAINABLE CHOICE',
    description: 'Eco-friendly materials for a better tomorrow.'
  },
  {
    icon: Headphones,
    title: 'CUSTOMER CARE',
    description: "We're here to help, before and after purchase."
  }
];

const TESTIMONIALS = [
  {
    quote: `"The most comfortable mattress I've ever owned." Woke up refreshed every single day.`,
    author: '— James R., North York'
  },
  {
    quote: '"Excellent quality and fast delivery. Our velvet sectional completely transformed the living room."',
    author: '— Sarah T., Vaughan'
  },
  {
    quote: `"Beautiful furniture and amazing customer service. We'll definitely shop again."`,
    author: '— Michael P., Markham'
  },
  {
    quote: '"The Calacatta marble dining set looks architectural and solid. Delivery & assembly crew were spotless."',
    author: '— Nadia K., Richmond Hill'
  },
  {
    quote: '"Ordered our custom storage bed in warm sand performance fabric—zero stains and deep under-bed storage."',
    author: '— David & Elena L., Mississauga'
  },
  {
    quote: '"Visited the 120 Norfinch showroom and tested the sleepers in person. Unmatched craftsmanship in Toronto."',
    author: '— Tariq M., Toronto'
  }
];

const PROMISE_ITEMS = [
  { icon: Truck, top: 'FREE DELIVERY', sub: 'GTA' },
  { icon: Moon, top: '120-NIGHT', sub: 'Sleep Trial' },
  { icon: ShieldCheck, top: '15-YEAR', sub: 'Warranty' },
  { icon: CreditCard, top: 'SECURE PAYMENTS', sub: '100% Protected' },
  { icon: RotateCcw, top: 'EASY RETURNS', sub: 'Hassle Free' }
];

interface HeroSlideItem {
  id: string;
  tag: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryLabel: string;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenAIChat }) => {
  const { sections, categories, products, settings } = useCMS();
  const { addToCart } = useCart();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroDir, setHeroDir] = useState(1);
  const [heroPaused, setHeroPaused] = useState(false);
  const [mattressFilter, setMattressFilter] = useState<'all' | '12in' | '9in' | '7in' | 'hybrid'>('all');

  const activeSections = [...sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const publishedProducts = products.filter((p) => p.published !== false);
  const featuredProducts = publishedProducts.filter((p) => p.isFeatured || p.isBestseller);
  const mattressProducts = useMemo(
    () => publishedProducts.filter((p) => p.category.toLowerCase() === 'mattresses'),
    [publishedProducts]
  );
  const filteredMattresses = useMemo(() => {
    if (mattressFilter === 'all') return mattressProducts;
    return mattressProducts.filter((p) => {
      const hay = `${p.name} ${p.subcategory || ''} ${p.dimensions || ''} ${p.sku}`.toLowerCase();
      if (mattressFilter === '12in') return hay.includes('12"') || hay.includes('12-inch') || hay.includes('13.5') || hay.includes('14.5') || hay.includes('t32');
      if (mattressFilter === '9in') return hay.includes('9"') || hay.includes('9-inch') || hay.includes('t22');
      if (mattressFilter === '7in') return hay.includes('7"') || hay.includes('7-inch') || hay.includes('6"') || hay.includes('6-inch') || hay.includes('t12');
      if (mattressFilter === 'hybrid') return hay.includes('hybrid') || hay.includes('bamboo') || hay.includes('eurotop') || hay.includes('orthopedic');
      return true;
    });
  }, [mattressProducts, mattressFilter]);
  const orderedCategories = [...categories].sort((a, b) => a.displayOrder - b.displayOrder);

  const formattedWhatsAppUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hello North Haven Customer Support, I need help with furniture or delivery details.'
  )}`;

  const heroSection = activeSections.find((s) => s.type === 'hero');

  const heroSlides: HeroSlideItem[] = useMemo(
    () => [
      {
        id: 'slide-living',
        tag: '01 · SIGNATURE ATELIER',
        tabLabel: 'Living Room',
        title: heroSection?.title || 'Elevate Your Space.\nElevate Your Life.',
        subtitle:
          heroSection?.subtitle ||
          heroSection?.content ||
          'Luxury furniture and mattresses crafted for unmatched comfort, timeless design, and better living.',
        image: heroSection?.image || '/assets/images/hero_luna_sectional_1796358996933.jpg',
        ctaLabel: heroSection?.buttonText || 'SHOP NOW',
        ctaUrl: heroSection?.buttonUrl || '/shop',
        secondaryLabel: heroSection?.secondaryButtonText || 'EXPLORE 3D STUDIO'
      },
      {
        id: 'slide-sleeper',
        tag: '02 · MODULAR SLEEPER SERIES',
        tabLabel: 'Sleeper Sectionals',
        title: 'Tailored Sectionals.\nEffortless Hosting.',
        subtitle:
          'Convertible pull-out chaise sectionals upholstered in stain-resistant boucle & performance chenille.',
        image: '/assets/images/product_pullout_sectional_1796391227211.jpg',
        ctaLabel: 'SHOP SECTIONALS',
        ctaUrl: '/category/sectionals-sofas',
        secondaryLabel: 'VIEW IN 3D STUDIO'
      },
      {
        id: 'slide-bedroom',
        tag: '03 · ARCHITECTURAL SLEEP',
        tabLabel: 'Bedroom Suites',
        title: 'Restorative Suites.\nQuiet Sanctuary.',
        subtitle:
          'Channel-tufted wingback frames, hydraulic storage beds, and Canadian orthopedic hybrid mattresses.',
        image: '/assets/images/product_led_storage_bed_1796391228695.jpg',
        ctaLabel: 'EXPLORE BEDROOM',
        ctaUrl: '/category/beds-frames',
        secondaryLabel: 'VIEW IN 3D STUDIO'
      },
      {
        id: 'slide-dining',
        tag: '04 · SCULPTED DINING',
        tabLabel: 'Marble Dining',
        title: 'Calacatta Stone.\nBuilt to Gather.',
        subtitle:
          'Honed marble & fluted solid oak dining tables paired with ergonomic dining armchairs.',
        image: '/assets/images/product_marble_dining_set_1796391229092.jpg',
        ctaLabel: 'SHOP DINING SETS',
        ctaUrl: '/category/dining-sets',
        secondaryLabel: 'VIEW IN 3D STUDIO'
      }
    ],
    [heroSection]
  );

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroDir(1);
      setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const handleHeroPrev = () => {
    setHeroDir(-1);
    setHeroSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleHeroNext = () => {
    setHeroDir(1);
    setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
  };

  const handleHeroGoTo = (idx: number) => {
    if (idx === heroSlideIdx) return;
    setHeroDir(idx > heroSlideIdx ? 1 : -1);
    setHeroSlideIdx(idx);
  };

  const currentHeroSlide = heroSlides[heroSlideIdx] || heroSlides[0];

  const homeSchema = useMemo(
    () => [
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Do you offer free furniture and mattress delivery in the GTA?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. North Haven includes Free Delivery GTA on furniture and mattresses across the Greater Toronto Area from our North York showroom at 120 Norfinch Dr.'
            }
          },
          {
            '@type': 'Question',
            name: 'Are North Haven prices listed in Canadian Dollars (CAD) and can I pay Cash on Delivery?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Every sofa, sectional, bed frame, dining set, and mattress is priced transparently in Canadian Dollars (CAD) and can be booked directly on our website with Cash on Delivery.'
            }
          },
          {
            '@type': 'Question',
            name: 'What sleep trial and warranty come with North Haven mattresses?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Every North Haven mattress includes a 120-Night Sleep Trial and our 15-Year Warranty covering coils, seams, and kiln-dried hardwood sofa frames.'
            }
          }
        ]
      },
      {
        '@type': 'ItemList',
        name: 'Featured Canadian Furniture & Mattresses',
        itemListElement: featuredProducts.slice(0, 12).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `https://northhavenca.com/product/${p.slug}`,
          name: p.name
        }))
      }
    ],
    [featuredProducts]
  );

  return (
    <div className="bg-transparent text-[#2F2D2A] font-sans overflow-x-hidden">
      <SEOHead
        title="North Haven | Luxury Furniture & Mattresses Canada"
        description="Shop luxury sofas, sleeper sectionals, beds & Canadian mattresses in CAD. Free delivery GTA, Cash on Delivery & 120-night sleep trial."
        image={currentHeroSlide.image}
        schema={homeSchema}
      />
      {activeSections.map((sec) => {
        switch (sec.type) {
          case 'hero':
            return (
              <section
                key={sec.id}
                className="relative bg-[#F4EFE7]/95 overflow-hidden border-b border-[#EAE3D7]"
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
              >
                {/* Animated Sliding Background Photography with Smooth Warm Cream Feather */}
                <AnimatePresence mode="wait" custom={heroDir}>
                  <motion.div
                    key={currentHeroSlide.id}
                    custom={heroDir}
                    initial={{ opacity: 0.25, scale: 1.06, x: heroDir > 0 ? 45 : -45 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0.25, x: heroDir > 0 ? -45 : 45 }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 z-0"
                  >
                    <img
                      src={currentHeroSlide.image}
                      alt={currentHeroSlide.title}
                      className="w-full h-full object-cover object-center lg:object-right"
                    />
                    <div className="hidden lg:block absolute inset-0 bg-linear-to-r from-[#F4EFE7] via-[#F4EFE7]/90 via-46% to-transparent" />
                    <div className="lg:hidden absolute inset-0 bg-linear-to-b from-[#F4EFE7]/95 via-[#F4EFE7]/86 to-[#F4EFE7]/65" />
                  </motion.div>
                </AnimatePresence>

                {/* Hero Slide Content Container */}
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 min-h-[470px] sm:min-h-[530px] flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <AnimatePresence mode="wait" custom={heroDir}>
                      <motion.div
                        key={`copy-${currentHeroSlide.id}`}
                        custom={heroDir}
                        initial={{ opacity: 0, x: heroDir > 0 ? 36 : -36 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: heroDir > 0 ? -36 : 36 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-lg pt-2 sm:pt-4"
                      >
                        <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9C7F52] mb-2">
                          {currentHeroSlide.tag}
                        </span>
                        <h1 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-normal text-[#2F2D2A] leading-[1.1] tracking-[-0.01em] whitespace-pre-line">
                          {currentHeroSlide.title}
                        </h1>
                        <p className="text-[14px] sm:text-[15px] text-[#5C554C] mt-4 leading-relaxed max-w-md">
                          {currentHeroSlide.subtitle}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center gap-3">
                          <Link
                            to={currentHeroSlide.ctaUrl}
                            className="inline-block bg-[#B4925A] hover:bg-[#9D7D49] text-white font-semibold px-8 py-3.5 text-xs tracking-[0.12em] uppercase transition-all rounded-[4px] shadow-xs hover:-translate-y-0.5"
                          >
                            {currentHeroSlide.ctaLabel}
                          </Link>
                          <a
                            href="#studio-3d"
                            className="inline-flex items-center gap-2 bg-white/95 hover:bg-white border border-[#D8CFC2] hover:border-[#B4925A] text-[#2F2D2A] font-semibold px-6 py-3.5 text-xs tracking-[0.12em] uppercase transition-all rounded-[4px] shadow-xs hover:-translate-y-0.5"
                          >
                            <Box className="w-3.5 h-3.5 text-[#B4925A]" />
                            <span>{currentHeroSlide.secondaryLabel}</span>
                          </a>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Slide Prev/Next Architectural Controls */}
                    <div className="hidden sm:flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleHeroPrev}
                        aria-label="Previous hero slide"
                        className="w-9 h-9 rounded-[4px] bg-white/90 hover:bg-[#B4925A] border border-[#DED5C7] hover:border-[#B4925A] text-[#2F2D2A] hover:text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleHeroNext}
                        aria-label="Next hero slide"
                        className="w-9 h-9 rounded-[4px] bg-white/90 hover:bg-[#B4925A] border border-[#DED5C7] hover:border-[#B4925A] text-[#2F2D2A] hover:text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Hero Slide Switcher Bar + Trust Row */}
                  <div className="mt-10 space-y-5">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-2">
                      {heroSlides.map((s, idx) => {
                        const active = idx === heroSlideIdx;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleHeroGoTo(idx)}
                            className={`text-left px-3 py-2 rounded-[4px] border transition-all cursor-pointer ${
                              active
                                ? 'bg-white/95 border-[#B4925A] text-[#2F2D2A] shadow-xs'
                                : 'bg-[#FAF8F4]/70 border-[#E2D9CB] text-[#6D655C] hover:bg-white/90 hover:text-[#2F2D2A]'
                            }`}
                          >
                            <div className="text-[10px] font-semibold uppercase tracking-[0.1em]">
                              0{idx + 1} · {s.tabLabel}
                            </div>
                            <div
                              className={`h-0.5 mt-1.5 rounded-[1px] transition-all duration-300 ${
                                active ? 'w-full bg-[#B4925A]' : 'w-6 bg-[#D8CFC2]'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t border-[#E5DDD0]/80 flex flex-wrap items-center gap-x-8 gap-y-3 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#4A453E]">
                      <div className="flex items-center gap-2">
                        <Truck className="w-5 h-5 text-[#9C7F52] shrink-0" strokeWidth={1.6} />
                        <span className="leading-tight">
                          FREE DELIVERY
                          <br />
                          <span className="font-normal text-[#6D655C]">GTA</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Moon className="w-5 h-5 text-[#9C7F52] shrink-0" strokeWidth={1.6} />
                        <span className="leading-tight">
                          120-NIGHT
                          <br />
                          <span className="font-normal text-[#6D655C]">SLEEP TRIAL</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#9C7F52] shrink-0" strokeWidth={1.6} />
                        <span className="leading-tight">
                          15-YEAR
                          <br />
                          <span className="font-normal text-[#6D655C]">WARRANTY</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-[#9C7F52] shrink-0" strokeWidth={1.6} />
                        <span className="leading-tight">
                          SECURE
                          <br />
                          <span className="font-normal text-[#6D655C]">PAYMENTS</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );

          case 'christmas_3d_banner':
            return (
              <Suspense
                key={sec.id}
                fallback={
                  <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="h-[380px] rounded-xl border border-[#E3D9C8] bg-[#F3EFE7] flex items-center justify-center text-xs text-[#6D655C]">
                      Loading 3D Christmas Atelier Offer...
                    </div>
                  </section>
                }
              >
                <Christmas3DBanner section={sec} />
              </Suspense>
            );

          case 'categories':
            return (
              <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
                <ContentSlideCarousel
                  title={sec.title}
                  viewAllUrl={sec.buttonUrl || '/shop'}
                  viewAllLabel={sec.buttonText || 'VIEW ALL'}
                  items={orderedCategories}
                  keyExtractor={(cat) => cat.id}
                  desktopCols={4}
                  tabletCols={2}
                  mobileCols={2}
                  gridGapClass="gap-4"
                  renderItem={(cat) => (
                    <Link
                      to={`/category/${cat.slug}`}
                      className="group bg-white/95 border border-[#EAE3D7] rounded-[6px] overflow-hidden shadow-[0_2px_10px_rgba(47,45,42,0.04)] hover:shadow-[0_14px_30px_rgba(47,45,42,0.1)] transition-all block h-full"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#F3EFE8]">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="px-3.5 py-3 bg-white flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#2F2D2A] truncate group-hover:text-[#B4925A] transition-colors">
                          {cat.name}
                        </span>
                        <span className="w-5 h-5 rounded-full bg-[#B4925A] group-hover:bg-[#9D7D49] text-white flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5">
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </Link>
                  )}
                />
              </section>
            );

          case 'mattresses': {
            const mattressList = filteredMattresses.length > 0 ? filteredMattresses : mattressProducts;
            return (
              <section key={sec.id} id="mattresses-showcase" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-[#F3EFE8]/85 border border-[#E6DFD3] rounded-xl p-5 sm:p-7 space-y-5 shadow-2xs">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E5DDD0] pb-4">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B4925A] block mb-1">
                        CANADIAN SLEEP COLLECTION · 120-NIGHT TRIAL
                      </span>
                      <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#2F2D2A]">
                        {sec.title || 'LUXURY CANADIAN MATTRESSES'}
                      </h2>
                      {sec.subtitle && (
                        <p className="text-xs sm:text-sm text-[#5C554C] mt-1 max-w-2xl">
                          {sec.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {([
                        { id: 'all', label: `All (${mattressProducts.length})` },
                        { id: '12in', label: '12" Luxury' },
                        { id: '9in', label: '9" Comfort' },
                        { id: '7in', label: '7" Everyday' },
                        { id: 'hybrid', label: 'Hybrid & Bamboo' }
                      ] as const).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setMattressFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-[4px] text-[11px] font-semibold tracking-wide transition-colors cursor-pointer ${
                            mattressFilter === tab.id
                              ? 'bg-[#2F2D2A] text-[#FAF8F4]'
                              : 'bg-white text-[#5C554C] border border-[#E2D9CB] hover:border-[#B4925A] hover:text-[#2F2D2A]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <ContentSlideCarousel<Product>
                    title=""
                    viewAllUrl={sec.buttonUrl || '/category/mattresses'}
                    viewAllLabel={sec.buttonText || 'VIEW ALL MATTRESSES'}
                    items={mattressList}
                    keyExtractor={(p) => p.id}
                    desktopCols={4}
                    tabletCols={2}
                    mobileCols={1}
                    renderItem={(product) => (
                      <ProductCard
                        product={product}
                        onQuickView={(p) => setQuickViewProduct(p)}
                      />
                    )}
                  />
                </div>
              </section>
            );
          }

          case 'studio_3d':
            return (
              <section key={sec.id} id="studio-3d" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B4925A] block">
                        REAL-TIME ARCHITECTURAL VIEWER
                      </span>
                      <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#2F2D2A] mt-0.5">
                        {sec.title}
                      </h2>
                      {sec.subtitle && (
                        <p className="text-xs sm:text-sm text-[#5C554C] mt-1 max-w-2xl">
                          {sec.subtitle}
                        </p>
                      )}
                    </div>
                    <Link
                      to={sec.buttonUrl || '/shop'}
                      className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#2F2D2A] hover:text-[#B4925A] transition-colors inline-flex items-center gap-1.5 shrink-0"
                    >
                      <span>{sec.buttonText || 'BROWSE FULL CATALOG'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <Suspense
                    fallback={
                      <div className="h-[470px] sm:h-[540px] lg:h-[580px] rounded-lg border border-[#E3D9C8] bg-[#F3EFE7] flex items-center justify-center text-xs text-[#6D655C]">
                        Loading North Haven 3D Studio...
                      </div>
                    }
                  >
                    <Furniture3DViewer initialModel="sectional" showModelSelector />
                  </Suspense>
                </motion.div>
              </section>
            );

          case 'value_props':
            return (
              <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <motion.div
                  initial={{ opacity: 0, x: 28 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-[#F3EFE8]/92 border border-[#E8E1D5] rounded-lg px-5 py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x lg:divide-[#E3DBCE] shadow-2xs"
                >
                  {VALUE_PROPS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4, delay: idx * 0.08 }}
                        className="flex items-start gap-3.5 lg:px-4 first:lg:pl-1 last:lg:pr-1"
                      >
                        <Icon className="w-7 h-7 text-[#B4925A] shrink-0 mt-0.5" strokeWidth={1.5} />
                        <div className="space-y-1">
                          <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#2F2D2A]">
                            {item.title}
                          </h3>
                          <p className="text-[11.5px] text-[#6D655C] leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </section>
            );

          case 'bestsellers': {
            const bestsellers = publishedProducts.filter((p) => p.isBestseller);
            const itemsToShow =
              bestsellers.length >= 4 ? bestsellers.slice(0, 8) : featuredProducts.slice(0, 8);
            return (
              <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ContentSlideCarousel<Product>
                  title={sec.title}
                  viewAllUrl={sec.buttonUrl || '/shop'}
                  viewAllLabel={sec.buttonText || 'VIEW ALL'}
                  items={itemsToShow}
                  keyExtractor={(p) => p.id}
                  desktopCols={4}
                  tabletCols={2}
                  mobileCols={1}
                  renderItem={(product) => (
                    <ProductCard
                      product={product}
                      onQuickView={(p) => setQuickViewProduct(p)}
                    />
                  )}
                />
              </section>
            );
          }

          case 'featured_products': {
            const curatedItems = featuredProducts.filter((p) => !p.isBestseller);
            const displayItems =
              curatedItems.length >= 4
                ? curatedItems.slice(0, 24)
                : publishedProducts.slice(0, 24);
            return (
              <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ContentSlideCarousel<Product>
                  title={sec.title}
                  subtitle={sec.subtitle}
                  viewAllUrl={sec.buttonUrl || '/shop'}
                  viewAllLabel={sec.buttonText || 'VIEW ALL'}
                  items={displayItems}
                  keyExtractor={(p) => p.id}
                  desktopCols={4}
                  tabletCols={2}
                  mobileCols={1}
                  renderItem={(product) => (
                    <ProductCard
                      product={product}
                      onQuickView={(p) => setQuickViewProduct(p)}
                    />
                  )}
                />
              </section>
            );
          }

          case 'promo_banner':
            return (
              <section key={sec.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="bg-[#EFEAE0]/95 border border-[#E5DDD0] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center shadow-xs">
                  <motion.div
                    initial={{ opacity: 0, x: -32 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-6 p-8 sm:p-10 lg:px-12 space-y-4"
                  >
                    <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#2F2D2A] leading-tight">
                      {sec.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5C554C] max-w-md leading-relaxed">
                      {sec.subtitle || sec.content}
                    </p>
                    <div className="pt-1">
                      <Link
                        to={sec.buttonUrl || '/category/mattresses'}
                        className="inline-block bg-[#B4925A] hover:bg-[#9D7D49] text-white font-semibold px-6 py-3 text-[11px] uppercase tracking-[0.1em] rounded-[4px] transition-all hover:-translate-y-0.5"
                      >
                        {sec.buttonText || 'EXPLORE MATTRESSES'}
                      </Link>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: 32 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-6 relative h-56 sm:h-64 lg:h-72 overflow-hidden"
                  >
                    <img
                      src={sec.image || '/assets/images/product_royal_mattress_1796358997224.jpg'}
                      alt={sec.title}
                      className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
                    />
                    <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-linear-to-r from-[#EFEAE0] to-transparent" />
                  </motion.div>
                </div>
              </section>
            );

          case 'testimonials':
            return (
              <section key={sec.id} id="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ContentSlideCarousel
                  title={sec.title}
                  titleExtra={
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-[#C29B59]">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#C29B59] text-[#C29B59]" />
                        ))}
                      </div>
                      <span className="text-xs text-[#6D655C]">
                        {sec.subtitle || '4.9 (2,500+ Reviews)'}
                      </span>
                    </div>
                  }
                  items={TESTIMONIALS}
                  keyExtractor={(t) => t.author}
                  desktopCols={3}
                  tabletCols={2}
                  mobileCols={1}
                  autoPlayMs={6000}
                  renderItem={(t) => (
                    <div className="bg-[#F3EFE8]/95 border border-[#E8E1D5] rounded-md p-6 flex flex-col justify-between space-y-3 h-full shadow-2xs">
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-3xl leading-none text-[#B4925A] select-none">
                            &ldquo;
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, sIdx) => (
                              <Star key={sIdx} className="w-3 h-3 fill-[#C29B59] text-[#C29B59]" />
                            ))}
                          </div>
                        </div>
                        <p className="text-[13px] text-[#3E3A35] leading-relaxed">
                          {t.quote}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-[#6D655C]">{t.author}</span>
                    </div>
                  )}
                />
              </section>
            );

          case 'guarantees':
            return (
              <section key={sec.id} className="bg-[#FAF8F4]/88 border-t border-[#EAE3D7] mt-4">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 items-center">
                    {PROMISE_ITEMS.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 12 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.4, delay: idx * 0.06 }}
                          className="flex items-center justify-center gap-2.5 text-center sm:text-left"
                        >
                          <Icon className="w-5 h-5 text-[#9C7F52] shrink-0" strokeWidth={1.6} />
                          <div>
                            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2F2D2A] leading-tight">
                              {item.top}
                            </div>
                            <div className="text-[11px] text-[#6D655C] leading-tight">{item.sub}</div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );

          case 'ai_concierge_banner':
            return (
              <section key={sec.id} id="ai-concierge" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55 }}
                  className="bg-[#2F2D2A] text-white p-8 sm:p-10 rounded-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md"
                >
                  <div className="max-w-2xl space-y-2">
                    <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#FAF8F4]">
                      {sec.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#D6CFC5] leading-relaxed">
                      {sec.content || sec.subtitle}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 shrink-0">
                    {onOpenAIChat && (
                      <button
                        type="button"
                        onClick={onOpenAIChat}
                        className="bg-[#B4925A] hover:bg-[#9D7D49] text-white font-semibold px-6 py-3 text-xs tracking-wider uppercase rounded-[4px] flex items-center gap-2 cursor-pointer transition-transform hover:-translate-y-0.5"
                      >
                        <Bot className="w-4 h-4" />
                        <span>Ask AI Concierge</span>
                      </button>
                    )}
                    {settings.header.enableWhatsApp !== false && (
                      <a
                        href={formattedWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#25D366] hover:bg-[#1ebd59] text-white font-semibold px-6 py-3 text-xs tracking-wider uppercase rounded-[4px] flex items-center gap-2 transition-transform hover:-translate-y-0.5"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>WhatsApp Customer Support</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              </section>
            );

          case 'location_map':
          case 'showroom_banner':
            return <ShowroomSection key={sec.id} />;

          default:
            return null;
        }
      })}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 bg-[#2F2D2A]/75 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-[#FAF8F4] max-w-2xl w-full rounded-md overflow-hidden shadow-2xl border border-[#E5DDD0] p-6 space-y-4 relative max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 text-[#6D655C] hover:text-[#2F2D2A] font-bold text-lg cursor-pointer"
            >
              ✕
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div className="w-full h-64 rounded-sm overflow-hidden border border-[#E5DDD0]">
                <BrandedProductImage
                  src={quickViewProduct.image}
                  alt={quickViewProduct.name}
                  className="w-full h-64 object-cover"
                  badgePosition="bottom-right"
                />
              </div>
              <div className="space-y-3">
                <span className="text-[11px] font-semibold text-[#B4925A] uppercase tracking-wider">
                  {quickViewProduct.category}
                </span>
                <h3 className="font-serif text-2xl font-normal text-[#2F2D2A]">
                  {quickViewProduct.name}
                </h3>
                {(() => {
                  const pInfo = formatChristmasPrice(quickViewProduct.price, settings.promo);
                  return pInfo.hasNumericPrice ? (
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-lg font-semibold text-[#2F2D2A] tabular-nums">
                        {pInfo.discountedDisplay}
                      </span>
                      {pInfo.discountActive && (
                        <>
                          <span className="text-xs text-[#8A8073] line-through tabular-nums">
                            {pInfo.originalDisplay}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9C7F52]">
                            {pInfo.badgeText}
                          </span>
                        </>
                      )}
                    </div>
                  ) : null;
                })()}
                <p className="text-xs text-[#5C554C] leading-relaxed">
                  {quickViewProduct.description}
                </p>
                <div className="text-xs text-[#4A453E] space-y-1">
                  <div><strong>Material:</strong> {quickViewProduct.material}</div>
                  {quickViewProduct.dimensions && (
                    <div><strong>Dimensions:</strong> {quickViewProduct.dimensions}</div>
                  )}
                </div>
                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(quickViewProduct, 1);
                      setQuickViewProduct(null);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-[#B4925A] hover:bg-[#9D7D49] text-white py-2.5 text-xs font-semibold rounded-[4px] uppercase tracking-wider cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>
                  <Link
                    to={`/product/${quickViewProduct.slug}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="block text-center border border-[#D8CFC2] hover:border-[#2F2D2A] text-[#2F2D2A] py-2 text-xs font-semibold rounded-[4px]"
                  >
                    Inspect in 3D &amp; Full Details
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
