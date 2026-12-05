import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  BadgeCheck,
  Check,
  ChevronLeft,
  Heart,
  Layers,
  Minus,
  Palette,
  Plus,
  Ruler,
  Share2,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, ProductColorVariant } from '../../types/store';
import { formatMoney } from '../../utils/currency';
import { buildProductUrl, copyTextToClipboard } from '../../utils/categoryLinks';
import { reportVisitorStage } from '../../utils/storeTracker';
import { SafeImage } from '../SafeImage';
import { StorefrontBottomBanner } from './StorefrontBottomBanner';

interface OtherProductCardProps {
  product: Product;
  index: number;
  currencySymbol: string;
  promoBadgeText?: string;
  discountBadgeText?: string;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (productId: string, size: string) => void;
}

const OtherProductCard: React.FC<OtherProductCardProps> = ({
  product,
  index,
  currencySymbol,
  promoBadgeText,
  discountBadgeText,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
  onAddToCart,
}) => {
  const sizes = product.sizes.length > 0 ? product.sizes : ['Único'];
  const [chosenSize, setChosenSize] = useState<string>(sizes[0]);
  const [justAdded, setJustAdded] = useState(false);
  const outOfStock = product.stock <= 0;
  const isDarkStudio = index % 4 === 0;

  useEffect(() => {
    setChosenSize(sizes[0]);
  }, [product.id]);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    onAddToCart(product.id, chosenSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article
      onClick={() => onOpenProduct(product)}
      className={`group cursor-pointer rounded-[24px] p-3 sm:p-4 pb-4 sm:pb-5 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isDarkStudio
          ? 'lunora-studio-grid text-white border border-black/15'
          : 'bg-[#F3F3F5] text-[#18181B] border border-black/[0.04]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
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
          {discountBadgeText ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DC0000] text-white text-[11px] sm:text-xs font-extrabold tracking-wide uppercase tabular-nums whitespace-nowrap">
              {discountBadgeText}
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

      <div className="w-full aspect-[3/4] rounded-[18px] overflow-hidden bg-white p-1.5 sm:p-2 mb-3 flex items-center justify-center">
        <SafeImage
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-auto space-y-2 text-center px-1">
        {promoBadgeText && (
          <div className="flex justify-center">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DC0000] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap">
              {promoBadgeText}
            </span>
          </div>
        )}

        <h3 className="text-[13px] sm:text-[15px] font-semibold leading-snug line-clamp-2 min-h-[2.4em] flex items-center justify-center">
          {product.name}
        </h3>

        <div className="flex items-center justify-center gap-2 tabular-nums">
          <span className="text-xs sm:text-sm font-mono font-semibold">
            {formatMoney(product.price, currencySymbol)}
          </span>
          {product.originalPrice && (
            <span
              className={`text-[11px] font-mono line-through ${
                isDarkStudio ? 'text-white/50' : 'text-[#88888C]'
              }`}
            >
              {formatMoney(product.originalPrice, currencySymbol)}
            </span>
          )}
        </div>

        {/* Inline quick size pills when product has multiple sizes */}
        {sizes.length > 1 && (
          <div
            className="flex flex-wrap items-center justify-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {sizes.slice(0, 5).map((sz) => {
              const active = chosenSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setChosenSize(sz)}
                  className={`min-w-[26px] h-6 px-2 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? isDarkStudio
                        ? 'bg-white text-[#18181B] border-white'
                        : 'bg-[#2D2D2F] text-white border-[#2D2D2F]'
                      : isDarkStudio
                      ? 'bg-white/10 text-white border-white/20 hover:border-white/50'
                      : 'bg-white text-[#3F3F46] border-black/15 hover:border-[#2D2D2F]'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleQuickAdd}
          className={`w-full py-2 px-3 rounded-full text-[11px] sm:text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40 transition-colors cursor-pointer ${
            isDarkStudio
              ? 'bg-white text-[#18181B] hover:bg-[#F4F4F5]'
              : 'bg-[#2D2D2F] text-white hover:bg-[#18181B]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Adicionado</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>{outOfStock ? 'Indisponível' : 'Adicionar ao Saco'}</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};

export const ProductDetailModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    wishlist,
    toggleWishlist,
    settings,
    cart,
    products,
    reviews,
    isCartOpen,
    setIsCartOpen,
    setSelectedCategory,
  } = useStore();

  const pageContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [quantity, setQuantity] = useState(1);
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [activeDetailTab, setActiveDetailTab] = useState<'about' | 'sizes' | 'reviews'>('about');
  const [copiedShare, setCopiedShare] = useState(false);
  const [justAddedMain, setJustAddedMain] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  const colorOptions = useMemo<ProductColorVariant[]>(() => {
    if (!quickViewProduct) return [];
    const variants = Array.isArray(quickViewProduct.colorVariants)
      ? quickViewProduct.colorVariants.filter((v) => v.name && v.image)
      : [];

    if (variants.length > 0) {
      const mainAlreadyListed = variants.some((v) => v.image === quickViewProduct.image);
      if (mainAlreadyListed) {
        return variants;
      }
      return [
        {
          name: quickViewProduct.colors?.[0] || 'Principal',
          image: quickViewProduct.image,
        },
        ...variants,
      ];
    }

    return [
      {
        name: quickViewProduct.colors?.[0] || 'Principal',
        image: quickViewProduct.image,
      },
    ];
  }, [quickViewProduct]);

  const otherProducts = useMemo(() => {
    if (!quickViewProduct) return [];
    return products.filter((p) => p.id !== quickViewProduct.id);
  }, [products, quickViewProduct]);

  const productReviews = useMemo(() => {
    if (!quickViewProduct) return [];
    return reviews.filter((r) => r.productId === quickViewProduct.id);
  }, [reviews, quickViewProduct]);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes[0] || 'Único');
      setQuantity(1);
      setActiveColorIdx(0);
      setActiveDetailTab('about');
      setCopiedShare(false);
      setJustAddedMain(false);
      setLightboxPhoto(null);

      pageContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

      const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
      const priceMap = new Map(products.map((p) => [p.id, p.price]));
      const cartTotal = cart.reduce((s, i) => s + (priceMap.get(i.productId) || 0) * i.quantity, 0);
      reportVisitorStage({
        stage: 'produto',
        productId: quickViewProduct.id,
        productName: quickViewProduct.name,
        cartCount,
        cartTotal,
      });
    }
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isCartOpen) {
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [quickViewProduct, isCartOpen, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const isWishlisted = wishlist.includes(quickViewProduct.id);
  const outOfStock = quickViewProduct.stock <= 0;
  const sizes = quickViewProduct.sizes.length > 0 ? quickViewProduct.sizes : ['Único'];
  const activeOption = colorOptions[activeColorIdx] || colorOptions[0];
  const hasMultipleColors = colorOptions.length > 1;
  const totalBagCount = cart.reduce((s, i) => s + i.quantity, 0);

  const hasDiscount =
    Boolean(quickViewProduct.originalPrice) &&
    (quickViewProduct.originalPrice || 0) > quickViewProduct.price;
  const discountPercent = hasDiscount
    ? Math.round(
        (((quickViewProduct.originalPrice || 0) - quickViewProduct.price) /
          (quickViewProduct.originalPrice || 1)) *
          100
      )
    : 0;

  const returnPolicyText =
    settings.storefrontConfig.policies?.returnPolicy?.trim() &&
    settings.storefrontConfig.policies.returnPolicy.trim() !==
      'Trocas e devoluções simples até 30 dias após a receção da encomenda, mediante apresentação da fatura e com o artigo nas condições originais com etiqueta.'
      ? settings.storefrontConfig.policies.returnPolicy.trim()
      : 'Escolha com atenção porque não aceitamos devolução por erro de escolha do cliente.';

  const avgScore =
    productReviews.length > 0
      ? +(
          productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length
        ).toFixed(1)
      : quickViewProduct.rating || 0;
  const reviewTotalCount =
    productReviews.length > 0 ? productReviews.length : quickViewProduct.reviewCount || 0;

  const handleShare = async () => {
    const productUrl = buildProductUrl(quickViewProduct.id);
    const shareText = `${quickViewProduct.name} — ${formatMoney(
      quickViewProduct.price,
      settings.currencySymbol
    )}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: quickViewProduct.name,
          text: shareText,
          url: productUrl,
        });
        return;
      }
      await copyTextToClipboard(`${shareText} (${productUrl})`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      await copyTextToClipboard(productUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleCycleNextProduct = () => {
    if (otherProducts.length === 0) return;
    setQuickViewProduct(otherProducts[0]);
  };

  const buildCartSizeLabel = () =>
    hasMultipleColors && activeOption?.name
      ? `${selectedSize} · ${activeOption.name}`
      : selectedSize;

  const handleAddToBag = () => {
    if (outOfStock) return;
    addToCart(quickViewProduct.id, buildCartSizeLabel(), quantity);
    setJustAddedMain(true);
    window.setTimeout(() => setJustAddedMain(false), 1800);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(quickViewProduct.id, buildCartSizeLabel(), quantity);
    setIsCartOpen(true);
  };

  return (
    <div
      ref={pageContainerRef}
      className="fixed inset-0 z-40 bg-[#FAFAFA] overflow-y-auto font-sans text-[#18181B]"
    >
      {/* Top Sticky Product Page Header matching Screens 3 & 4 */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-black/[0.06]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/10 hover:border-[#2D2D2F] text-xs font-semibold text-[#18181B] transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
            <span>Voltar</span>
          </button>

          <div className="min-w-0 text-center">
            <p className="text-sm sm:text-base font-bold text-[#18181B] leading-none truncate">
              Produtos
            </p>
            <p className="text-[10px] sm:text-[11px] text-[#71717A] truncate mt-0.5">
              {settings.storeName} · {quickViewProduct.category}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {otherProducts.length > 0 && (
              <button
                type="button"
                onClick={handleCycleNextProduct}
                title="Ver outro produto"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-black/10 hover:border-[#2D2D2F] text-xs font-medium text-[#18181B] transition-colors cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Outro Produto</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShare}
              aria-label="Partilhar produto"
              className="w-9 h-9 rounded-full bg-white border border-black/10 hover:border-[#2D2D2F] text-[#18181B] flex items-center justify-center transition-colors cursor-pointer"
            >
              {copiedShare ? (
                <Check className="w-4 h-4 text-emerald-700" strokeWidth={2.2} />
              ) : (
                <Share2 className="w-4 h-4" strokeWidth={1.9} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Abrir saco de compras"
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2D2D2F] text-white text-xs font-semibold hover:bg-[#18181B] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={2} />
              <span className="tabular-nums">{totalBagCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Product Content */}
      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-10 sm:pb-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left Studio Gallery Showcase + Horizontal Thumbnail Strip below */}
          <div className="md:col-span-6 lg:col-span-7 space-y-3.5">
            <div className="relative rounded-[28px] bg-[#F3F3F5] border border-black/[0.05] h-[360px] sm:h-[460px] lg:h-[560px] flex items-center justify-center overflow-hidden">
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id)}
                aria-label={isWishlisted ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-white/95 border border-black/10 flex items-center justify-center text-[#18181B] hover:border-[#2D2D2F] transition-colors cursor-pointer shadow-xs"
              >
                <Heart
                  className={`w-4.5 h-4.5 ${isWishlisted ? 'fill-[#2D2D2F] text-[#2D2D2F]' : 'text-[#18181B]'}`}
                  strokeWidth={1.9}
                />
              </button>

              {copiedShare && (
                <span className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-[#2D2D2F] text-white text-[11px] font-medium shadow-sm">
                  Link copiado
                </span>
              )}

              <div className="w-full h-full px-10 sm:px-14 pt-6 pb-8 flex items-center justify-center">
                <SafeImage
                  src={activeOption?.image || quickViewProduct.image}
                  alt={`${quickViewProduct.name}${activeOption ? ` - ${activeOption.name}` : ''}`}
                  className="w-full h-full object-contain object-center transition-all duration-300"
                />
              </div>

              {/* Right Vertical Dot Indicator (matching Screens 3 & 4) */}
              {colorOptions.length > 1 && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2">
                  {colorOptions.map((option, idx) => {
                    const active = activeColorIdx === idx;
                    return (
                      <button
                        key={`dot-${option.name}-${idx}`}
                        type="button"
                        onClick={() => setActiveColorIdx(idx)}
                        aria-label={`Ver ${option.name}`}
                        className={`rounded-full transition-all cursor-pointer ${
                          active
                            ? 'w-2.5 h-2.5 bg-[#2D2D2F] ring-2 ring-[#2D2D2F]/25 ring-offset-2'
                            : 'w-1.5 h-1.5 bg-black/25 hover:bg-black/50'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Horizontal Variant/Angle Thumbnail Selector Row below main viewer (Screen 3) */}
            {colorOptions.length > 0 && (
              <div className="flex items-center justify-center gap-2.5 sm:gap-3 overflow-x-auto pb-1">
                {colorOptions.map((option, idx) => {
                  const active = activeColorIdx === idx;
                  return (
                    <button
                      key={`${option.name}-${idx}`}
                      type="button"
                      onClick={() => setActiveColorIdx(idx)}
                      title={option.name}
                      aria-label={`Cor ${option.name}`}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-[18px] overflow-hidden p-1 transition-all cursor-pointer shrink-0 flex items-center justify-center ${
                        active
                          ? 'bg-white border-2 border-[#2D2D2F] shadow-sm'
                          : 'bg-[#F3F3F5] border border-black/10 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={option.image}
                        alt={`${quickViewProduct.name} - ${option.name}`}
                        className="w-full h-full object-contain object-center rounded-[12px]"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Product Details, 3-Card Specs, Segmented Tabs & Dual CTA */}
          <div className="md:col-span-6 lg:col-span-5 space-y-5 pt-1">
            {/* Highlight Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {settings.storefrontConfig.allProductsDiscountBadge?.enabled !== false &&
                (settings.storefrontConfig.allProductsDiscountBadge?.text ?? '-31%').trim() && (
                  <span className="px-3 py-1 rounded-md bg-[#DC0000] text-white text-xs font-extrabold uppercase tracking-wide leading-none tabular-nums">
                    {(settings.storefrontConfig.allProductsDiscountBadge?.text ?? '-31%').trim()}
                  </span>
                )}
              {settings.storefrontConfig.allProductsBadge?.enabled !== false &&
                (
                  settings.storefrontConfig.allProductsBadge?.text ?? 'Semana da promoção'
                ).trim() && (
                  <span className="px-3 py-1 rounded-md bg-[#DC0000] text-white text-[11px] font-extrabold uppercase tracking-wider leading-none">
                    {(
                      settings.storefrontConfig.allProductsBadge?.text ?? 'Semana da promoção'
                    ).trim()}
                  </span>
                )}
              {hasDiscount && (
                <span className="px-2.5 py-1 rounded-full bg-[#EFEFF1] text-[#18181B] text-[11px] font-semibold leading-none">
                  -{discountPercent}% Poupança
                </span>
              )}
              <span className="px-2.5 py-1 rounded-full bg-[#EFEFF1] text-[#18181B] text-[11px] font-medium leading-none">
                {outOfStock ? 'Esgotado' : `${quickViewProduct.stock} disponíveis`}
              </span>
            </div>

            {/* Product Name, Subtitle & Rating */}
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <h1 className="font-sans text-[22px] sm:text-[26px] lg:text-[28px] font-bold tracking-[-0.02em] text-[#18181B] leading-tight">
                  {quickViewProduct.name}
                </h1>
                <div className="text-right shrink-0">
                  {hasDiscount && (
                    <p className="text-xs text-[#88888C] line-through tabular-nums">
                      {formatMoney(
                        (quickViewProduct.originalPrice || 0) * quantity,
                        settings.currencySymbol
                      )}
                    </p>
                  )}
                  <p className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[#18181B] tabular-nums leading-none">
                    {formatMoney(quickViewProduct.price * quantity, settings.currencySymbol)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <p className="text-xs sm:text-[13px] text-[#71717A] leading-snug">
                  {quickViewProduct.category}
                  {hasMultipleColors && activeOption ? ` · Cor: ${activeOption.name}` : ''}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setActiveDetailTab('reviews');
                    const el = document.getElementById('product-reviews');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#18181B] hover:underline cursor-pointer"
                >
                  <span className="inline-flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= Math.round(avgScore)
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-black/15'
                        }`}
                      />
                    ))}
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {reviewTotalCount > 0 ? avgScore.toFixed(1) : 'Novo'}
                  </span>
                  <span className="text-[#71717A] tabular-nums">({reviewTotalCount})</span>
                </button>
              </div>
            </div>

            {/* 3-Card Specs Row matching Screen 2 (Card 1 Charcoal #2D2D2F, Cards 2 & 3 Crisp Light) */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="lunora-studio-grid text-white rounded-[18px] p-3 flex flex-col justify-between min-h-[82px]">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <Palette className="w-3.5 h-3.5 text-white/80 shrink-0" />
                  <span>Cores</span>
                </div>
                <p className="text-[11px] text-white/75 leading-snug line-clamp-2 mt-2">
                  {colorOptions.length > 1
                    ? `${colorOptions.length} cores disponíveis`
                    : activeOption?.name || 'Cor original'}
                </p>
              </div>

              <div className="bg-white border border-black/10 rounded-[18px] p-3 flex flex-col justify-between min-h-[82px]">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#18181B]">
                  <Ruler className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
                  <span>Tamanhos</span>
                </div>
                <p className="text-[11px] text-[#71717A] leading-snug line-clamp-2 mt-2">
                  {sizes.join(', ')}
                </p>
              </div>

              <div className="bg-white border border-black/10 rounded-[18px] p-3 flex flex-col justify-between min-h-[82px]">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#18181B]">
                  <Layers className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
                  <span>Estilo</span>
                </div>
                <p className="text-[11px] text-[#71717A] leading-snug line-clamp-2 mt-2">
                  {quickViewProduct.material || quickViewProduct.category}
                </p>
              </div>
            </div>

            {/* Size Row & Circular Color Swatches + Qty Stepper matching Screen 4 */}
            <div className="rounded-[22px] bg-white border border-black/[0.08] p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#18181B] block">
                    Tamanhos Disponíveis
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sizes.map((size) => {
                      const selected = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[40px] h-9 px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#2D2D2F] text-white border-[#2D2D2F]'
                              : 'bg-[#F3F3F5] text-[#18181B] border-transparent hover:border-black/20'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {hasMultipleColors && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-[#18181B] block">
                      Cores ({activeOption?.name})
                    </span>
                    <div className="flex items-center gap-2">
                      {colorOptions.map((option, idx) => {
                        const active = activeColorIdx === idx;
                        return (
                          <button
                            key={`swatch-${option.name}-${idx}`}
                            type="button"
                            onClick={() => setActiveColorIdx(idx)}
                            title={option.name}
                            aria-label={`Selecionar cor ${option.name}`}
                            className={`w-8 h-8 rounded-full overflow-hidden border transition-all cursor-pointer ${
                              active
                                ? 'ring-2 ring-[#2D2D2F] ring-offset-2 border-[#2D2D2F]'
                                : 'border-black/15 opacity-75 hover:opacity-100'
                            }`}
                          >
                            <SafeImage
                              src={option.image}
                              alt={option.name}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {(() => {
                const measurements = Array.isArray(quickViewProduct.sizeMeasurements)
                  ? quickViewProduct.sizeMeasurements
                  : [];
                const activeMeasurement =
                  measurements.find(
                    (m) => m.size.toLowerCase() === selectedSize.toLowerCase()
                  ) || null;
                if (!activeMeasurement) return null;
                return (
                  <div className="rounded-xl bg-[#F3F3F5] px-3 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#3F3F46]">
                    <span className="font-semibold text-[#18181B]">
                      Tam. {activeMeasurement.size}:
                    </span>
                    {activeMeasurement.width && (
                      <span>
                        Largura: <strong className="font-mono">{activeMeasurement.width} cm</strong>
                      </span>
                    )}
                    {activeMeasurement.height && (
                      <span>
                        Altura: <strong className="font-mono">{activeMeasurement.height} cm</strong>
                      </span>
                    )}
                    {activeMeasurement.waist && (
                      <span>
                        Cintura: <strong className="font-mono">{activeMeasurement.waist} cm</strong>
                      </span>
                    )}
                  </div>
                );
              })()}

              {/* Quantity Stepper */}
              <div className="flex items-center justify-between pt-1 border-t border-black/[0.06]">
                <span className="text-xs font-semibold text-[#18181B]">Quantidade</span>
                <div className="inline-flex items-center bg-[#F3F3F5] rounded-full h-9 px-1.5 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#18181B] hover:bg-white transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-[18px] text-center text-xs font-semibold text-[#18181B] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, quickViewProduct.stock), q + 1))
                    }
                    aria-label="Aumentar quantidade"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#18181B] hover:bg-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Segmented Tabs matching Screen 3 (Sobre | Medidas | Avaliações) */}
            <div className="space-y-3">
              <div className="grid grid-cols-3 border-b border-black/10 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('about')}
                  className={`pb-2.5 text-center transition-colors cursor-pointer ${
                    activeDetailTab === 'about'
                      ? 'border-b-2 border-[#2D2D2F] font-semibold text-[#18181B]'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  Sobre
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('sizes')}
                  className={`pb-2.5 text-center transition-colors cursor-pointer ${
                    activeDetailTab === 'sizes'
                      ? 'border-b-2 border-[#2D2D2F] font-semibold text-[#18181B]'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  Medidas
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('reviews')}
                  className={`pb-2.5 text-center transition-colors cursor-pointer ${
                    activeDetailTab === 'reviews'
                      ? 'border-b-2 border-[#2D2D2F] font-semibold text-[#18181B]'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  Avaliações ({reviewTotalCount})
                </button>
              </div>

              {activeDetailTab === 'about' && (
                <div className="space-y-2.5 text-xs sm:text-[13px] text-[#52525B] leading-relaxed">
                  {quickViewProduct.description && <p>{quickViewProduct.description}</p>}
                  <div className="rounded-2xl bg-[#F3F3F5] border border-black/[0.06] p-3 text-[11px] space-y-1">
                    <p className="font-semibold text-[#18181B]">
                      Pagamento feito apenas na entrega
                    </p>
                    <p className="text-[#52525B]">
                      <strong className="text-[#18181B]">Devolução:</strong> {returnPolicyText}
                    </p>
                  </div>
                </div>
              )}

              {activeDetailTab === 'sizes' && (
                <div className="rounded-2xl bg-[#F3F3F5] p-3.5 text-[11px] text-[#3F3F46] space-y-2">
                  <p className="font-semibold text-[#18181B]">
                    Guia de Tamanhos & Medidas ({quickViewProduct.sku})
                  </p>
                  {quickViewProduct.sizeMeasurements &&
                  quickViewProduct.sizeMeasurements.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="border-b border-black/10 text-[#71717A]">
                            <th className="py-1 pr-3 font-semibold">Tam.</th>
                            <th className="py-1 pr-3 font-semibold">Largura</th>
                            <th className="py-1 pr-3 font-semibold">Altura</th>
                            <th className="py-1 font-semibold">Cintura</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/6 font-mono text-[11px]">
                          {quickViewProduct.sizeMeasurements.map((m) => (
                            <tr key={m.size}>
                              <td className="py-1.5 pr-3 font-sans font-semibold text-[#18181B]">
                                {m.size}
                              </td>
                              <td className="py-1.5 pr-3">{m.width ? `${m.width} cm` : '—'}</td>
                              <td className="py-1.5 pr-3">{m.height ? `${m.height} cm` : '—'}</td>
                              <td className="py-1.5">{m.waist ? `${m.waist} cm` : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="font-mono text-[11px] text-[#52525B]">
                      S (88–94 cm) · M (95–100 cm) · L (101–107 cm) · XL (108–114 cm)
                    </p>
                  )}
                </div>
              )}

              {activeDetailTab === 'reviews' && (
                <div className="rounded-2xl bg-[#F3F3F5] p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#18181B]">
                      Classificação: {productReviews.length > 0 ? `${avgScore.toFixed(1)} / 5` : 'Novo artigo'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('product-reviews');
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="text-[11px] font-semibold text-[#18181B] underline underline-offset-2 cursor-pointer"
                    >
                      Ver depoimentos abaixo
                    </button>
                  </div>
                  <p className="text-[11px] text-[#52525B]">
                    {productReviews.length > 0
                      ? `${productReviews.length} cliente(s) partilharam avaliações e fotos deste artigo.`
                      : 'Seja o primeiro cliente a avaliar após a entrega.'}
                  </p>
                </div>
              )}
            </div>

            {/* Dual Pill CTA Bar matching Screens 2, 3 & 4 ("Adicionar ao Saco" + "Comprar Agora") */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToBag}
                className="h-[50px] rounded-full bg-white border border-black/15 text-[#18181B] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:border-[#2D2D2F] disabled:opacity-45 transition-colors cursor-pointer"
              >
                {justAddedMain ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    <span>No Saco</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" strokeWidth={1.9} />
                    <span>{outOfStock ? 'Indisponível' : 'Adicionar ao Saco'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="h-[50px] rounded-full bg-[#2D2D2F] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#18181B] disabled:opacity-45 transition-colors cursor-pointer shadow-sm"
              >
                <span>{outOfStock ? 'Esgotado' : 'Comprar Agora'}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Customer Reviews & Photo Testimonials Section */}
      <section
        id="product-reviews"
        aria-label="Avaliações e depoimentos de clientes"
        className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12"
      >
        <div className="border-t border-black/8 pt-7 sm:pt-9 space-y-5">
          {(() => {
            const score =
              productReviews.length > 0
                ? +(
                    productReviews.reduce((s, r) => s + r.rating, 0) /
                    productReviews.length
                  ).toFixed(1)
                : 0;
            return (
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-[#18181B]">
                    Avaliações & Depoimentos
                  </h2>
                  <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
                    Opiniões reais de clientes com encomenda entregue e confirmada.
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-[#F3F3F5] border border-black/6 px-4 py-2.5">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= Math.round(score)
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-black/15'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-mono font-bold text-[#18181B] tabular-nums">
                    {productReviews.length > 0 ? `${score.toFixed(1)} / 5` : 'Sem avaliações'}
                  </span>
                  <span className="text-xs text-[#71717A] tabular-nums">
                    ({productReviews.length})
                  </span>
                </div>
              </div>
            );
          })()}

          {productReviews.length === 0 ? (
            <div className="rounded-2xl bg-[#F3F3F5] border border-black/6 p-6 text-center space-y-1.5">
              <p className="text-sm font-semibold text-[#18181B]">
                Ainda não existem depoimentos publicados para este artigo.
              </p>
              <p className="text-xs text-[#71717A] max-w-xl mx-auto">
                Após receber a sua encomenda e o estado passar para <strong>Entregue</strong>, abra o ícone de <strong>Perfil</strong>, introduza o seu código de rastreio e partilhe a sua avaliação com fotos e texto.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {productReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl bg-[#F3F3F5] border border-black/6 p-4 sm:p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              n <= review.rating
                                ? 'fill-[#F59E0B] text-[#F59E0B]'
                                : 'text-black/15'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-mono text-[#71717A] tabular-nums">
                        {review.createdAt}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-[#27272A] leading-relaxed whitespace-pre-line">
                      {review.comment}
                    </p>

                    {review.photos && review.photos.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {review.photos.map((photoUrl, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => setLightboxPhoto(photoUrl)}
                            aria-label={`Ampliar foto ${pIdx + 1} do depoimento`}
                            className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-black/10 hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            <SafeImage
                              src={photoUrl}
                              alt={`Foto de ${review.authorName}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-black/8 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-[#18181B]">
                      {review.authorName}
                      {review.authorCity ? ` · ${review.authorCity}` : ''}
                    </span>
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        <span>Entregue</span>
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-w-2xl max-h-[85vh] rounded-2xl overflow-hidden bg-white p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Fechar foto"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <SafeImage
              src={lightboxPhoto}
              alt="Foto enviada pelo cliente"
              className="max-h-[80vh] w-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}

      {/* Bottom Banner below the product details */}
      <StorefrontBottomBanner
        compact
        onShopNow={(cat) => {
          setQuickViewProduct(null);
          if (cat) setSelectedCategory(cat);
          window.requestAnimationFrame(() => {
            const el = document.getElementById('catalog');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }}
      />

      {/* Other Products Customers Can Also Add to the Bag (Light + Dark Charcoal Split Cards) */}
      {otherProducts.length > 0 && (
        <section
          aria-label="Outros produtos que pode adicionar ao saco"
          className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-14 sm:pb-20 space-y-5"
        >
          <div className="flex items-end justify-between gap-4 border-t border-black/8 pt-8">
            <div>
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight text-[#18181B]">
                Também pode gostar
              </h2>
              <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
                Escolha o tamanho e adicione outros produtos diretamente ao seu saco
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="text-xs sm:text-sm font-semibold text-[#18181B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver toda a loja
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            {otherProducts.map((other, idx) => (
              <OtherProductCard
                key={other.id}
                product={other}
                index={idx}
                currencySymbol={settings.currencySymbol}
                promoBadgeText={
                  settings.storefrontConfig.allProductsBadge?.enabled !== false
                    ? (
                        settings.storefrontConfig.allProductsBadge?.text ??
                        'Semana da promoção'
                      ).trim()
                    : undefined
                }
                discountBadgeText={
                  settings.storefrontConfig.allProductsDiscountBadge?.enabled !== false
                    ? (
                        settings.storefrontConfig.allProductsDiscountBadge?.text ?? '-31%'
                      ).trim()
                    : undefined
                }
                isWishlisted={wishlist.includes(other.id)}
                onToggleWishlist={toggleWishlist}
                onOpenProduct={(p) => setQuickViewProduct(p)}
                onAddToCart={(productId, size) => addToCart(productId, size, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
