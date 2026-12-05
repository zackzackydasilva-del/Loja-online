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
  }, [visualSlides.length]);

  const safeSlideIdx = activeSlide < visualSlides.length ? activeSlide : 0;
  const currentSlide = visualSlides[safeSlideIdx];
  const hasVisualSlides = visualSlides.length > 0;

  return (
    <section
      aria-label="Banner de pagamento na entrega"
      className={compact ? 'bg-[#FAFAFA] pt-2 pb-5 sm:pb-6' : 'bg-[#FAFAFA] pt-2 pb-6 sm:pb-8'}
    >
      {/* Single fixed-format full-bleed banner where complete photos rotate smoothly without dark effects */}
      <div className="w-full">
        {hasVisualSlides && currentSlide ? (
          <button
            type="button"
            onClick={() => onShopNow(bottomBanner.targetCategory || 'Todos')}
            aria-label={currentSlide.caption || bottomBanner.title || 'Banner de entrega'}
            className={`relative w-full block overflow-hidden bg-[#FAFAFA] cursor-pointer focus:outline-none ${
              compact
                ? 'h-[175px] sm:h-[230px] lg:h-[270px]'
                : 'h-[210px] sm:h-[280px] lg:h-[340px] xl:h-[380px]'
            }`}
          >
            {visualSlides.map((slide, idx) => {
              const isActive = idx === safeSlideIdx;
              return (
                <div
                  key={`${slide.index}-${idx}`}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                    isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  {/* Soft bright edge-fill (no dark effects) to fill wide corners cleanly */}
                  <SafeImage
                    src={slide.image}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-2xl opacity-35 brightness-105 pointer-events-none select-none"
                  />

                  {/* Complete uncropped photograph fitted cleanly inside the single fixed banner format */}
                  <SafeImage
                    src={slide.image}
                    alt={slide.caption || bottomBanner.title}
                    className="relative z-[1] w-full h-full object-contain object-center block"
                  />
                </div>
              );
            })}
          </button>
        ) : (
          <div
            className={`relative w-full overflow-hidden bg-[radial-gradient(circle_at_74%_44%,#2C2C32_0%,#141417_54%,#09090B_100%)] text-white ${
              compact
                ? 'h-[160px] sm:h-[210px] lg:h-[240px]'
                : 'h-[200px] sm:h-[260px] lg:h-[320px]'
            }`}
          >
            <div className="max-w-[1360px] mx-auto h-full px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-4">
              <div className="min-w-0 max-w-[68%] sm:max-w-lg">
                <h2 className="text-sm sm:text-2xl lg:text-3xl font-semibold tracking-tight uppercase leading-tight text-white">
                  {bottomBanner.title || fallbackBanner.title}
                </h2>
                <p className="hidden sm:block text-xs lg:text-sm text-white/80 line-clamp-2 mt-1.5">
                  {bottomBanner.subtitle || fallbackBanner.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onShopNow(bottomBanner.targetCategory || 'Todos')}
                className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-white text-[#18181B] text-[11px] sm:text-xs font-semibold hover:bg-neutral-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                <span>{bottomBanner.ctaText || fallbackBanner.ctaText}</span>
                <ChevronsRight className="w-3.5 h-3.5" strokeWidth={2.2} />
              </button>
            </div>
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
                    active ? 'w-5 bg-[#2D2D2F]' : 'w-1.5 bg-black/20 hover:bg-black/40'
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
