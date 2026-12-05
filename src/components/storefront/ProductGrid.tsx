import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, ProductCategory } from '../../types/store';
import { formatMoney } from '../../utils/currency';
import { SafeImage } from '../SafeImage';
import { DeliveryInfoCard } from './DeliveryInfoCard';

interface ProductGridProps {
  wishlistOnly: boolean;
  onResetView: () => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  wishlistOnly,
  onResetView,
}) => {
  const {
    products,
    isStoreLoaded,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    wishlist,
    toggleWishlist,
    setQuickViewProduct,
    settings,
  } = useStore();

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const favSubPixelRef = useRef(0);
  const isPointerOverFavRef = useRef(false);
  const isDraggingFavRef = useRef(false);
  const didDragFavRef = useRef(false);
  const favDragStartXRef = useRef(0);
  const favDragStartScrollLeftRef = useRef(0);
  const favResumeTimerRef = useRef<number | null>(null);
  const [favTouchPaused, setFavTouchPaused] = useState(false);

  const catalogSectionRef = useRef<HTMLDivElement | null>(null);
  const highlightsViewportRef = useRef<HTMLDivElement | null>(null);
  const subPixelScrollRef = useRef(0);
  const isPointerOverHighlightsRef = useRef(false);
  const isDraggingHighlightsRef = useRef(false);
  const didDragHighlightsRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);
  const resumeTouchTimerRef = useRef<number | null>(null);
  const [highlightsTouchPaused, setHighlightsTouchPaused] = useState(false);

  const cfg = settings.storefrontConfig;
  const isSingleColumn = cfg.catalogLayout === 'single';

  const filterTabs = useMemo<(ProductCategory | 'Todos')[]>(() => {
    const configured = (cfg.categoryStripItems || [])
      .map((item) => item.category?.trim())
      .filter((c): c is string => Boolean(c));
    const unique: string[] = [];
    for (const c of configured) {
      if (!unique.includes(c)) unique.push(c);
    }
    if (unique.length === 0) {
      return ['Todos', 'Mulher', 'Homem', 'Vestidos', 'Tops', 'Calçado', 'Malas', 'Acessórios', 'Saldos'];
    }
    return ['Todos', ...unique];
  }, [cfg.categoryStripItems]);

  const categoryCircleItems = useMemo(() => {
    const stripMap = new Map(
      (cfg.categoryStripItems || []).map((item) => [item.category, item])
    );
    return filterTabs.map((cat) => {
      const configured = stripMap.get(cat);
      const firstMatchingProduct = products.find((p) =>
        cat === 'Todos' ? Boolean(p.featured || p.isNew) : p.category === cat
      );
      return {
        category: cat,
        label: cat === 'Todos' ? 'Todos' : configured?.label || cat,
        image: configured?.image || firstMatchingProduct?.image || '',
        isSale: Boolean(configured?.isSale || cat === 'Saldos'),
      };
    });
  }, [filterTabs, cfg.categoryStripItems, products]);

  const saleCategoryNames = useMemo(() => {
    const names = new Set<string>(['Saldos']);
    (cfg.categoryStripItems || []).forEach((c) => {
      if (c.isSale && c.category) names.add(c.category);
    });
    return names;
  }, [cfg.categoryStripItems]);

  const highlightsList = useMemo(
    () => (Array.isArray(cfg.highlights) ? cfg.highlights.slice(0, 4) : []),
    [cfg.highlights]
  );

  const highlightsRepeatPerHalf = useMemo(() => {
    if (highlightsList.length === 0) return 0;
    return Math.max(1, Math.ceil(8 / highlightsList.length));
  }, [highlightsList.length]);

  useEffect(() => {
    if (highlightsList.length === 0) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 105;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const el = highlightsViewportRef.current;
      if (
        el &&
        !highlightsTouchPaused &&
        !isPointerOverHighlightsRef.current &&
        !isDraggingHighlightsRef.current
      ) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          if (Math.abs(el.scrollLeft - subPixelScrollRef.current) > 2) {
            subPixelScrollRef.current = el.scrollLeft;
          }
          subPixelScrollRef.current += speedPxPerSec * dt;
          if (subPixelScrollRef.current >= halfWidth) {
            subPixelScrollRef.current -= halfWidth;
          }
          el.scrollLeft = subPixelScrollRef.current;
        }
      } else if (el) {
        subPixelScrollRef.current = el.scrollLeft;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [highlightsList.length, highlightsTouchPaused]);

  const handleHighlightsScrollWrap = () => {
    const el = highlightsViewportRef.current;
    if (!el) return;
    const halfWidth = el.scrollWidth / 2;
    if (halfWidth <= 0) return;
    if (el.scrollLeft >= halfWidth) {
      el.scrollLeft -= halfWidth;
      subPixelScrollRef.current = el.scrollLeft;
    }
  };

  const pauseHighlightsTemporarily = (ms = 2200) => {
    if (resumeTouchTimerRef.current) {
      window.clearTimeout(resumeTouchTimerRef.current);
    }
    setHighlightsTouchPaused(true);
    resumeTouchTimerRef.current = window.setTimeout(() => {
      setHighlightsTouchPaused(false);
    }, ms);
  };

  const nudgeHighlights = (direction: -1 | 1) => {
    const el = highlightsViewportRef.current;
    if (!el) return;
    pauseHighlightsTemporarily(2400);
    const halfWidth = el.scrollWidth / 2;
    const step = el.clientWidth < 640 ? 256 : 320;
    if (direction < 0 && el.scrollLeft < step && halfWidth > step) {
      el.scrollLeft += halfWidth;
      subPixelScrollRef.current = el.scrollLeft;
    }
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const allProductsBadgeEnabled = cfg.allProductsBadge?.enabled !== false;
  const allProductsBadgeText = (
    cfg.allProductsBadge?.text ?? 'Semana da promoção'
  ).trim();
  const allProductsDiscountEnabled = cfg.allProductsDiscountBadge?.enabled !== false;
  const allProductsDiscountText = (
    cfg.allProductsDiscountBadge?.text ?? '-31%'
  ).trim();
  const promoTickerEnabled = cfg.promoTickerEnabled !== false;
  const promoTickerText =
    cfg.promoTickerText?.trim() ||
    'PROMOÇÃO DE NATAL & BLACK FRIDAY · 31% DE DESCONTO EM TODOS OS PRODUTOS';

  const favoriteCarouselProducts = useMemo(() => {
    return products.filter((p) => Boolean(p.featured));
  }, [products]);

  const favRepeatPerHalf = useMemo(() => {
    if (favoriteCarouselProducts.length === 0) return 0;
    return Math.max(1, Math.ceil(6 / favoriteCarouselProducts.length));
  }, [favoriteCarouselProducts.length]);

  useEffect(() => {
    if (favoriteCarouselProducts.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 52;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const el = carouselRef.current;
      if (
        el &&
        !favTouchPaused &&
        !isPointerOverFavRef.current &&
        !isDraggingFavRef.current
      ) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          if (Math.abs(el.scrollLeft - favSubPixelRef.current) > 2) {
            favSubPixelRef.current = el.scrollLeft;
          }
          favSubPixelRef.current += speedPxPerSec * dt;
          if (favSubPixelRef.current >= halfWidth) {
            favSubPixelRef.current -= halfWidth;
          }
          el.scrollLeft = favSubPixelRef.current;
        }
      } else if (el) {
        favSubPixelRef.current = el.scrollLeft;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [favoriteCarouselProducts.length, favTouchPaused]);

  const handleFavScrollWrap = () => {
    const el = carouselRef.current;
    if (!el || favoriteCarouselProducts.length <= 1) return;
    const halfWidth = el.scrollWidth / 2;
    if (halfWidth <= 0) return;
    if (el.scrollLeft >= halfWidth) {
      el.scrollLeft -= halfWidth;
      favSubPixelRef.current = el.scrollLeft;
    }
  };

  const pauseFavTemporarily = (ms = 2400) => {
    if (favResumeTimerRef.current) {
      window.clearTimeout(favResumeTimerRef.current);
    }
    setFavTouchPaused(true);
    favResumeTimerRef.current = window.setTimeout(() => {
      setFavTouchPaused(false);
    }, ms);
  };

  const filteredProducts = useMemo(() => {
    const normalizeText = (val: string) =>
      val
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

    const query = normalizeText(searchQuery);
    const terms = query ? query.split(/\s+/).filter(Boolean) : [];
    const list = products.filter((p) => {
      if (wishlistOnly && !wishlist.includes(p.id)) {
        return false;
      }

      const matchesCat =
        terms.length > 0
          ? true
          : selectedCategory === 'Todos'
          ? wishlistOnly
            ? true
            : Boolean(p.featured || p.isNew)
          : saleCategoryNames.has(selectedCategory)
          ? Boolean(p.onSale || p.originalPrice || p.category === selectedCategory)
          : p.category === selectedCategory;

      const haystack = normalizeText(
        [p.name, p.category, p.description, p.material, p.sku, ...(p.colors || [])].join(' ')
      );
      const matchesSearch =
        terms.length === 0 || terms.every((term) => haystack.includes(term));

      return matchesCat && matchesSearch;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, selectedCategory, saleCategoryNames, searchQuery, sortBy, wishlistOnly, wishlist]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    const el = carouselRef.current;
    if (!el) return;
    pauseFavTemporarily(2600);
    const halfWidth = favoriteCarouselProducts.length > 1 ? el.scrollWidth / 2 : 0;
    const step = Math.max(260, Math.round(el.clientWidth * 0.65));
    if (direction === 'left' && el.scrollLeft < step && halfWidth > step) {
      el.scrollLeft += halfWidth;
      favSubPixelRef.current = el.scrollLeft;
    }
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  const handleSelectCircleCategory = (cat: ProductCategory | 'Todos') => {
    if (wishlistOnly) onResetView();
    setSelectedCategory(cat);
    window.setTimeout(() => {
      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const renderProductCard = (
    product: Product,
    index: number,
    singleColumn = false
  ) => {
    const isWishlisted = wishlist.includes(product.id);
    const outOfStock = product.stock <= 0;
    // Screen 1 alternating light / dark charcoal studio contrast in multi-column grid
    const isDarkStudio = !singleColumn && index % 4 === 1;
    const sizesPreview =
      product.sizes && product.sizes.length > 0 ? product.sizes.slice(0, 4).join(' · ') : 'Tamanho Único';

    return (
      <article
        key={product.id}
        onClick={() => setQuickViewProduct(product)}
        className={`group cursor-pointer rounded-[24px] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
          isDarkStudio
            ? 'lunora-studio-grid text-white border border-black/15'
            : 'bg-[#F3F3F5] text-[#18181B] border border-black/[0.04]'
        } ${singleColumn ? 'p-4 sm:p-6 pb-5 sm:pb-7' : 'p-3 sm:p-4 pb-4 sm:pb-5'}`}
      >
        {/* Top Row: Wishlist Heart + Status or Promo Seal completely clear of the product photo */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer shrink-0 ${
              isDarkStudio
                ? 'bg-white/15 text-white hover:bg-white/25'
                : 'bg-[#2D2D2F] text-white'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`}
              strokeWidth={1.9}
            />
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {outOfStock && (
              <span
                className={`text-[11px] font-medium ${
                  isDarkStudio ? 'text-white/70' : 'text-[#71717A]'
                }`}
              >
                Esgotado
              </span>
            )}
            {allProductsDiscountEnabled && allProductsDiscountText ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DC0000] text-white text-[11px] sm:text-xs font-extrabold tracking-wide uppercase tabular-nums whitespace-nowrap">
                {allProductsDiscountText}
              </span>
            ) : !outOfStock && product.onSale ? (
              <span className="text-[11px] font-semibold">Saldos</span>
            ) : !outOfStock ? (
              <span
                className={`text-[11px] ${
                  isDarkStudio ? 'text-white/70' : 'text-[#71717A]'
                }`}
              >
                {product.category}
              </span>
            ) : null}
          </div>
        </div>

        {/* Full Uncropped Product Image Area */}
        <div
          className={`w-full rounded-[18px] overflow-hidden bg-white flex items-center justify-center ${
            singleColumn
              ? 'aspect-[4/5] min-h-[380px] sm:min-h-[480px] p-2 sm:p-3 mb-4'
              : 'aspect-[3/4] p-1.5 sm:p-2 mb-3.5'
          }`}
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        {/* Product Info & Price Bar cleanly BELOW the photo */}
        <div className={`mt-auto text-center px-1 ${singleColumn ? 'space-y-2.5' : 'space-y-1.5'}`}>
          {allProductsBadgeEnabled && allProductsBadgeText && (
            <div className="flex justify-center pb-0.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DC0000] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap">
                {allProductsBadgeText}
              </span>
            </div>
          )}

          <h3
            className={`font-semibold leading-snug line-clamp-2 flex items-center justify-center ${
              singleColumn ? 'text-base sm:text-lg' : 'text-[13px] sm:text-[15px] min-h-[2.4em]'
            }`}
          >
            {product.name}
          </h3>

          <p
            className={`text-[10px] sm:text-[11px] truncate ${
              isDarkStudio ? 'text-white/70' : 'text-[#71717A]'
            }`}
          >
            Tamanhos: {sizesPreview}
          </p>

          <div className="flex items-center justify-center gap-2 tabular-nums pt-0.5">
            <span
              className={`font-mono font-semibold ${
                singleColumn ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
              }`}
            >
              {formatMoney(product.price, settings.currencySymbol)}
            </span>
            {product.originalPrice && (
              <span
                className={`font-mono line-through ${
                  isDarkStudio ? 'text-white/50' : 'text-[#88888C]'
                } ${singleColumn ? 'text-xs sm:text-sm' : 'text-[11px]'}`}
              >
                {formatMoney(product.originalPrice, settings.currencySymbol)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={(e) => handleQuickAdd(e, product)}
            className={`w-full rounded-full font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40 transition-colors cursor-pointer mt-1 ${
              isDarkStudio
                ? 'bg-white text-[#18181B] hover:bg-[#F4F4F5]'
                : 'bg-[#2D2D2F] text-white hover:bg-[#18181B]'
            } ${singleColumn ? 'py-2.5 sm:py-3 px-4 text-xs sm:text-sm' : 'py-2 px-3 text-[11px] sm:text-xs'}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{outOfStock ? 'Indisponível' : 'Comprar Agora'}</span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <section id="catalog" className="pt-3 lg:pt-5 pb-10 lg:pb-12 space-y-7 lg:space-y-9">
      {/* CIRCULAR CATEGORY STRIP matching Screen 1 of the design */}
      {categoryCircleItems.length > 0 && (
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3.5 sm:gap-5 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categoryCircleItems.map((item, idx) => {
              const active = !wishlistOnly && selectedCategory === item.category;
              const FallbackIcon =
                idx === 0
                  ? Sparkles
                  : item.isSale
                  ? Tag
                  : idx % 2 === 1
                  ? Shirt
                  : ShoppingBag;

              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleSelectCircleCategory(item.category)}
                  className="group flex flex-col items-center gap-1.5 shrink-0 w-[64px] sm:w-[74px] cursor-pointer"
                >
                  <span
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center overflow-hidden transition-all duration-200 ${
                      active
                        ? 'bg-[#2D2D2F] text-white ring-2 ring-[#2D2D2F] ring-offset-2 ring-offset-[#FAFAFA] shadow-sm scale-[1.03]'
                        : 'bg-[#F0F0F2] text-[#2D2D2F] border border-black/[0.06] group-hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {item.image ? (
                      <SafeImage
                        src={item.image}
                        alt={item.label}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <FallbackIcon className="w-5 h-5" strokeWidth={1.8} />
                    )}
                  </span>
                  <span
                    className={`text-[11px] leading-tight text-center truncate w-full transition-colors ${
                      active
                        ? 'font-bold text-[#18181B]'
                        : 'font-medium text-[#71717A] group-hover:text-[#18181B]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* HORIZONTAL CAROUSEL: "As Nossas Escolhas Favoritas" (Image + Basic Description ONLY, No Prices) */}
      {(favoriteCarouselProducts.length > 0 || !isStoreLoaded) && (
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[17px] sm:text-xl lg:text-2xl font-semibold text-[#18181B] tracking-tight">
              {cfg.catalogTitle || 'As Nossas Escolhas Favoritas'}
            </h2>

            <div className="flex items-center gap-2 shrink-0">
              {favoriteCarouselProducts.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollCarousel('left')}
                    aria-label="Rolar para a esquerda"
                    className="w-8 h-8 rounded-full bg-[#EFEFF1] hover:bg-[#2D2D2F] hover:text-white text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCarousel('right')}
                    aria-label="Rolar para a direita"
                    className="w-8 h-8 rounded-full bg-[#EFEFF1] hover:bg-[#2D2D2F] hover:text-white text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  onResetView();
                  setSelectedCategory('Todos');
                  setSearchQuery('');
                  window.setTimeout(() => {
                    catalogSectionRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }, 60);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs font-semibold text-[#18181B] hover:border-[#2D2D2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer ml-1"
              >
                <span>Ver Todos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {favoriteCarouselProducts.length === 0 && !isStoreLoaded ? (
            <div className="flex items-stretch gap-4 sm:gap-5 overflow-hidden pb-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={`skel-card-${idx}`}
                  className="w-[62%] sm:w-[40%] md:w-[29%] lg:w-[23.5%] shrink-0 rounded-[24px] bg-[#F3F3F5] p-3 space-y-2.5 animate-pulse"
                >
                  <div className="w-full aspect-[3/4] rounded-[18px] bg-white/80" />
                  <div className="h-3.5 w-3/4 mx-auto rounded-full bg-black/8" />
                  <div className="h-3 w-5/6 mx-auto rounded-full bg-black/6" />
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={carouselRef}
              onScroll={handleFavScrollWrap}
              onWheel={() => pauseFavTemporarily(2200)}
              onDragStart={(e) => e.preventDefault()}
              onMouseEnter={() => {
                isPointerOverFavRef.current = true;
              }}
              onMouseLeave={() => {
                isPointerOverFavRef.current = false;
                isDraggingFavRef.current = false;
              }}
              onMouseDown={(e) => {
                const el = carouselRef.current;
                if (!el) return;
                isDraggingFavRef.current = true;
                didDragFavRef.current = false;
                favDragStartXRef.current = e.clientX;
                favDragStartScrollLeftRef.current = el.scrollLeft;
              }}
              onMouseMove={(e) => {
                const el = carouselRef.current;
                if (!el || !isDraggingFavRef.current) return;
                const deltaX = e.clientX - favDragStartXRef.current;
                if (Math.abs(deltaX) > 6) {
                  didDragFavRef.current = true;
                }
                const halfWidth =
                  favoriteCarouselProducts.length > 1 ? el.scrollWidth / 2 : 0;
                let nextScroll = favDragStartScrollLeftRef.current - deltaX;
                if (halfWidth > 0) {
                  if (nextScroll < 0) {
                    nextScroll += halfWidth;
                    favDragStartScrollLeftRef.current += halfWidth;
                  } else if (nextScroll >= halfWidth) {
                    nextScroll -= halfWidth;
                    favDragStartScrollLeftRef.current -= halfWidth;
                  }
                }
                el.scrollLeft = nextScroll;
                favSubPixelRef.current = el.scrollLeft;
              }}
              onMouseUp={() => {
                isDraggingFavRef.current = false;
                window.setTimeout(() => {
                  didDragFavRef.current = false;
                }, 0);
              }}
              onTouchStart={() => {
                if (favResumeTimerRef.current) {
                  window.clearTimeout(favResumeTimerRef.current);
                }
                setFavTouchPaused(true);
              }}
              onTouchEnd={() => {
                pauseFavTemporarily(2200);
              }}
              className="flex items-stretch overflow-x-auto pb-2 select-none cursor-grab active:cursor-grabbing [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {(favoriteCarouselProducts.length > 1 ? [0, 1] : [0]).map((halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1}
                  className="flex items-stretch gap-4 sm:gap-5 pr-4 sm:pr-5 shrink-0"
                >
                  {Array.from({
                    length: favoriteCarouselProducts.length > 1 ? favRepeatPerHalf : 1,
                  }).flatMap((_, repIdx) =>
                    favoriteCarouselProducts.map((product, prodIdx) => {
                      const basicDescription =
                        product.description?.trim() ||
                        [product.category, product.material].filter(Boolean).join(' · ');
                      const isDarkFav = prodIdx % 2 === 1;

                      return (
                        <article
                          key={`${halfIdx}-${repIdx}-${product.id}`}
                          onClick={() => {
                            if (didDragFavRef.current) return;
                            setQuickViewProduct(product);
                          }}
                          className={`group w-[58vw] sm:w-[240px] md:w-[260px] lg:w-[275px] shrink-0 rounded-[24px] p-2.5 sm:p-3 flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                            isDarkFav
                              ? 'lunora-studio-grid text-white border border-black/15'
                              : 'bg-[#F3F3F5] text-[#18181B] border border-black/[0.04]'
                          }`}
                        >
                          <div className="w-full aspect-[3/4] rounded-[18px] overflow-hidden bg-white p-1.5 flex items-center justify-center mb-2.5">
                            <SafeImage
                              src={product.image}
                              alt={product.name}
                              draggable={false}
                              className="w-full h-full object-contain object-center pointer-events-none transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </div>

                          <div className="px-1.5 pb-1 text-center space-y-1">
                            <h3 className="text-xs sm:text-sm font-semibold line-clamp-1">
                              {product.name}
                            </h3>
                            {basicDescription && (
                              <p
                                className={`text-[11px] sm:text-xs leading-snug line-clamp-2 ${
                                  isDarkFav ? 'text-white/75' : 'text-[#71717A]'
                                }`}
                              >
                                {basicDescription}
                              </p>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* RED PROMO MARQUEE STRIP BELOW FAVORITE PRODUCTS */}
      {promoTickerEnabled && promoTickerText && (
        <div
          aria-label="Promoção de Natal e Black Friday"
          className="w-full bg-[#DC0000] text-white py-3 sm:py-4 overflow-hidden select-none shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.12)]"
        >
          <div className="lunora-marquee-track">
            {[0, 1].map((loopIdx) => (
              <div key={loopIdx} className="flex shrink-0 items-center">
                {[0, 1, 2, 3].map((copyIdx) => (
                  <span
                    key={`${loopIdx}-${copyIdx}`}
                    className="whitespace-nowrap px-8 sm:px-14 text-sm sm:text-xl lg:text-2xl font-extrabold uppercase tracking-wider text-white"
                  >
                    {promoTickerText}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 lg:space-y-10">
        {/* CARTÃO DE PAGAMENTO NA ENTREGA & TAXA DE ENTREGA POR CIMA DA SESSÃO DESTAQUES */}
        <DeliveryInfoCard contained />

        {/* CUSTOM VITRINE HIGHLIGHTS MARQUEE INTERATIVO */}
        {highlightsList.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#71717A]">
                Destaques
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => nudgeHighlights(-1)}
                  aria-label="Rolar destaques para a esquerda"
                  className="w-8 h-8 rounded-full bg-[#EFEFF1] hover:bg-[#2D2D2F] hover:text-white text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => nudgeHighlights(1)}
                  aria-label="Rolar destaques para a direita"
                  className="w-8 h-8 rounded-full bg-[#EFEFF1] hover:bg-[#2D2D2F] hover:text-white text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={highlightsViewportRef}
              onScroll={handleHighlightsScrollWrap}
              onWheel={() => pauseHighlightsTemporarily(2000)}
              onDragStart={(e) => e.preventDefault()}
              onMouseEnter={() => {
                isPointerOverHighlightsRef.current = true;
              }}
              onMouseLeave={() => {
                isPointerOverHighlightsRef.current = false;
                isDraggingHighlightsRef.current = false;
              }}
              onMouseDown={(e) => {
                const el = highlightsViewportRef.current;
                if (!el) return;
                isDraggingHighlightsRef.current = true;
                didDragHighlightsRef.current = false;
                dragStartXRef.current = e.clientX;
                dragStartScrollLeftRef.current = el.scrollLeft;
              }}
              onMouseMove={(e) => {
                const el = highlightsViewportRef.current;
                if (!el || !isDraggingHighlightsRef.current) return;
                const deltaX = e.clientX - dragStartXRef.current;
                if (Math.abs(deltaX) > 6) {
                  didDragHighlightsRef.current = true;
                }
                const halfWidth = el.scrollWidth / 2;
                let nextScroll = dragStartScrollLeftRef.current - deltaX;
                if (halfWidth > 0) {
                  if (nextScroll < 0) {
                    nextScroll += halfWidth;
                    dragStartScrollLeftRef.current += halfWidth;
                  } else if (nextScroll >= halfWidth) {
                    nextScroll -= halfWidth;
                    dragStartScrollLeftRef.current -= halfWidth;
                  }
                }
                el.scrollLeft = nextScroll;
                subPixelScrollRef.current = el.scrollLeft;
              }}
              onMouseUp={() => {
                isDraggingHighlightsRef.current = false;
                window.setTimeout(() => {
                  didDragHighlightsRef.current = false;
                }, 0);
              }}
              onTouchStart={() => {
                if (resumeTouchTimerRef.current) {
                  window.clearTimeout(resumeTouchTimerRef.current);
                }
                setHighlightsTouchPaused(true);
              }}
              onTouchEnd={() => {
                pauseHighlightsTemporarily(2000);
              }}
              className="flex items-start overflow-x-auto pb-1 select-none cursor-grab active:cursor-grabbing [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {[0, 1].map((halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1}
                  className="flex items-start gap-5 sm:gap-7 pr-5 sm:pr-7 shrink-0"
                >
                  {Array.from({ length: highlightsRepeatPerHalf }).flatMap((_, repIdx) =>
                    highlightsList.map((hl) => {
                      const hasImg = Boolean(hl.image && hl.image.trim());

                      return (
                        <article
                          key={`${halfIdx}-${repIdx}-${hl.id}`}
                          onClick={() => {
                            if (didDragHighlightsRef.current) return;
                            if (wishlistOnly) onResetView();
                            if (searchQuery) setSearchQuery('');
                            setSelectedCategory(hl.targetCategory || 'Todos');
                            window.setTimeout(() => {
                              catalogSectionRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              });
                            }, 60);
                          }}
                          className="group flex flex-col items-center text-center w-[148px] sm:w-[176px] lg:w-[196px] shrink-0 cursor-pointer pt-1"
                        >
                          <div className="w-[140px] h-[140px] sm:w-[168px] sm:h-[168px] lg:w-[188px] lg:h-[188px] rounded-full overflow-hidden bg-[#EFEFF1] ring-1 ring-black/10 group-hover:ring-2 group-hover:ring-[#2D2D2F] shadow-sm transition-all duration-200 group-hover:-translate-y-0.5 flex items-center justify-center">
                            {hasImg ? (
                              <SafeImage
                                src={hl.image}
                                alt={hl.title}
                                draggable={false}
                                className="w-full h-full object-cover object-center pointer-events-none transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <span className="text-lg font-serif font-semibold text-[#52525B]">
                                {hl.title.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>

                          <h3 className="mt-2.5 sm:mt-3 px-1 text-xs sm:text-sm font-semibold leading-snug text-[#18181B] line-clamp-2 group-hover:underline decoration-black/40 underline-offset-4">
                            {hl.title}
                          </h3>
                        </article>
                      );
                    })
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FILTERABLE CATALOG GRID SECTION */}
        <div id="catalog-grid" ref={catalogSectionRef} className="space-y-4 scroll-mt-24">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {filterTabs.map((cat) => {
                const active = !wishlistOnly && selectedCategory === cat;
                const label = cat === 'Todos' ? 'Novidades & Destaques' : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      if (wishlistOnly) onResetView();
                      setSelectedCategory(cat);
                    }}
                    className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#2D2D2F] text-white'
                        : 'bg-[#EFEFF1] text-[#3F3F46] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {products.length > 0 && (
              <div className="hidden sm:flex items-center gap-3 shrink-0">
                <span className="hidden lg:inline text-xs text-[#71717A] font-mono tabular-nums">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'artigo' : 'artigos'}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  aria-label="Ordenar produtos"
                  className="bg-[#EFEFF1] rounded-full px-3.5 py-2 text-xs font-semibold text-[#18181B] focus:outline-none cursor-pointer shrink-0"
                >
                  <option value="featured">Destaques</option>
                  <option value="price-asc">Menor Preço</option>
                  <option value="price-desc">Maior Preço</option>
                </select>
              </div>
            )}
          </div>

          {searchQuery.trim() && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F3F3F5] px-4 py-2.5 text-xs">
              <span className="text-[#18181B]">
                Resultados da pesquisa para{' '}
                <strong className="font-semibold">&ldquo;{searchQuery.trim()}&rdquo;</strong> (
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'produto' : 'produtos'})
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-medium text-[#52525B] hover:text-[#18181B] underline underline-offset-4 cursor-pointer"
              >
                Limpar pesquisa
              </button>
            </div>
          )}

          {wishlistOnly && (
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#18181B]">
                Favoritos ({filteredProducts.length})
              </h3>
              <button
                type="button"
                onClick={onResetView}
                className="text-xs font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
              >
                Mostrar todo o catálogo
              </button>
            </div>
          )}

          {filteredProducts.length === 0 && products.length > 0 ? (
            <div className="bg-[#F3F3F5] rounded-[24px] p-10 text-center">
              <p className="text-base sm:text-lg font-semibold text-[#18181B] mb-1.5">
                {wishlistOnly
                  ? 'Ainda não guardou nenhum artigo nos favoritos'
                  : selectedCategory === 'Todos' && !searchQuery.trim()
                  ? 'Nenhum artigo assinalado em Novidades & Destaques'
                  : 'Nenhuma peça encontrada nesta seleção'}
              </p>
              <p className="text-xs sm:text-sm text-[#71717A] mb-5">
                {selectedCategory === 'Todos' && !searchQuery.trim() && !wishlistOnly
                  ? 'Explore as categorias acima ou os destaques da loja para ver todas as peças disponíveis.'
                  : 'Toque no coração de um artigo para guardar ou explore toda a coleção.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onResetView();
                  setSearchQuery('');
                  if (selectedCategory === 'Todos' && !searchQuery.trim() && !wishlistOnly) {
                    const firstPopulatedCat =
                      filterTabs.find(
                        (c) => c !== 'Todos' && products.some((p) => p.category === c)
                      ) ||
                      products[0]?.category ||
                      'Todos';
                    setSelectedCategory(firstPopulatedCat);
                  } else {
                    setSelectedCategory('Todos');
                  }
                }}
                className="px-5 py-2.5 bg-[#2D2D2F] text-white text-xs font-semibold rounded-full hover:bg-[#18181B] transition-colors cursor-pointer"
              >
                {selectedCategory === 'Todos' && !searchQuery.trim() && !wishlistOnly
                  ? 'Explorar Categorias'
                  : 'Ver Todos os Artigos'}
              </button>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div
              className={
                isSingleColumn
                  ? 'grid grid-cols-1 max-w-[680px] mx-auto gap-6 sm:gap-8'
                  : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6'
              }
            >
              {filteredProducts.map((product, idx) =>
                renderProductCard(product, idx, isSingleColumn)
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};
