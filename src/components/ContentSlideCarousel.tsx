import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface SlideCarouselProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor: (item: T, index: number) => string;
  title?: React.ReactNode;
  subtitle?: string;
  titleExtra?: React.ReactNode;
  viewAllUrl?: string;
  viewAllLabel?: string;
  desktopCols?: 3 | 4;
  tabletCols?: 2 | 3;
  mobileCols?: 1 | 2;
  autoPlayMs?: number;
  className?: string;
  gridGapClass?: string;
}

export function ContentSlideCarousel<T>({
  items,
  renderItem,
  keyExtractor,
  title,
  subtitle,
  titleExtra,
  viewAllUrl,
  viewAllLabel = 'VIEW ALL',
  desktopCols = 4,
  tabletCols = 2,
  mobileCols = 1,
  autoPlayMs = 0,
  className = '',
  gridGapClass = 'gap-5'
}: SlideCarouselProps<T>) {
  const [cols, setCols] = useState<number>(() => {
    if (typeof window === 'undefined') return desktopCols;
    if (window.innerWidth >= 1024) return desktopCols;
    if (window.innerWidth >= 640) return tabletCols;
    return mobileCols;
  });

  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      if (w >= 1024) setCols(desktopCols);
      else if (w >= 640) setCols(tabletCols);
      else setCols(mobileCols);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, [desktopCols, tabletCols, mobileCols]);

  const totalSlides = Math.max(1, Math.ceil(items.length / Math.max(cols, 1)));

  useEffect(() => {
    if (slideIndex >= totalSlides) {
      setSlideIndex(0);
    }
  }, [totalSlides, slideIndex]);

  useEffect(() => {
    if (!autoPlayMs || totalSlides <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSlideIndex((prev) => (prev + 1) % totalSlides);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [autoPlayMs, totalSlides, isPaused]);

  const visibleItems = useMemo(() => {
    if (items.length === 0) return [];
    const start = slideIndex * cols;
    const slice = items.slice(start, start + cols);
    // Keep slide deck symmetrically full when wrapping last slide on larger screens if desired
    if (slice.length < cols && items.length >= cols) {
      const needed = cols - slice.length;
      return [...slice, ...items.slice(0, needed)];
    }
    return slice;
  }, [items, slideIndex, cols]);

  const goPrev = () => {
    if (totalSlides <= 1) return;
    setDirection(-1);
    setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goNext = () => {
    if (totalSlides <= 1) return;
    setDirection(1);
    setSlideIndex((prev) => (prev + 1) % totalSlides);
  };

  const goTo = (idx: number) => {
    if (idx === slideIndex) return;
    setDirection(idx > slideIndex ? 1 : -1);
    setSlideIndex(idx);
  };

  const gridColsClass =
    cols === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : cols === 3
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : cols === 2
          ? 'grid-cols-2'
          : 'grid-cols-1';

  return (
    <div
      className={className}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Header Row with Slide Controls */}
      {(title || viewAllUrl || totalSlides > 1) && (
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            {title && (
              <h2 className="text-[14px] sm:text-[15px] font-semibold uppercase tracking-[0.06em] text-[#2F2D2A]">
                {title}
              </h2>
            )}
            {titleExtra}
            {subtitle && (
              <p className="text-xs text-[#6D655C] w-full mt-0.5">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {totalSlides > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-[4px] border border-[#DED5C7] bg-white/95 hover:bg-[#B4925A] hover:border-[#B4925A] text-[#2F2D2A] hover:text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-medium text-[#6D655C] tabular-nums px-1.5 select-none">
                  {slideIndex + 1} / {totalSlides}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-[4px] border border-[#DED5C7] bg-white/95 hover:bg-[#B4925A] hover:border-[#B4925A] text-[#2F2D2A] hover:text-white flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {viewAllUrl && (
              <Link
                to={viewAllUrl}
                className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5C554C] hover:text-[#B4925A] transition-colors"
              >
                {viewAllLabel}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Animated Slide Track */}
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={`slide-${slideIndex}-${cols}`}
            custom={direction}
            variants={{
              enter: (dir: number) => ({
                x: dir > 0 ? 54 : -54,
                opacity: 0
              }),
              center: {
                x: 0,
                opacity: 1
              },
              exit: (dir: number) => ({
                x: dir > 0 ? -54 : 54,
                opacity: 0
              })
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className={`grid ${gridColsClass} ${gridGapClass}`}
          >
            {visibleItems.map((item, idx) => (
              <motion.div
                key={`${slideIndex}-${keyExtractor(item, idx)}-${idx}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: idx * 0.045 }}
                whileHover={{ y: -4 }}
                className="h-full"
              >
                {renderItem(item, idx)}
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slim Slide Progress Bar Indicators */}
      {totalSlides > 1 && (
        <div className="flex items-center justify-center gap-2 mt-5">
          {Array.from({ length: totalSlides }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-[2px] transition-all duration-300 cursor-pointer ${
                i === slideIndex
                  ? 'w-8 bg-[#B4925A]'
                  : 'w-3 bg-[#DCD3C4] hover:bg-[#C5A46D]'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
