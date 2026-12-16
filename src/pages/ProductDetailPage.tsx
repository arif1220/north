import React, { useState, useEffect, lazy, Suspense } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useCMS } from '../context/CMSContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { BrandedProductImage } from '../components/BrandedProductImage';
import { SEOHead } from '../components/SEOHead';
import { mapProductCategoryToModelKey } from '../three/threeModels';
import { formatChristmasPrice } from '../utils/pricing';
import { MessageSquare, Phone, MapPin, CheckCircle2, Truck, ShieldCheck, ShoppingCart, Image as ImageIcon, Box } from 'lucide-react';

const Furniture3DViewer = lazy(() =>
  import('../components/Furniture3DViewer').then((m) => ({ default: m.Furniture3DViewer }))
);

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, settings, isAdminLoggedIn } = useCMS();
  const { addToCart } = useCart();

  const product = products.find((p) => (p.slug === slug || p.id === slug) && (p.published || isAdminLoggedIn));
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'photos' | '3d'>('photos');

  useEffect(() => {
    setSelectedImage(null);
    setViewMode('photos');
  }, [slug]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#2F2D2A]">Product Not Found</h2>
        <p className="text-xs text-[#6D655C]">The product you are looking for may have been moved or updated.</p>
        <Link to="/shop" className="inline-block bg-[#B4925A] text-white px-6 py-2.5 text-xs font-semibold uppercase rounded-sm">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const currentMainImage = selectedImage || product.image;
  const matched3DModel = mapProductCategoryToModelKey(product.category, product.subcategory, product.name);

  const whatsappMessage = `Hello North Haven Customer Support,

I have a product support question before placing my website order:

Product: ${product.name}
SKU: ${product.sku}
Category: ${product.category}
Material: ${product.material}
Dimensions: ${product.dimensions || 'N/A'}
Product URL: ${window.location.origin}/product/${product.slug}

Could you please clarify availability or delivery details? Thank you.`;

  const whatsappUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.subcategory === product.subcategory))
    .slice(0, 4);

  const prodPriceInfo = formatChristmasPrice(product.price, settings.promo);
  const categorySlug = product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const productUrl = `${window.location.origin}/product/${product.slug}`;
  const productSeoTitle = product.seoTitle || `${product.name} | North Haven Canada`;
  const rawShort = product.seoDescription || product.shortDescription || product.description || '';
  const productSeoDesc = `${rawShort.slice(0, 108).trim()} Priced in CAD with free delivery GTA & Cash on Delivery.`.trim();

  const productSchema = [
    {
      '@type': 'Product',
      name: product.name,
      sku: product.sku,
      mpn: product.sku,
      category: product.category,
      material: product.material,
      color: product.color || product.finish,
      description: product.description,
      image: [
        product.image,
        ...(product.gallery || []).filter((g) => g !== product.image)
      ].map((img) => (img.startsWith('http') ? img : `${window.location.origin}${img.startsWith('/') ? img : `/${img}`}`)),
      brand: {
        '@type': 'Brand',
        name: 'North Haven'
      },
      ...(prodPriceInfo.hasNumericPrice
        ? {
            offers: {
              '@type': 'Offer',
              url: productUrl,
              priceCurrency: 'CAD',
              price: String(prodPriceInfo.discountedNum),
              availability: 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
              seller: {
                '@type': 'Organization',
                name: 'North Haven Fine Furniture'
              },
              shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                  '@type': 'MonetaryAmount',
                  value: '0',
                  currency: 'CAD'
                },
                shippingDestination: {
                  '@type': 'DefinedRegion',
                  addressCountry: 'CA'
                }
              },
              hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'CA',
                returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
                merchantReturnDays: 30
              }
            }
          }
        : {})
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Shop', item: `${window.location.origin}/shop` },
        { '@type': 'ListItem', position: 3, name: product.category, item: `${window.location.origin}/category/${categorySlug}` },
        { '@type': 'ListItem', position: 4, name: product.name, item: productUrl }
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans space-y-12 text-[#2F2D2A]">
      <SEOHead
        title={productSeoTitle}
        description={productSeoDesc}
        image={product.image}
        type="product"
        schema={productSchema}
      />
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#6D655C] font-medium">
        <Link to="/" className="hover:text-[#2F2D2A]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#2F2D2A]">Shop</Link>
        <span>/</span>
        <Link to={`/category/${product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="hover:text-[#2F2D2A]">{product.category}</Link>
        <span>/</span>
        <span className="text-[#2F2D2A] font-semibold truncate">{product.name}</span>
      </div>

      {/* Main Detail Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Gallery / Interactive 3D Column (7 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7 space-y-4"
        >
          {/* Mode Switcher Bar: Photos vs 3D Interactive Studio */}
          <div className="flex items-center justify-between gap-2 bg-white border border-[#E6DFD3] rounded-[6px] p-1.5 w-fit">
            <button
              type="button"
              onClick={() => setViewMode('photos')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                viewMode === 'photos'
                  ? 'bg-[#2F2D2A] text-white'
                  : 'text-[#5C554C] hover:text-[#2F2D2A]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Photos &amp; Gallery</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-[#B4925A] text-white'
                  : 'text-[#5C554C] hover:text-[#2F2D2A]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Interactive Model</span>
            </button>
          </div>

          {viewMode === '3d' ? (
            <Suspense
              fallback={
                <div className="h-[460px] rounded-md border border-[#E6DFD3] bg-[#F3EFE8] flex items-center justify-center text-xs text-[#6D655C]">
                  Loading 3D Interactive Studio...
                </div>
              }
            >
              <Furniture3DViewer
                initialModel={matched3DModel}
                showModelSelector={false}
                heightClass="h-[420px] sm:h-[460px]"
                productTitle={product.name}
                productSubtitle={product.dimensions || product.material}
              />
            </Suspense>
          ) : (
            <>
              <div className="bg-[#F3EFE8] border border-[#E6DFD3] rounded-md overflow-hidden aspect-4/3 relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentMainImage}
                    initial={{ opacity: 0.4, x: 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0.4, x: -28 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full"
                  >
                    <BrandedProductImage
                      src={currentMainImage}
                      alt={product.name}
                      badgePosition="bottom-right"
                      compactBadge={false}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Thumbnails */}
              {product.gallery && product.gallery.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                  {product.gallery.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      className={`w-20 h-20 rounded-sm border-2 overflow-hidden shrink-0 transition-all cursor-pointer ${
                        currentMainImage === img ? 'border-[#B4925A] ring-2 ring-[#B4925A]/25' : 'border-[#E6DFD3] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </motion.div>

        {/* Product Info Column (5 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-5 space-y-6 bg-white p-8 border border-[#E6DFD3] rounded-md shadow-2xs"
        >
          <div>
            <div className="flex items-center justify-between text-xs text-[#6D655C] font-semibold uppercase tracking-wider">
              <span>{product.category} {product.subcategory ? `> ${product.subcategory}` : ''}</span>
              <span className="font-mono text-[#8A8073]">SKU: {product.sku}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-normal text-[#2F2D2A] tracking-tight mt-1.5 leading-snug">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {(() => {
                const priceInfo = formatChristmasPrice(product.price, settings.promo);
                return priceInfo.hasNumericPrice ? (
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-2xl font-semibold text-[#2F2D2A] tabular-nums">
                      {priceInfo.discountedDisplay}
                    </span>
                    {priceInfo.discountActive && (
                      <>
                        <span className="text-sm text-[#8A8073] line-through tabular-nums">
                          {priceInfo.originalDisplay}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9C7F52]">
                          {priceInfo.badgeText}
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <span className="text-base font-semibold text-[#9C7F52]">
                    {priceInfo.discountedDisplay}
                  </span>
                );
              })()}
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-sm border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {product.availability || 'In Stock'}
              </span>
            </div>
            {product.leadTime && (
              <p className="text-[11px] text-[#6D655C] mt-1.5">{product.leadTime}</p>
            )}
          </div>

          <p className="text-xs text-[#5C554C] leading-relaxed border-t border-[#EFEAE0] pt-4">
            {product.description}
          </p>

          {/* Key Specs Quick Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF8F4] p-4 border border-[#EAE3D7] rounded-sm">
            <div>
              <span className="font-semibold block uppercase text-[10px] tracking-wider text-[#7A7165]">Material</span>
              <span className="text-[#2F2D2A] font-medium">{product.material}</span>
            </div>
            <div>
              <span className="font-semibold block uppercase text-[10px] tracking-wider text-[#7A7165]">Finish / Color</span>
              <span className="text-[#2F2D2A] font-medium">{product.color || product.finish}</span>
            </div>
            <div className="col-span-2 pt-2 border-t border-[#E6DFD3]">
              <span className="font-semibold block uppercase text-[10px] tracking-wider text-[#7A7165]">Dimensions</span>
              <span className="text-[#2F2D2A] font-mono font-semibold">{product.dimensions}</span>
            </div>
          </div>

          {/* Primary Buying / Inquiry CTAs */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="w-full flex items-center justify-center gap-2 bg-[#B4925A] hover:bg-[#9D7D49] text-white py-3.5 px-4 rounded-[4px] font-semibold text-xs tracking-widest uppercase transition-colors shadow-xs cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>

            {settings.header.enableWhatsApp !== false && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#2F2D2A] hover:bg-[#25D366] text-white py-3 px-4 rounded-[4px] font-semibold text-xs tracking-widest uppercase transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp Customer Support</span>
              </a>
            )}

            <a
              href={`tel:${settings.phone}`}
              className="w-full flex items-center justify-center gap-2 border border-[#D8CFC2] hover:border-[#2F2D2A] text-[#2F2D2A] py-2.5 px-4 rounded-[4px] font-semibold text-xs tracking-wider uppercase transition-colors"
            >
              <Phone className="w-4 h-4 text-[#B4925A]" />
              <span>Call Showroom: {settings.phone}</span>
            </a>
          </div>

          {/* Showroom Perks */}
          <div className="pt-4 border-t border-stone-100 space-y-2 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#c5a880] shrink-0" />
              <span>Available for viewing at 120 Norfinch Dr, North York</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#c5a880] shrink-0" />
              <span>White-Glove Delivery &amp; Assembly across Greater Toronto Area</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#c5a880] shrink-0" />
              <span>Full Manufacturer Quality &amp; Frame Warranty</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Specifications & Features Tab Section */}
      <div className="bg-white p-8 border border-stone-200 rounded-sm shadow-2xs space-y-6">
        <h3 className="font-serif text-xl font-bold text-stone-900 uppercase tracking-wide border-b border-stone-200 pb-3">
          DETAILED SPECIFICATIONS &amp; CRAFTSMANSHIP
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
          {/* Key Features List */}
          {product.features && product.features.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-stone-900 uppercase tracking-wider">Key Product Highlights</h4>
              <ul className="space-y-2">
                {product.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2 text-stone-700">
                    <CheckCircle2 className="w-4 h-4 text-[#c5a880] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Technical Specs Table */}
          {product.specifications && (
            <div className="space-y-3">
              <h4 className="font-bold text-stone-900 uppercase tracking-wider">Technical Breakdown</h4>
              <div className="border border-stone-200 divide-y divide-stone-200 rounded-xs">
                {Object.entries(product.specifications).map(([key, val], idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-stone-50/50">
                    <span className="font-semibold text-stone-600">{key}</span>
                    <span className="text-stone-900 font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Showroom Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-6">
          <h3 className="font-serif text-2xl font-bold text-stone-900 uppercase tracking-wide border-b border-stone-200 pb-3">
            YOU MAY ALSO LIKE
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
