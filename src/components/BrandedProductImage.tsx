import React, { useState, useEffect } from 'react';
import { DEFAULT_BRAND_LOGO_URL } from './BrandLogo';

interface BrandedProductImageProps {
  src: string;
  alt: string;
  className?: string;
  badgePosition?: 'top-left' | 'bottom-right' | 'bottom-left';
  fallbackSrc?: string;
  compactBadge?: boolean;
}

const DEFAULT_FALLBACK = '/assets/images/hero_luna_sectional_1796358996933.jpg';

export const BrandedProductImage: React.FC<BrandedProductImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  badgePosition = 'top-left',
  fallbackSrc = DEFAULT_FALLBACK,
  compactBadge = true
}) => {
  const [resolvedSrc, setResolvedSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setResolvedSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  const posClass =
    badgePosition === 'bottom-right'
      ? 'bottom-2.5 right-2.5'
      : badgePosition === 'bottom-left'
        ? 'bottom-2.5 left-2.5'
        : 'top-2.5 left-2.5';

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        onError={() => {
          if (resolvedSrc !== fallbackSrc) {
            setResolvedSrc(fallbackSrc);
          }
        }}
        className={className}
      />
      <div
        className={`pointer-events-none absolute ${posClass} z-10 bg-[#FAF8F4]/95 backdrop-blur-[2px] border border-[#B4925A]/50 rounded-[4px] shadow-xs ${
          compactBadge ? 'px-1.5 py-0.5' : 'px-2.5 py-1'
        }`}
      >
        <img
          src={DEFAULT_BRAND_LOGO_URL}
          alt="North Haven"
          className={`${
            compactBadge ? 'h-6 sm:h-7' : 'h-9 sm:h-11'
          } w-auto object-contain mix-blend-multiply select-none`}
        />
      </div>
    </div>
  );
};
