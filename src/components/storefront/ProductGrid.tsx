import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Shirt,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ASSETS } from '../../data/seedData';
import { Product, ProductCategory } from '../../types/store';
import { formatMoney } from '../../utils/currency';
import { SafeImage } from '../SafeImage';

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
    reviews,
    isStoreLoaded,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    wishlist,
    toggleWishlist,
    addToCart,
    setQuickViewProduct,
    settings,
  } = useStore();

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [addedCardId, setAddedCardId] = useState<string | null>(null);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const catalogSectionRef = useRef<HTMLDivElement | null>(null);

  const cfg = settings.storefrontConfig;
  const wordmark = (cfg.headerWordmark || settings.storeName || 'LUNORA').toUpperCase();
  const isSingleColumn = cfg.catalogLayout === 'single';

  const visualHeroSlides = useMemo(() => {
    const slides = (cfg.heroSlides || []).filter((s) => Boolean(s.image?.trim()));
    if (slides.length > 0) return slides;
    return [
      {
        index: '01',
        image: ASSETS.heroWoman,
        caption: cfg.heroTitle || settings.storeName,
      },
    ];
  }, [cfg.heroSlides, cfg.heroTitle, settings.storeName]);

  useEffect(() => {
    if (heroSlideIdx >= visualHeroSlides.length) {
      setHeroSlideIdx(0);
    }
  }, [visualHeroSlides.length, heroSlideIdx]);

  useEffect(() => {
    if (visualHeroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % visualHeroSlides.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [visualHeroSlides.length]);

  const storeAverageRating = useMemo(() => {
    if (reviews.length > 0) {
      const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
      return { score: avg.toFixed(1), count: reviews.length };
    }
    const rated = products.filter((p) => p.rating > 0);
    if (rated.length > 0) {
      const avg = rated.reduce((s, p) => s + p.rating, 0) / rated.length;
      const count = rated.reduce((s, p) => s + (p.reviewCount || 0), 0);
      return { score: avg.toFixed(1), count };
    }
    return { score: '4.8', count: 0 };
  }, [reviews, products]);

  const filterTabs = useMemo<(ProductCategory | 'Todos')[]>(() => {
    const configured = (cfg.categoryStripItems || [])
      .map((item) => item.category?.trim())
      .filter((c): c is string => Boolean(c));
    const unique: string[] = [];
    for (const c of configured) {
      if (!unique.includes(c)) unique.push(c);
    }
    for (const p of products) {
      const c = p.category?.trim();
      if (c && !unique.includes(c)) unique.push(c);
    }
    if (unique.length === 0) {
      return ['Todos', 'Mulher', 'Homem', 'Vestidos', 'Tops', 'Calçado', 'Malas', 'Saldos'];
    }
    return ['Todos', ...unique];
  }, [cfg.categoryStripItems, products]);

  const categoryProfileItems = useMemo(() => {
    const stripMap = new Map(
      (cfg.categoryStripItems || []).map((item) => [item.category, item])
    );
    return filterTabs.map((cat) => {
      const configured = stripMap.get(cat);
      const firstMatch = products.find((p) =>
        cat === 'Todos' ? Boolean(p.featured || p.isNew) : p.category === cat
      );
      return {
        category: cat,
        label: cat === 'Todos' ? 'Coleção' : configured?.label || cat,
        image: configured?.image || firstMatch?.image || '',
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

  const categoryBadgeMap = useMemo(() => {
    const map = new Map<string, string>();
    (cfg.categoryStripItems || []).forEach((c) => {
      const badge = c.badgeText?.trim();
      if (c.category && badge) {
        map.set(c.category, badge);
      }
    });
    return map;
  }, [cfg.categoryStripItems]);

  const heroMiniProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured || p.isNew);
    const source = featured.length > 0 ? featured : products;
    return source.slice(0, 6);
  }, [products]);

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

      // Searching or viewing Wishlist shows matching products across the whole store.
      // Under "Coleção Completa" ('Todos'), ONLY products selected in Gestão (featured or isNew) appear.
      // Unselected products appear ONLY when clicking their specific category!
      const matchesCat =
        terms.length > 0 || wishlistOnly
          ? true
          : selectedCategory === 'Todos'
          ? Boolean(p.featured || p.isNew)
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

  const handleQuickAddToBag = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    const defaultSize = product.sizes?.[0] || 'Único';
    addToCart(product.id, defaultSize, 1);
    setAddedCardId(product.id);
    window.setTimeout(() => {
      setAddedCardId((prev) => (prev === product.id ? null : prev));
    }, 1500);
  };

  const scrollToCatalog = () => {
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategory = (cat: ProductCategory | 'Todos') => {
    if (wishlistOnly) onResetView();
    if (searchQuery) setSearchQuery('');
    setSelectedCategory(cat);
    window.setTimeout(() => {
      scrollToCatalog();
    }, 50);
  };

  const isHorizontalCollectionMode =
    !wishlistOnly && !searchQuery.trim() && selectedCategory === 'Todos';

  const horizontalCategoryGroups = useMemo(() => {
    if (!isHorizontalCollectionMode) return [];
    const grouped = new Map<string, Product[]>();
    for (const p of filteredProducts) {
      const cat = p.category?.trim() || 'Outros';
      const arr = grouped.get(cat);
      if (arr) arr.push(p);
      else grouped.set(cat, [p]);
    }
    const ordered: { category: string; items: Product[] }[] = [];
    for (const tab of filterTabs) {
      if (tab === 'Todos') continue;
      const items = grouped.get(tab);
      if (items && items.length > 0) {
        ordered.push({ category: tab, items });
        grouped.delete(tab);
      }
    }
    for (const [category, items] of grouped.entries()) {
      if (items.length > 0) {
        ordered.push({ category, items });
      }
    }
    return ordered;
  }, [isHorizontalCollectionMode, filteredProducts, filterTabs]);

  const renderHorizontalCategoryCard = (product: Product) => {
    const isWishlisted = wishlist.includes(product.id);
    const outOfStock = product.stock <= 0;
    const redBadge = categoryBadgeMap.get(product.category);

    return (
      <article
        key={product.id}
        onClick={() => handleSelectCategory(product.category)}
        className="group w-[46vw] sm:w-[220px] lg:w-[245px] shrink-0 cursor-pointer flex flex-col"
      >
        <div className="relative w-full aspect-[4/5] rounded-[12px] overflow-hidden bg-[#F4F4F4] p-1.5 flex items-center justify-center">
          <SafeImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {redBadge && (
            <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-[4px] bg-[#DC0000] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide leading-tight shadow-xs">
              {redBadge}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
            className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-white shadow-xs flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isWishlisted ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#EF4444]/80'
              }`}
              strokeWidth={1.8}
            />
          </button>

          {outOfStock && (
            <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-[4px] bg-white/90 text-[#111111] text-[10px] font-medium">
              Esgotado
            </span>
          )}
        </div>

        <div className="pt-2.5 flex flex-col flex-1">
          <h3 className="text-[13px] sm:text-sm font-normal text-[#111111] leading-snug line-clamp-1">
            {product.name}
          </h3>

          <div className="flex items-baseline gap-2 mt-0.5 tabular-nums">
            <span className="text-[13px] sm:text-sm font-semibold text-[#111111]">
              {formatMoney(product.price, settings.currencySymbol)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] text-[#9CA3AF] line-through">
                {formatMoney(product.originalPrice, settings.currencySymbol)}
              </span>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSelectCategory(product.category);
              }}
              className="inline-flex items-center justify-center gap-1 rounded-[4px] bg-[#111111] hover:bg-[#27272A] text-white text-[11px] sm:text-xs font-medium px-3 py-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Ver Categoria</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  const renderEditorialCard = (product: Product) => {
    const isWishlisted = wishlist.includes(product.id);
    const outOfStock = product.stock <= 0;
    const isJustAdded = addedCardId === product.id;
    const redBadge = categoryBadgeMap.get(product.category);

    return (
      <article
        key={product.id}
        onClick={() => setQuickViewProduct(product)}
        className="group cursor-pointer flex flex-col"
      >
        <div
          className={`relative w-full rounded-[12px] overflow-hidden bg-[#F4F4F4] p-1.5 flex items-center justify-center ${
            isSingleColumn ? 'aspect-[4/5] min-h-[340px] sm:min-h-[460px]' : 'aspect-[4/5]'
          }`}
        >
          <SafeImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {redBadge && (
            <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-[4px] bg-[#DC0000] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide leading-tight shadow-xs">
              {redBadge}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
            className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-white shadow-xs flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isWishlisted ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#EF4444]/80'
              }`}
              strokeWidth={1.8}
            />
          </button>

          {outOfStock && (
            <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-[4px] bg-white/90 text-[#111111] text-[10px] font-medium">
              Esgotado
            </span>
          )}
        </div>

        <div className="pt-2.5 flex flex-col flex-1">
          <h3 className="text-[13px] sm:text-sm font-normal text-[#111111] leading-snug line-clamp-1">
            {product.name}
          </h3>

          <div className="flex items-baseline gap-2 mt-0.5 tabular-nums">
            <span className="text-[13px] sm:text-sm font-semibold text-[#111111]">
              {formatMoney(product.price, settings.currencySymbol)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] text-[#9CA3AF] line-through">
                {formatMoney(product.originalPrice, settings.currencySymbol)}
              </span>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-2 pt-0.5">
            <button
              type="button"
              disabled={outOfStock}
              onClick={(e) => handleQuickAddToBag(e, product)}
              className="inline-flex items-center justify-center gap-1.5 rounded-[4px] bg-[#111111] hover:bg-[#27272A] text-white text-[11px] sm:text-xs font-medium px-3 py-1.5 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isJustAdded ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Adicionado</span>
                </>
              ) : (
                <span>{outOfStock ? 'Indisponível' : 'Adicionar ao Saco'}</span>
              )}
            </button>

            {wishlistOnly && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product.id);
                }}
                aria-label={`Remover ${product.name} dos favoritos`}
                className="w-7 h-7 rounded-[4px] text-[#71717A] hover:text-[#111111] hover:bg-[#F5F5F5] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      id="catalog"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 space-y-7 sm:space-y-9"
    >
      {/* SCREEN 1 TOP: Profiled Categories Row + Rotating Top Banner (3s interval, 7+ slides) */}
      {!wishlistOnly && !searchQuery.trim() && (
        <div className="space-y-5">
          {/* Profiled Side-by-Side Category Row */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[13px] sm:text-sm font-medium text-[#111111]">
                Escolher por categoria
              </h2>
              <button
                type="button"
                onClick={() => handleSelectCategory('Todos')}
                className="text-xs text-[#71717A] hover:text-[#111111] transition-colors cursor-pointer"
              >
                Ver coleção
              </button>
            </div>

            <div className="flex items-stretch gap-2.5 sm:gap-3 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categoryProfileItems.map((item, idx) => {
                const active = selectedCategory === item.category;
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
                    onClick={() => handleSelectCategory(item.category)}
                    className={`group shrink-0 inline-flex items-center gap-2.5 rounded-full pl-1.5 pr-4 py-1.5 border transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#111111] border-[#111111] text-white shadow-xs'
                        : 'bg-[#F7F7F7] border-black/[0.07] text-[#111111] hover:bg-white hover:border-[#111111]/40'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center shrink-0 p-0.5 ${
                        active ? 'bg-white/15 text-white' : 'bg-white text-[#111111]'
                      }`}
                    >
                      {item.image ? (
                        <SafeImage
                          src={item.image}
                          alt={item.label}
                          className="w-full h-full object-contain object-center"
                        />
                      ) : (
                        <FallbackIcon className="w-3.5 h-3.5" strokeWidth={1.8} />
                      )}
                    </span>
                    <span
                      className={`text-xs sm:text-[13px] font-medium ${
                        idx % 2 === 1 ? 'font-serif tracking-wide' : 'font-sans'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full-Bleed Editorial Hero Banner rotating every 3 seconds across 7+ uploaded photos */}
          <div className="relative w-full rounded-[22px] sm:rounded-[28px] overflow-hidden bg-[#D9D6D0] min-h-[440px] sm:min-h-[520px] lg:min-h-[580px] flex flex-col justify-between">
            {visualHeroSlides.map((slide, sIdx) => {
              const isCurrent = sIdx === heroSlideIdx;
              return (
                <div
                  key={`${slide.index}-${sIdx}`}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isCurrent ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <SafeImage
                    src={slide.image}
                    alt={slide.caption || cfg.heroTitle || settings.storeName}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              );
            })}

            <div className="absolute inset-0 z-[2] bg-gradient-to-b from-black/35 via-black/10 to-black/80 pointer-events-none" />

            {/* Top Bar inside Hero */}
            <div className="relative z-10 flex items-start justify-between gap-3 p-4 sm:p-6">
              <div className="text-white">
                <p className="font-sans text-xs sm:text-sm font-medium tracking-wider uppercase">
                  {wordmark}
                </p>
                <p className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-white/90 mt-0.5 tabular-nums">
                  <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                  <span className="font-semibold">{storeAverageRating.score}</span>
                  {storeAverageRating.count > 0 && (
                    <span className="text-white/75">({storeAverageRating.count} avaliações)</span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {visualHeroSlides.length > 1 && (
                  <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-black/30 backdrop-blur-xs px-2.5 py-1.5">
                    {visualHeroSlides.map((_, idx) => (
                      <button
                        key={`hero-dot-${idx}`}
                        type="button"
                        onClick={() => setHeroSlideIdx(idx)}
                        aria-label={`Banner ${idx + 1}`}
                        className={`rounded-full transition-all cursor-pointer ${
                          idx === heroSlideIdx
                            ? 'w-4 h-1.5 bg-white'
                            : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'
                        }`}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="px-4 py-1.5 rounded-full bg-white text-[#111111] text-[11px] sm:text-xs font-medium shadow-sm hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
                >
                  {cfg.heroPrimaryCta || 'Visitar loja'}
                </button>
              </div>
            </div>

            {/* Center Monumental Bodoni Wordmark + Embedded Mini Products */}
            <div className="relative z-10 px-4 sm:px-6 pb-4 sm:pb-6 pt-16 sm:pt-24 space-y-4">
              <div className="text-center space-y-2">
                <h1 className="font-serif text-[54px] sm:text-[86px] lg:text-[112px] font-semibold uppercase tracking-[0.06em] leading-[0.9] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.3)] select-none">
                  {wordmark}
                </h1>

                {visualHeroSlides.length > 1 && (
                  <div className="flex sm:hidden items-center justify-center gap-1.5">
                    {visualHeroSlides.map((_, idx) => (
                      <button
                        key={`hero-dot-mobile-${idx}`}
                        type="button"
                        onClick={() => setHeroSlideIdx(idx)}
                        aria-label={`Banner ${idx + 1}`}
                        className={`rounded-full transition-all cursor-pointer ${
                          idx === heroSlideIdx ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {heroMiniProducts.length > 0 && (
                <div className="flex items-stretch gap-2.5 sm:gap-3.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {heroMiniProducts.map((item) => {
                    const saved = wishlist.includes(item.id);
                    const redBadge = categoryBadgeMap.get(item.category);
                    return (
                      <article
                        key={`hero-mini-${item.id}`}
                        onClick={() => setQuickViewProduct(item)}
                        className="group w-[112px] sm:w-[148px] lg:w-[164px] shrink-0 cursor-pointer flex flex-col"
                      >
                        <div className="relative w-full aspect-[3/4] rounded-[10px] overflow-hidden bg-[#F4F4F4] p-1 flex items-center justify-center">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                          {redBadge && (
                            <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-[4px] bg-[#DC0000] text-white text-[9px] font-extrabold uppercase tracking-wide leading-none shadow-xs">
                              {redBadge}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(item.id);
                            }}
                            aria-label={saved ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white shadow-xs flex items-center justify-center cursor-pointer"
                          >
                            <Heart
                              className={`w-3 h-3 ${
                                saved ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#EF4444]/80'
                              }`}
                              strokeWidth={1.85}
                            />
                          </button>
                        </div>

                        <p className="text-[11px] sm:text-xs font-medium text-white line-clamp-1 mt-1.5 leading-snug">
                          {item.name}
                        </p>
                        <p className="text-[11px] sm:text-xs font-semibold text-white/95 tabular-nums">
                          {formatMoney(item.price, settings.currencySymbol)}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CATALOG GRID: Only Selected Catalog Products under "Coleção Completa"; Category Selection shows Category Products */}
      <div id="catalog-grid" ref={catalogSectionRef} className="space-y-4 scroll-mt-20">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {!wishlistOnly && !searchQuery.trim() && selectedCategory !== 'Todos' && (
              <button
                type="button"
                onClick={() => handleSelectCategory('Todos')}
                aria-label="Voltar à Coleção Completa"
                className="w-8 h-8 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-base sm:text-lg font-medium text-[#111111] truncate">
              {wishlistOnly
                ? 'Os Seus Favoritos'
                : selectedCategory === 'Todos'
                ? 'Coleção Completa'
                : selectedCategory}
            </h2>
            {!wishlistOnly &&
              !searchQuery.trim() &&
              selectedCategory !== 'Todos' &&
              categoryBadgeMap.get(selectedCategory) && (
                <span className="px-2 py-0.5 rounded-[4px] bg-[#DC0000] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide shrink-0">
                  {categoryBadgeMap.get(selectedCategory)}
                </span>
              )}
            <span className="text-xs text-[#71717A] tabular-nums">
              ({filteredProducts.length})
            </span>
          </div>

          {products.length > 0 && (
            <label className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111111] hover:border-[#111111] transition-colors cursor-pointer shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#52525B]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Filtrar e ordenar"
                className="bg-transparent text-xs font-medium text-[#111111] focus:outline-none cursor-pointer pr-1"
              >
                <option value="featured">Filtrar</option>
                <option value="price-asc">Menor Preço</option>
                <option value="price-desc">Maior Preço</option>
              </select>
            </label>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F5F5F5] px-4 py-2.5 text-xs">
            <span className="text-[#111111]">
              Resultados para{' '}
              <strong className="font-semibold">&ldquo;{searchQuery.trim()}&rdquo;</strong> (
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'artigo' : 'artigos'})
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="font-medium text-[#52525B] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
            >
              Limpar pesquisa
            </button>
          </div>
        )}

        {!isStoreLoaded && products.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2.5">
                <div className="aspect-[4/5] rounded-[12px] bg-[#F4F4F4]" />
                <div className="h-3.5 w-3/4 bg-[#F4F4F4] rounded" />
                <div className="h-3.5 w-1/3 bg-[#F4F4F4] rounded" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 && products.length > 0 ? (
          <div className="rounded-xl bg-[#F7F7F7] border border-black/[0.05] p-10 text-center space-y-3">
            <p className="text-sm sm:text-base font-medium text-[#111111]">
              {wishlistOnly
                ? 'Ainda não guardou nenhum artigo nos favoritos.'
                : selectedCategory === 'Todos'
                ? 'Nenhum artigo selecionado na Coleção Completa.'
                : `Nenhum artigo disponível em ${selectedCategory}.`}
            </p>
            {selectedCategory === 'Todos' && !wishlistOnly && (
              <p className="text-xs text-[#71717A] max-w-md mx-auto">
                Selecione uma categoria acima para ver todas as peças disponíveis nessa categoria.
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                onResetView();
                setSearchQuery('');
                if (selectedCategory === 'Todos' && !wishlistOnly) {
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
              className="px-4 py-2 bg-[#111111] text-white text-xs font-medium rounded-[4px] hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              {selectedCategory === 'Todos' && !wishlistOnly
                ? 'Explorar Categorias'
                : 'Ver Coleção Completa'}
            </button>
          </div>
        ) : filteredProducts.length > 0 && isHorizontalCollectionMode ? (
          <div className="space-y-8">
            {horizontalCategoryGroups.map((group) => {
              const catBadge = categoryBadgeMap.get(group.category);
              return (
                <div key={`shelf-${group.category}`} className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="text-sm sm:text-base font-medium text-[#111111] truncate">
                        {group.category}
                      </h3>
                      {catBadge && (
                        <span className="px-2 py-0.5 rounded-[4px] bg-[#DC0000] text-white text-[10px] font-extrabold uppercase tracking-wide shrink-0">
                          {catBadge}
                        </span>
                      )}
                      <span className="text-xs text-[#71717A] tabular-nums">
                        ({group.items.length})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectCategory(group.category)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] hover:underline underline-offset-4 cursor-pointer shrink-0"
                    >
                      <span>Ver Categoria</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-stretch gap-3.5 sm:gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {group.items.map((product) => renderHorizontalCategoryCard(product))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div
            className={
              isSingleColumn
                ? 'grid grid-cols-1 max-w-[640px] mx-auto gap-7'
                : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-6 sm:gap-x-5 sm:gap-y-8'
            }
          >
            {filteredProducts.map((product) => renderEditorialCard(product))}
          </div>
        ) : null}
      </div>
    </section>
  );
};
