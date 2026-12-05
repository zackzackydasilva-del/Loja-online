import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductColorVariant } from '../../types/store';
import { formatMoney } from '../../utils/currency';
import { buildProductUrl, copyTextToClipboard } from '../../utils/categoryLinks';
import { reportVisitorStage } from '../../utils/storeTracker';
import { SafeImage } from '../SafeImage';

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
  } = useStore();

  const pageContainerRef = useRef<HTMLDivElement | null>(null);

  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [quantity, setQuantity] = useState(1);
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [activeDetailTab, setActiveDetailTab] = useState<'about' | 'sizes' | 'reviews'>('about');
  const [copiedShare, setCopiedShare] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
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

  const categoryBadgeMap = useMemo(() => {
    const map = new Map<string, string>();
    (settings.storefrontConfig.categoryStripItems || []).forEach((item) => {
      const badge = item.badgeText?.trim();
      if (item.category && badge) {
        map.set(item.category, badge);
      }
    });
    return map;
  }, [settings.storefrontConfig.categoryStripItems]);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes[0] || 'Único');
      setQuantity(1);
      setActiveColorIdx(0);
      setActiveDetailTab('about');
      setCopiedShare(false);
      setJustAdded(false);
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

  const wordmark = (settings.storefrontConfig.headerWordmark || settings.storeName).toUpperCase();
  const isWishlisted = wishlist.includes(quickViewProduct.id);
  const outOfStock = quickViewProduct.stock <= 0;
  const sizes = quickViewProduct.sizes.length > 0 ? quickViewProduct.sizes : ['Único'];
  const activeOption = colorOptions[activeColorIdx] || colorOptions[0];
  const hasMultipleColors = colorOptions.length > 1;
  const totalBagCount = cart.reduce((s, i) => s + i.quantity, 0);
  const activeCategoryBadge = categoryBadgeMap.get(quickViewProduct.category) || '';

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
      : quickViewProduct.rating || 4.8;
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
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      await copyTextToClipboard(productUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const buildCartSizeLabel = () =>
    hasMultipleColors && activeOption?.name
      ? `${selectedSize} · ${activeOption.name}`
      : selectedSize;

  const handleAddToBag = () => {
    if (outOfStock) return;
    addToCart(quickViewProduct.id, buildCartSizeLabel(), quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(quickViewProduct.id, buildCartSizeLabel(), quantity);
    setIsCartOpen(true);
  };

  return (
    <div
      ref={pageContainerRef}
      className="fixed inset-0 z-40 bg-white overflow-y-auto font-sans text-[#111111]"
    >
      {/* Top Clean Bar matching Screen 3 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-black/[0.05]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="justify-self-start">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Voltar à loja"
              className="w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-[17px] h-[17px]" strokeWidth={1.85} />
            </button>
          </div>

          <h2 className="justify-self-center text-sm sm:text-base font-medium text-[#111111] whitespace-nowrap">
            Detalhes do Produto
          </h2>

          <div className="justify-self-end flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(quickViewProduct.id)}
              aria-label={isWishlisted ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
              className="w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#111111]'
                }`}
                strokeWidth={1.85}
              />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Partilhar"
              className="w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
            >
              {copiedShare ? (
                <Check className="w-4 h-4 text-emerald-700" strokeWidth={2} />
              ) : (
                <Share2 className="w-4 h-4" strokeWidth={1.8} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Abrir saco (${totalBagCount})`}
              className="relative w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.85} />
              {totalBagCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#111111] text-white text-[9.5px] font-mono font-semibold flex items-center justify-center tabular-nums">
                  {totalBagCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-14 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Photo Showcase matching Screen 3 */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative w-full aspect-[4/5] rounded-[20px] sm:rounded-[24px] overflow-hidden bg-[#F4F4F4] p-2 sm:p-4 flex items-center justify-center">
              <SafeImage
                src={activeOption?.image || quickViewProduct.image}
                alt={quickViewProduct.name}
                className="w-full h-full object-contain object-center transition-all duration-300"
              />

              {/* Subtle Top Scrim for Brand & Rating Legibility */}
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 via-black/15 to-transparent pointer-events-none" />

              {/* Top-left Overlay: Brand + Star Rating + Category Red Badge */}
              <div className="absolute top-3.5 left-4 z-10 text-white space-y-1">
                <p className="text-xs sm:text-sm font-medium tracking-wider uppercase">
                  {wordmark}
                </p>
                <p className="inline-flex items-center gap-1 text-[11px] text-white/95 tabular-nums">
                  <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                  <span className="font-semibold">{avgScore.toFixed(1)}</span>
                  {reviewTotalCount > 0 && (
                    <span className="text-white/80">({reviewTotalCount} avaliações)</span>
                  )}
                </p>
                {activeCategoryBadge && (
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-[4px] bg-[#DC0000] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide shadow-xs">
                      {activeCategoryBadge}
                    </span>
                  </div>
                )}
              </div>

              {/* Top-right Overlay: "Visitar loja" White Pill */}
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-3.5 right-4 z-10 px-3.5 py-1.5 rounded-full bg-white text-[#111111] text-[11px] font-medium shadow-xs hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                Visitar loja
              </button>

              {copiedShare && (
                <span className="absolute bottom-3.5 right-4 z-10 px-3 py-1 rounded-full bg-[#111111] text-white text-[11px] font-medium">
                  Link copiado
                </span>
              )}

              {/* Bottom-left Overlay: Pill Carousel Dots */}
              {colorOptions.length > 1 && (
                <div className="absolute bottom-3.5 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/25 backdrop-blur-xs px-2.5 py-1.5">
                  {colorOptions.map((opt, idx) => {
                    const active = activeColorIdx === idx;
                    return (
                      <button
                        key={`pill-dot-${opt.name}-${idx}`}
                        type="button"
                        onClick={() => setActiveColorIdx(idx)}
                        aria-label={`Ver ${opt.name}`}
                        className={`rounded-full transition-all cursor-pointer ${
                          active ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/55'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {colorOptions.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {colorOptions.map((opt, idx) => {
                  const active = activeColorIdx === idx;
                  return (
                    <button
                      key={`thumb-${opt.name}-${idx}`}
                      type="button"
                      onClick={() => setActiveColorIdx(idx)}
                      title={opt.name}
                      className={`w-16 h-20 rounded-[10px] overflow-hidden bg-[#F4F4F4] p-1 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        active ? 'ring-2 ring-[#111111] ring-offset-2' : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={opt.image}
                        alt={opt.name}
                        className="w-full h-full object-contain object-center"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Purchase Controls matching Screen 3 */}
          <div className="lg:col-span-6 space-y-6">
            {/* Row 1: Title + Price Left & Pill Qty Stepper Right */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <h1 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-[#111111] leading-snug">
                  {quickViewProduct.name}
                </h1>
                <div className="flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-xl sm:text-2xl font-semibold text-[#111111]">
                    {formatMoney(quickViewProduct.price * quantity, settings.currencySymbol)}
                  </span>
                  {quickViewProduct.originalPrice &&
                    quickViewProduct.originalPrice > quickViewProduct.price && (
                      <span className="text-xs sm:text-sm text-[#9CA3AF] line-through">
                        {formatMoney(
                          quickViewProduct.originalPrice * quantity,
                          settings.currencySymbol
                        )}
                      </span>
                    )}
                </div>
              </div>

              <div className="inline-flex items-center rounded-full bg-[#F7F7F7] border border-black/[0.06] h-9 px-2.5 gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="text-[#52525B] hover:text-[#111111] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-semibold text-[#111111] min-w-[14px] text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, quickViewProduct.stock), q + 1))
                  }
                  aria-label="Aumentar quantidade"
                  className="text-[#52525B] hover:text-[#111111] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Row 2: Circular Size Buttons Left & Circular Color Swatches Right */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2.5">
                <p className="text-xs text-[#71717A]">Escolher Tamanho</p>
                <div className="flex flex-wrap items-center gap-2">
                  {sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[36px] h-9 px-2.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-white'
                            : 'bg-white border border-[#E5E5E5] text-[#111111] hover:border-[#111111]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {colorOptions.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs text-[#71717A] text-right">
                    Cor: <span className="text-[#111111] font-medium">{activeOption?.name}</span>
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    {colorOptions.map((opt, idx) => {
                      const active = activeColorIdx === idx;
                      return (
                        <button
                          key={`color-circle-${opt.name}-${idx}`}
                          type="button"
                          onClick={() => setActiveColorIdx(idx)}
                          title={opt.name}
                          aria-label={`Cor ${opt.name}`}
                          className={`w-6 h-6 rounded-full overflow-hidden border border-black/15 transition-all cursor-pointer ${
                            active ? 'ring-2 ring-[#111111] ring-offset-2' : 'opacity-75 hover:opacity-100'
                          }`}
                        >
                          <SafeImage
                            src={opt.image}
                            alt={opt.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Row 3: Dual Rectangular Soft-Corner Action Buttons matching Screen 3 */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="h-11 rounded-[4px] bg-white border border-[#E5E5E5] hover:border-[#111111] text-[#111111] text-xs sm:text-sm font-medium transition-colors disabled:opacity-45 cursor-pointer"
              >
                {outOfStock ? 'Esgotado' : 'Comprar Agora'}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToBag}
                className="h-11 rounded-[4px] bg-[#111111] hover:bg-[#27272A] text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Adicionado</span>
                  </>
                ) : (
                  <span>{outOfStock ? 'Indisponível' : 'Adicionar ao Saco'}</span>
                )}
              </button>
            </div>

            {/* Clean Editorial Info Tabs: Sobre | Medidas | Avaliações */}
            <div className="pt-2 space-y-4">
              <div className="grid grid-cols-3 border-b border-black/10 text-xs sm:text-[13px]">
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('about')}
                  className={`pb-2.5 text-center transition-colors cursor-pointer ${
                    activeDetailTab === 'about'
                      ? 'border-b-2 border-[#111111] font-semibold text-[#111111]'
                      : 'text-[#71717A] hover:text-[#111111]'
                  }`}
                >
                  Sobre
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('sizes')}
                  className={`pb-2.5 text-center transition-colors cursor-pointer ${
                    activeDetailTab === 'sizes'
                      ? 'border-b-2 border-[#111111] font-semibold text-[#111111]'
                      : 'text-[#71717A] hover:text-[#111111]'
                  }`}
                >
                  Medidas
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDetailTab('reviews')}
                  className={`pb-2.5 text-center transition-colors cursor-pointer ${
                    activeDetailTab === 'reviews'
                      ? 'border-b-2 border-[#111111] font-semibold text-[#111111]'
                      : 'text-[#71717A] hover:text-[#111111]'
                  }`}
                >
                  Avaliações ({reviewTotalCount})
                </button>
              </div>

              {activeDetailTab === 'about' && (
                <div className="space-y-3 text-xs sm:text-sm text-[#52525B] leading-relaxed">
                  <p>
                    {quickViewProduct.description?.trim() ||
                      `Peça editorial ${quickViewProduct.category} da coleção ${settings.storeName}.`}
                  </p>
                  <div className="rounded-xl bg-[#F7F7F7] border border-black/[0.05] p-3.5 text-[11px] sm:text-xs space-y-1">
                    <p className="font-semibold text-[#111111]">
                      Pagamento feito apenas na entrega
                    </p>
                    <p className="text-[#52525B]">
                      <strong className="text-[#111111]">Devolução:</strong> {returnPolicyText}
                    </p>
                  </div>
                </div>
              )}

              {activeDetailTab === 'sizes' && (
                <div className="rounded-xl bg-[#F7F7F7] border border-black/[0.05] p-4 text-xs text-[#3F3F46] space-y-2">
                  <p className="font-semibold text-[#111111]">
                    Medidas ({quickViewProduct.sku})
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
                              <td className="py-1.5 pr-3 font-sans font-semibold text-[#111111]">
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
                <div className="space-y-3">
                  {productReviews.length === 0 ? (
                    <p className="rounded-xl bg-[#F7F7F7] p-4 text-xs text-[#71717A] text-center">
                      Ainda não existem depoimentos publicados para este artigo.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {productReviews.map((review) => (
                        <article
                          key={review.id}
                          className="rounded-xl bg-[#F7F7F7] p-3.5 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#111111]">
                              {review.authorName}
                            </span>
                            {review.verifiedPurchase && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                                <BadgeCheck className="w-3.5 h-3.5" />
                                <span>Entregue</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[#3F3F46] leading-relaxed">{review.comment}</p>
                          {review.photos && review.photos.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {review.photos.map((photoUrl, pIdx) => (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => setLightboxPhoto(photoUrl)}
                                  className="w-14 h-14 rounded-lg overflow-hidden bg-white border border-black/10 cursor-pointer"
                                >
                                  <SafeImage
                                    src={photoUrl}
                                    alt={`Foto ${pIdx + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section: "Mais da LUNORA >" Horizontal Portrait Strip matching Screen 3 */}
        {otherProducts.length > 0 && (
          <section className="space-y-4 pt-2 border-t border-black/[0.06]">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="inline-flex items-center gap-1 text-sm sm:text-base font-medium text-[#111111] hover:opacity-75 transition-opacity cursor-pointer"
            >
              <span>Mais da {wordmark}</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="flex items-stretch gap-3.5 sm:gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {otherProducts.slice(0, 8).map((other) => {
                const saved = wishlist.includes(other.id);
                const otherBadge = categoryBadgeMap.get(other.category);
                return (
                  <article
                    key={`more-${other.id}`}
                    onClick={() => setQuickViewProduct(other)}
                    className="group w-[132px] sm:w-[175px] shrink-0 cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[4/5] rounded-[12px] overflow-hidden bg-[#F4F4F4] p-1.5 flex items-center justify-center">
                      <SafeImage
                        src={other.image}
                        alt={other.name}
                        className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      {otherBadge && (
                        <span className="absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded-[4px] bg-[#DC0000] text-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wide leading-tight shadow-xs">
                          {otherBadge}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(other.id);
                        }}
                        aria-label={saved ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white shadow-xs flex items-center justify-center cursor-pointer"
                      >
                        <Heart
                          className={`w-3 h-3 ${
                            saved ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#EF4444]/80'
                          }`}
                          strokeWidth={1.85}
                        />
                      </button>
                    </div>
                    <p className="text-xs font-normal text-[#111111] line-clamp-1 mt-2">
                      {other.name}
                    </p>
                    <p className="text-xs font-semibold text-[#111111] tabular-nums mt-0.5">
                      {formatMoney(other.price, settings.currencySymbol)}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>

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
    </div>
  );
};
