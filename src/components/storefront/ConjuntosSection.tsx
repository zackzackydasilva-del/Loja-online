import React, { useMemo } from 'react';
import { Heart, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatMoney } from '../../utils/currency';
import { SafeImage } from '../SafeImage';

export const ConjuntosSection: React.FC = () => {
  const { products, wishlist, toggleWishlist, setQuickViewProduct, settings } = useStore();

  const cfg = settings.storefrontConfig;
  const allProductsBadgeEnabled = cfg.allProductsBadge?.enabled !== false;
  const allProductsBadgeText = (
    cfg.allProductsBadge?.text ?? 'Semana da promoção'
  ).trim();
  const allProductsDiscountEnabled = cfg.allProductsDiscountBadge?.enabled !== false;
  const allProductsDiscountText = (
    cfg.allProductsDiscountBadge?.text ?? '-31%'
  ).trim();

  const conjuntos = useMemo(() => products.filter((p) => Boolean(p.isSet)), [products]);

  if (conjuntos.length === 0) return null;

  return (
    <section
      aria-label="Conjuntos selecionados"
      className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10 sm:pb-12 space-y-5"
    >
      <div className="flex items-end justify-between gap-4 border-t border-black/8 pt-6">
        <div>
          <h2 className="text-[17px] sm:text-xl lg:text-2xl font-semibold text-[#111111] tracking-tight">
            Conjuntos
          </h2>
          <p className="text-xs sm:text-sm text-[#666666] mt-0.5">
            Combinações completas selecionadas diretamente do catálogo.
          </p>
        </div>
        <span className="text-xs text-[#777777] font-mono tabular-nums shrink-0">
          {conjuntos.length} {conjuntos.length === 1 ? 'conjunto' : 'conjuntos'}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
        {conjuntos.map((product) => {
          const isWishlisted = wishlist.includes(product.id);
          const outOfStock = product.stock <= 0;

          return (
            <article
              key={product.id}
              onClick={() => setQuickViewProduct(product)}
              className="group cursor-pointer rounded-[24px] bg-[#F3F3F5] border border-black/[0.04] p-3 sm:p-4 pb-4 sm:pb-5 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  aria-label={isWishlisted ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                  className="w-8 h-8 rounded-full bg-[#2D2D2F] text-white flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer shrink-0"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-white text-white' : 'text-white'}`}
                    strokeWidth={1.9}
                  />
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {outOfStock && (
                    <span className="text-[11px] font-medium text-[#71717A]">Esgotado</span>
                  )}
                  {allProductsDiscountEnabled && allProductsDiscountText ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DC0000] text-white text-[11px] sm:text-xs font-extrabold tracking-wide uppercase tabular-nums whitespace-nowrap">
                      {allProductsDiscountText}
                    </span>
                  ) : !outOfStock && product.onSale ? (
                    <span className="text-[11px] font-semibold text-[#18181B]">Saldos</span>
                  ) : !outOfStock ? (
                    <span className="text-[11px] text-[#71717A]">Conjunto</span>
                  ) : null}
                </div>
              </div>

              <div className="w-full aspect-[3/4] rounded-[18px] overflow-hidden bg-white p-1.5 sm:p-2 mb-3.5 flex items-center justify-center">
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-auto space-y-2 text-center px-1">
                {allProductsBadgeEnabled && allProductsBadgeText && (
                  <div className="flex justify-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DC0000] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap">
                      {allProductsBadgeText}
                    </span>
                  </div>
                )}

                <h3 className="text-[13px] sm:text-[15px] font-semibold text-[#18181B] leading-snug line-clamp-2 min-h-[2.4em] flex items-center justify-center">
                  {product.name}
                </h3>

                <div className="flex items-center justify-center gap-2 tabular-nums">
                  <span className="text-xs sm:text-sm font-mono font-semibold text-[#18181B]">
                    {formatMoney(product.price, settings.currencySymbol)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-[11px] font-mono text-[#88888C] line-through">
                      {formatMoney(product.originalPrice, settings.currencySymbol)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuickViewProduct(product);
                  }}
                  className="w-full py-2 px-3 rounded-full bg-[#2D2D2F] text-white text-[11px] sm:text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#18181B] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{outOfStock ? 'Indisponível' : 'Comprar Agora'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
