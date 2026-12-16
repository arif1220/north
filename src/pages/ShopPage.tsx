import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { useCMS } from '../context/CMSContext';
import { ProductCard } from '../components/ProductCard';
import { BrandedProductImage } from '../components/BrandedProductImage';
import { SEOHead } from '../components/SEOHead';
import { formatChristmasPrice } from '../utils/pricing';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { Search, Filter, RefreshCw, Layers, ShoppingCart } from 'lucide-react';

export const ShopPage: React.FC = () => {
  const { products, categories, settings } = useCMS();
  const { addToCart } = useCart();
  const location = useLocation();
  const { slug } = useParams<{ slug?: string }>();

  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';
  const initialCategory = slug || queryParams.get('category') || '';
  const initialSub = queryParams.get('sub') || '';

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState(initialSub);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(24);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSelectedCategory(slug || params.get('category') || '');
    setSelectedSubcategory(params.get('sub') || '');
    setSearch(params.get('search') || '');
    setVisibleLimit(24);
  }, [slug, location.search]);

  // Extract available materials dynamically
  const availableMaterials = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.material) {
        p.material.split(',').forEach(m => set.add(m.trim()));
      }
    });
    return Array.from(set).slice(0, 8);
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (!p.published) return false;

      if (selectedCategory && p.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        const catObj = categories.find(c => c.slug === selectedCategory.toLowerCase());
        if (!catObj || p.category.toLowerCase() !== catObj.name.toLowerCase()) {
          return false;
        }
      }

      if (selectedSubcategory && p.subcategory?.toLowerCase() !== selectedSubcategory.toLowerCase()) {
        return false;
      }

      if (selectedMaterial && !p.material.toLowerCase().includes(selectedMaterial.toLowerCase())) {
        return false;
      }

      if (search) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [products, categories, selectedCategory, selectedSubcategory, selectedMaterial, search]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedSubcategory('');
    setSelectedMaterial('');
  };

  const activeCategoryObj = categories.find(
    (c) =>
      c.slug.toLowerCase() === selectedCategory.toLowerCase() ||
      c.name.toLowerCase() === selectedCategory.toLowerCase()
  );

  const seoTitle = activeCategoryObj
    ? `${activeCategoryObj.name} Canada (CAD) | North Haven`
    : search
      ? `Search "${search}" Furniture (CAD) | North Haven`
      : 'Luxury Furniture & Mattresses Catalog (CAD) | North Haven';

  const seoDescription = activeCategoryObj
    ? `Shop ${activeCategoryObj.name} at North Haven in Canadian Dollars (CAD). Free delivery GTA, Cash on Delivery checkout & North York showroom support.`
    : 'Browse 570+ luxury sofas, sectionals, bedroom suites, bunk beds, dining sets & Canadian mattresses in CAD with free delivery GTA.';

  const shopSchema = useMemo(
    () => [
      {
        '@type': 'CollectionPage',
        name: activeCategoryObj ? activeCategoryObj.name : 'North Haven Furniture & Mattresses Catalog',
        description: seoDescription,
        numberOfItems: filteredProducts.length
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://northhavenca.com/' },
          { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://northhavenca.com/shop' },
          ...(activeCategoryObj
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: activeCategoryObj.name,
                  item: `https://northhavenca.com/category/${activeCategoryObj.slug}`
                }
              ]
            : [])
        ]
      }
    ],
    [activeCategoryObj, seoDescription, filteredProducts.length]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        image={activeCategoryObj?.image || '/assets/images/hero_luna_sectional_1796358996933.jpg'}
        schema={shopSchema}
      />
      {/* Page Header */}
      <div className="border-b border-stone-200 pb-8 mb-8">
        <span className="text-[11px] font-bold tracking-[0.25em] text-[#c5a880] uppercase block">
          NORTH HAVEN SHOWROOM CATALOG
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 uppercase tracking-wide mt-1">
          FINE FURNITURE COLLECTION
        </h1>
        <p className="text-xs text-stone-600 mt-2 max-w-2xl leading-relaxed">
          Browse our handcrafted custom sectionals, solid wood dining tables, channel-tufted upholstered beds, and orthopedic mattresses. Book your order directly on our website with Cash on Delivery, or message WhatsApp Customer Support for product questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sidebar Filters */}
        <div className="bg-white p-6 border border-stone-200 rounded-sm space-y-6 shadow-2xs">
          <div className="flex items-center justify-between pb-4 border-b border-stone-100">
            <h3 className="font-serif text-sm font-bold uppercase tracking-wider text-stone-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#c5a880]" /> Filters
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-[11px] text-stone-500 hover:text-stone-900 font-medium flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Search Box */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">Search</label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, material, SKU..."
                className="w-full bg-stone-50 border border-stone-200 rounded-xs py-2 pl-8 pr-3 text-xs text-stone-900 focus:outline-hidden focus:border-[#c5a880]"
              />
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-3" />
            </div>
          </div>

          {/* Categories Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">Room & Category</label>
            <div className="space-y-1 text-xs">
              <button
                onClick={() => { setSelectedCategory(''); setSelectedSubcategory(''); }}
                className={`w-full text-left px-3 py-1.5 rounded-xs font-medium transition-colors ${
                  !selectedCategory ? 'bg-stone-900 text-white font-bold' : 'hover:bg-stone-100 text-stone-700'
                }`}
              >
                All Categories ({products.filter(p => p.published).length})
              </button>
              {categories.map((cat) => (
                <div key={cat.id} className="space-y-1">
                  <button
                    onClick={() => { setSelectedCategory(cat.slug); setSelectedSubcategory(''); }}
                    className={`w-full text-left px-3 py-1.5 rounded-xs font-medium transition-colors flex items-center justify-between ${
                      selectedCategory.toLowerCase() === cat.slug.toLowerCase() || selectedCategory.toLowerCase() === cat.name.toLowerCase()
                        ? 'bg-[#c5a880] text-stone-950 font-bold'
                        : 'hover:bg-stone-100 text-stone-700'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[10px] opacity-70">
                      {products.filter(p => p.published && p.category.toLowerCase() === cat.name.toLowerCase()).length}
                    </span>
                  </button>

                  {/* Subcategories list when selected */}
                  {(selectedCategory.toLowerCase() === cat.slug.toLowerCase() || selectedCategory.toLowerCase() === cat.name.toLowerCase()) &&
                    cat.subcategories && (
                      <div className="pl-4 space-y-1 text-[11px]">
                        {cat.subcategories.map((sub, i) => (
                          <button
                            key={i}
                            onClick={() => setSelectedSubcategory(sub)}
                            className={`block w-full text-left py-1 px-2 rounded-xs ${
                              selectedSubcategory === sub ? 'font-bold text-stone-950 bg-stone-200' : 'text-stone-600 hover:text-stone-900'
                            }`}
                          >
                            • {sub}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>

          {/* Material Filter */}
          {availableMaterials.length > 0 && (
            <div className="space-y-2 pt-4 border-t border-stone-100">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">Material & Finish</label>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectedMaterial('')}
                  className={`px-2.5 py-1 rounded-[4px] border transition-all cursor-pointer ${
                    !selectedMaterial ? 'bg-[#2F2D2A] text-white border-[#2F2D2A] font-semibold' : 'bg-[#FAF8F4] border-[#E5DDD0] text-[#5C554C]'
                  }`}
                >
                  All
                </button>
                {availableMaterials.map((mat, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setSelectedMaterial(mat)}
                    className={`px-2.5 py-1 rounded-[4px] border transition-all cursor-pointer ${
                      selectedMaterial === mat ? 'bg-[#B4925A] text-white border-[#B4925A] font-semibold' : 'bg-[#FAF8F4] border-[#E5DDD0] text-[#5C554C] hover:border-[#B4925A]'
                    }`}
                  >
                    {mat}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-stone-500 pb-2 border-b border-stone-200">
            <span>
              Showing <strong>{filteredProducts.length}</strong> products
            </span>
            {selectedCategory && (
              <span className="font-semibold text-stone-900 uppercase">
                Filter: {selectedCategory} {selectedSubcategory ? `> ${selectedSubcategory}` : ''}
              </span>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white border border-stone-200 rounded-sm p-8 space-y-3">
              <Layers className="w-10 h-10 text-stone-300 mx-auto" />
              <h3 className="font-serif text-lg font-bold text-stone-800">No matching products found</h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                Try loosening your filters or search keywords, or ask our AI Concierge for custom furniture recommendations.
              </p>
              <button
                onClick={handleResetFilters}
                className="inline-block bg-stone-900 text-white px-4 py-2 text-xs font-bold uppercase rounded-xs"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.slice(0, visibleLimit).map((product, idx) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: Math.min((idx % 24) * 0.03, 0.25) }}
                  >
                    <ProductCard
                      product={product}
                      onQuickView={(p) => setQuickViewProduct(p)}
                    />
                  </motion.div>
                ))}
              </div>

              {visibleLimit < filteredProducts.length && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + 24)}
                    className="bg-[#2F2D2A] hover:bg-[#B4925A] text-white px-7 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                  >
                    Load More Products ({filteredProducts.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 bg-stone-900/75 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-sm overflow-hidden shadow-2xl border border-stone-200 animate-fadeIn p-6 space-y-4 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-900 font-bold text-lg"
            >
              ✕
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="w-full h-64 rounded-sm overflow-hidden border border-stone-200">
                <BrandedProductImage
                  src={quickViewProduct.image}
                  alt={quickViewProduct.name}
                  className="w-full h-64 object-cover"
                  badgePosition="bottom-right"
                />
              </div>
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-[#c5a880] uppercase tracking-wider">
                  {quickViewProduct.category}
                </span>
                <h3 className="font-serif text-xl font-bold text-stone-900">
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
                <p className="text-xs text-stone-600 leading-relaxed">
                  {quickViewProduct.description}
                </p>
                <div className="text-xs text-stone-700 space-y-1 font-mono">
                  <div><strong>Material:</strong> {quickViewProduct.material}</div>
                  <div><strong>Dimensions:</strong> {quickViewProduct.dimensions}</div>
                  <div><strong>Availability:</strong> {quickViewProduct.availability}</div>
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
                  {settings.header.enableWhatsApp !== false && (
                    <a
                      href={`https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello North Haven Customer Support, I have a question about ${quickViewProduct.name} (SKU: ${quickViewProduct.sku})`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-center bg-[#2F2D2A] hover:bg-[#25D366] text-white py-2.5 text-xs font-semibold rounded-[4px] uppercase tracking-wider transition-colors"
                    >
                      WhatsApp Customer Support
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
