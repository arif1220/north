import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useCMS } from '../context/CMSContext';
import { BrandedProductImage } from './BrandedProductImage';
import { formatChristmasPrice } from '../utils/pricing';
import { ShoppingCart, Eye, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart } = useCart();
  const { settings } = useCMS();
  const [imgHover, setImgHover] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const priceInfo = formatChristmasPrice(product.price, settings.promo);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const displaySrc =
    imgHover && product.gallery && product.gallery.length > 1
      ? product.gallery[1]
      : product.image;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="group bg-white border border-[#EAE3D7] rounded-[6px] overflow-hidden shadow-[0_2px_10px_rgba(47,45,42,0.03)] hover:shadow-[0_14px_30px_rgba(47,45,42,0.09)] transition-shadow duration-300 flex flex-col justify-between h-full"
      onMouseEnter={() => setImgHover(true)}
      onMouseLeave={() => setImgHover(false)}
    >
      {/* Branded Photo Area */}
      <Link to={`/product/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-[#F3EFE8] block">
        <BrandedProductImage
          src={displaySrc}
          alt={product.name}
          badgePosition="top-left"
          compactBadge
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product);
            }}
            className="absolute bottom-2.5 right-2.5 z-20 bg-white/95 hover:bg-[#2F2D2A] hover:text-white text-[#2F2D2A] p-2 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
            title="Quick View"
            aria-label={`Quick view ${product.name}`}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        )}
      </Link>

      {/* Product Title + Price & Add To Cart Row */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-1">
          {priceInfo.discountActive && (
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9C7F52]">
              {priceInfo.badgeText}
            </div>
          )}
          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="font-sans text-[15px] font-medium text-[#2F2D2A] group-hover:text-[#B4925A] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="min-w-0">
            {priceInfo.hasNumericPrice ? (
              <div className="flex items-baseline gap-x-1.5 gap-y-0.5 flex-wrap">
                <span className="text-[14px] sm:text-[15px] font-semibold text-[#2F2D2A] tabular-nums whitespace-nowrap">
                  {priceInfo.discountedDisplay}
                </span>
                {priceInfo.discountActive && (
                  <span className="text-[11px] text-[#8A8073] line-through tabular-nums whitespace-nowrap">
                    {priceInfo.originalDisplay}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-[13px] font-semibold text-[#2F2D2A]">
                {priceInfo.discountedDisplay}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-3.5 py-2 rounded-[4px] transition-colors cursor-pointer shrink-0 ${
              justAdded
                ? 'bg-[#2F2D2A] text-white'
                : 'bg-[#B4925A] hover:bg-[#9D7D49] text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
