import React, { useEffect, useState } from 'react';
import { ChevronsRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../SafeImage';
import { ProductCategory } from '../../types/store';
import { DEFAULT_STOREFRONT_CONFIG } from '../../data/seedData';

interface StorefrontBottomBannerProps {
  onShopNow: (category?: ProductCategory | 'Todos') => void;
  compact?: boolean;
}

export const StorefrontBottomBanner: React.FC<StorefrontBottomBannerProps> = ({
  onShopNow,
  compact = false,
}) => {
  const { settings } = useStore();
  const cfg = settings.storefrontConfig;
  const fallbackBanner = DEFAULT_STOREFRONT_CONFIG.bottomBanner!;
  const bottomBanner = cfg.bottomBanner || fallbackBanner;
  const slides = Array.isArray(bottomBanner.slides) ? bottomBanner.slides : [];
  const visualSlides = slides.filter((s) => Boolean(s.image && s.image.trim()));
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (visualSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % visualSlides.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [visualSlides.length, activeSlide]);

  const safeSlideIdx = activeSlide < visualSlides.length ? activeSlide : 0;
  const currentSlide = visualSlides[safeSlideIdx];
  const hasVisualSlides = visualSlides.length > 0;

  return (
    <section
      aria-label="Banner de pagamento na entrega"
      className={compact ? 'bg-white pt-2 pb-5 sm:pb-6' : 'bg-white pt-2 pb-6 sm:pb-8'}
    >
      {/* 1366 x 156 px (~8.76:1) WEBP Banner Container */}
      <div className="max-w-[1366px] mx-auto px-4 sm:px-6 lg:px-8">
        {hasVisualSlides && currentSlide ? (
          <div className="relative w-full aspect-[1366/156] min-h-[82px] sm:min-h-[112px] lg:min-h-[156px] rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[#09090B] text-white shadow-[0_10px_28px_-16px_rgba(0,0,0,0.4)]">
            <SafeImage
              src={currentSlide.image}
              alt={currentSlide.caption || bottomBanner.title}
              className="w-full h-full object-cover object-center block transition-opacity duration-300"
            />

            {/* Subtle edge dark vignette + left legibility scrim */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_40px_10px_rgba(9,9,11,0.8)]" />
            <div className="absolute inset-y-0 left-0 w-[68%] sm:w-[54%] bg-gradient-to-r from-[#09090B]/90 via-[#09090B]/55 to-transparent pointer-events-none" />

            {/* Compact Slim Copy + CTA fitting 8.76:1 Strip */}
            <div className="absolute inset-0 z-10 px-4 sm:px-7 lg:px-9 flex items-center justify-between gap-3 pointer-events-none">
              <div className="min-w-0 max-w-[70%]">
                <h2 className="text-xs sm:text-lg lg:text-xl font-semibold tracking-tight uppercase leading-tight text-white truncate drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                  {bottomBanner.title || fallbackBanner.title}
                </h2>
                <p className="hidden sm:block text-[11px] lg:text-xs text-white/85 truncate mt-0.5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
                  {bottomBanner.subtitle || fallbackBanner.subtitle}
                </p>
              </div>

              <div className="pointer-events-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onShopNow(bottomBanner.targetCategory || 'Todos')}
                  className="inline-flex items-center gap-1 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full bg-white text-[#111111] text-[10px] sm:text-xs font-semibold hover:bg-neutral-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md"
                >
                  <span>{bottomBanner.ctaText || fallbackBanner.ctaText}</span>
                  <ChevronsRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative w-full aspect-[1366/156] min-h-[82px] sm:min-h-[112px] lg:min-h-[156px] rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[radial-gradient(circle_at_74%_44%,#2C2C32_0%,#141417_54%,#09090B_100%)] text-white px-4 sm:px-7 lg:px-9 flex items-center justify-between gap-3 shadow-[0_10px_28px_-16px_rgba(0,0,0,0.4)]">
            <div className="min-w-0 max-w-[70%]">
              <h2 className="text-xs sm:text-lg lg:text-xl font-semibold tracking-tight uppercase leading-tight text-white truncate">
                {bottomBanner.title || fallbackBanner.title}
              </h2>
              <p className="hidden sm:block text-[11px] lg:text-xs text-white/75 truncate mt-0.5">
                {bottomBanner.subtitle || fallbackBanner.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onShopNow(bottomBanner.targetCategory || 'Todos')}
              className="inline-flex items-center gap-1 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full bg-white text-[#111111] text-[10px] sm:text-xs font-semibold hover:bg-neutral-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <span>{bottomBanner.ctaText || fallbackBanner.ctaText}</span>
              <ChevronsRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={2.2} />
            </button>
          </div>
        )}

        {/* Centered Slide Indicator Dots */}
        {visualSlides.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 pt-2.5">
            {visualSlides.map((slide, idx) => {
              const active = safeSlideIdx === idx;
              return (
                <button
                  key={`${slide.index}-${idx}`}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Slide inferior ${idx + 1}`}
                  className={`h-1 rounded-full transition-all cursor-pointer ${
                    active ? 'w-5 bg-[#111111]' : 'w-1.5 bg-black/20 hover:bg-black/40'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
