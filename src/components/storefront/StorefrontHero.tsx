import React from 'react';
import { ChevronsRight, Flame, Percent, Sparkles, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../SafeImage';
import { HeroSlideConfig, ProductCategory } from '../../types/store';

interface StorefrontHeroProps {
  onShopNow: (category?: ProductCategory | 'Todos') => void;
}

export const StorefrontHero: React.FC<StorefrontHeroProps> = ({ onShopNow }) => {
  const { settings } = useStore();
  const cfg = settings.storefrontConfig;
  const visualSlides = cfg.heroSlides.filter((s) => Boolean(s.image && s.image.trim()));
  const hasVisualSlides = visualSlides.length > 0;

  // Build enough seamless tiles in each loop half to cover ultra-wide PC monitors edge-to-edge
  const loopUnit: HeroSlideConfig[] = [];
  if (visualSlides.length > 0) {
    const minItemsPerHalf = 6;
    while (loopUnit.length < minItemsPerHalf) {
      for (const slide of visualSlides) {
        loopUnit.push(slide);
      }
    }
  }

  return (
    <section id="top" className="bg-[#FAFAFA] pb-2">
      {/* Full-bleed edge-to-edge banner touching both left and right walls with zero corner whitespace */}
      <div className="relative w-full overflow-hidden bg-[#09090B] text-white h-[230px] sm:h-[300px] lg:h-[320px] xl:h-[350px]">
        {hasVisualSlides ? (
          <div className="absolute inset-0 overflow-hidden bg-[#09090B]">
            <div className="lunora-hero-marquee h-full">
              {[0, 1].map((halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1}
                  className="flex items-stretch h-full shrink-0 gap-0"
                >
                  {loopUnit.map((slide, idx) => (
                    <div
                      key={`${halfIdx}-${slide.index}-${idx}`}
                      className="relative h-full w-[52vw] sm:w-[36vw] lg:w-[26vw] xl:w-[22vw] shrink-0 overflow-hidden bg-[#09090B]"
                    >
                      <SafeImage
                        src={slide.image}
                        alt={slide.caption || `Banner ${idx + 1}`}
                        className="w-full h-full object-cover object-center block"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Subtle light edge framing + gentle left text contrast scrim */}
            <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_24px_rgba(9,9,11,0.16)]" />
            <div className="absolute inset-y-0 left-0 z-[4] w-[64%] sm:w-[46%] lg:w-[38%] bg-gradient-to-r from-[#09090B]/45 via-[#09090B]/18 to-transparent pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-8 sm:w-12 bg-gradient-to-l from-[#09090B]/15 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-[#09090B]/15 to-transparent pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#09090B]/18 to-transparent pointer-events-none" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_42%,#3B3B40_0%,#151518_56%,#09090B_100%)]" />
        )}

        {/* 2 Oblique Red Caution-Style Promotion Ribbons extending all the way to the ends of the banner */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[5] pointer-events-none overflow-hidden select-none"
        >
          {/* Oblique Ribbon 1 */}
          <div className="absolute -left-[16%] top-[44%] sm:top-[46%] w-[132%] -rotate-[7deg] bg-[#DC0000]/95 border-y-2 border-white/90 py-1 sm:py-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.3)] flex items-center justify-center gap-5 sm:gap-7 whitespace-nowrap overflow-hidden">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <span
                key={`caution-1-${i}`}
                className="inline-flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-xs lg:text-[13px] font-extrabold uppercase tracking-[0.14em] text-white shrink-0"
              >
                <Tag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" strokeWidth={2.5} />
                <span>PROMOÇÃO</span>
                <Percent className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" strokeWidth={2.5} />
                <span>31% OFF</span>
                <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" strokeWidth={2.4} />
              </span>
            ))}
          </div>

          {/* Oblique Ribbon 2 (Intersecting Caution Tape Angle extending to both ends) */}
          <div className="absolute -left-[16%] top-[48%] sm:top-[48%] w-[132%] rotate-[7deg] bg-[#B80000]/95 border-y-2 border-white/90 py-1 sm:py-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.3)] flex items-center justify-center gap-5 sm:gap-7 whitespace-nowrap overflow-hidden">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <span
                key={`caution-2-${i}`}
                className="inline-flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-xs lg:text-[13px] font-extrabold uppercase tracking-[0.14em] text-white shrink-0"
              >
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" strokeWidth={2.4} />
                <span>SEMANA DA PROMOÇÃO</span>
                <Tag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" strokeWidth={2.5} />
                <span>APROVEITE</span>
              </span>
            ))}
          </div>
        </div>

        {/* Left Copy & CTA (no overlapping mini thumbnails) */}
        <div className="relative z-10 max-w-[1360px] mx-auto h-full px-5 sm:px-8 lg:px-10 py-6 sm:py-8 lg:py-10 flex flex-col justify-between items-start">
          <div className="max-w-[78%] sm:max-w-lg lg:max-w-xl">
            <h1 className="text-[19px] sm:text-3xl lg:text-[36px] xl:text-[40px] font-semibold tracking-tight uppercase leading-[1.08] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {cfg.heroTitle}
            </h1>
            <p className="text-[11px] sm:text-sm lg:text-[14px] text-white/90 leading-snug lg:leading-relaxed line-clamp-2 sm:line-clamp-3 mt-1.5 sm:mt-2.5 max-w-md drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {cfg.heroSubtitle}
            </p>
          </div>

          <div className="pt-3">
            <button
              type="button"
              onClick={() => onShopNow('Todos')}
              className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-white text-[#111111] text-[11px] sm:text-xs lg:text-[13px] font-semibold hover:bg-neutral-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <span>{cfg.heroPrimaryCta}</span>
              <ChevronsRight className="w-3.5 h-3.5 lg:w-4 lg:h-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
